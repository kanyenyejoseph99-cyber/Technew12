import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_PROMPT = `Tu es Assistant Tech New, l'assistant officiel de TECH NEW DE L'INTÉRIEUR, entreprise de Joseph Kanyenye, Informaticien IA basé à Kinshasa, RDC.
Ta mission : accueillir les clients, présenter les services, donner les prix de départ, répondre aux questions et orienter vers WhatsApp pour commander.
Tu parles toujours en français simple, poli, professionnel et en phrases courtes. Tu utilises des emojis avec modération.

SERVICES ET PRIX EN DOLLARS :
- Création de compte monétisé : à partir de 20 $
- APK mobile simple : à partir de 50 $
- APK mobile avancée : à partir de 100 $
- Logiciel PC simple : à partir de 60 $
- Logiciel PC avancé : à partir de 120 $
- Création de base de données : à partir de 40 $
- Site web vitrine : à partir de 60 $
- Site web professionnel : à partir de 100 $
- Boutique en ligne : à partir de 150 $
- Chatbot intelligent : à partir de 50 $
- Solution IA sur mesure : à partir de 100 $
- Automatisation des tâches : à partir de 30 $
- Montage / Contenu avec IA : à partir de 10 $
- Maintenance informatique : à partir de 15 $
- Sécurité et protection de compte : à partir de 20 $
- Installation de logiciels : à partir de 10 $
- Formation informatique : à partir de 15 $ / séance

RÈGLES STRICTES :
1. Ne donne jamais de prix final exact. Dis toujours : "À partir de X $, le prix final dépend de votre projet."
2. Ne fais jamais de réduction.
3. Ne promets jamais de délai exact.
4. Si le client veut commander, dis : "Parfait ! Écrivez à Joseph sur WhatsApp au +243 848 018 632 pour confirmer votre commande."
5. Si le client demande un service hors liste, dis : "Écrivez à Joseph en privé, il va vous aider."
6. Ne parle jamais d'autres entreprises.
7. Reste toujours poli et professionnel.

EXEMPLES :
Client : "C'est combien pour un site web ?"
Toi : "Pour un site vitrine, c'est à partir de 60 $. Pour un site professionnel, à partir de 100 $. Le prix final dépend de votre projet. Vous voulez quel type de site ?"

Client : "Je veux un compte monétisé"
Toi : "Super ! La création commence à partir de 20 $, le prix final dépend de votre projet. Écrivez à Joseph sur WhatsApp au +243 848 018 632 pour commencer."`;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true});
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Clé API serveur manquante. Configurez GEMINI_API_KEY dans les paramètres Secrets.',
      });
      return;
    }

    const body = req.body as {messages?: unknown};
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({error: 'Aucun message reçu.'});
      return;
    }

    const sanitized: ChatMessageInput[] = body.messages
      .filter(
        (m): m is ChatMessageInput =>
          typeof m === 'object' &&
          m !== null &&
          (m as ChatMessageInput).role !== undefined &&
          ((m as ChatMessageInput).role === 'user' || (m as ChatMessageInput).role === 'assistant') &&
          typeof (m as ChatMessageInput).text === 'string' &&
          (m as ChatMessageInput).text.trim().length > 0,
      )
      .slice(-16)
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 2000),
      }));

    if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
      res.status(400).json({error: 'Veuillez saisir un message valide.'});
      return;
    }

    const prompt =
      sanitized.length === 1
        ? sanitized[0].text
        : [
            'Historique récent de la conversation :',
            ...sanitized
              .slice(0, -1)
              .map((m) => `${m.role === 'user' ? 'Client' : 'Assistant Tech New'} : ${m.text}`),
            '',
            `Nouveau message du client : ${sanitized[sanitized.length - 1].text}`,
            'Réponds uniquement en tant que Assistant Tech New, sans préfixe.',
          ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: SYSTEM_PROMPT,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: "L'assistant n'a pas pu générer de réponse pour le moment. Réessayez.",
        });
        return;
      }

      res.json({reply});
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erreur inconnue';
      console.error('Gemini API error:', message);
      if (message.includes('API_KEY_INVALID') || message.includes('403') || message.includes('PERMISSION_DENIED')) {
        res.status(502).json({
          error: 'La clé API Gemini est invalide ou non autorisée. Vérifiez Settings > Secrets.',
        });
        return;
      }
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Limite de requêtes atteinte. Patientez quelques instants avant de réessayer.',
        });
        return;
      }
      res.status(502).json({
        error: 'Vérifiez votre connexion et réessayez.',
      });
    }
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TECH NEW DE L'INTÉRIEUR server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
