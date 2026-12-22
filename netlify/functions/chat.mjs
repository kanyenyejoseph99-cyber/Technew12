import {GoogleGenAI} from '@google/genai';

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

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {'Content-Type': 'application/json'},
  });
}

export default async (req) => {
  if (req.method !== 'POST') {
    return jsonResponse({error: 'Méthode non autorisée.'}, 405);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonResponse(
      {
        error:
          'Clé API serveur manquante sur Netlify. Ajoutez GEMINI_API_KEY dans Site configuration > Environment variables.',
      },
      503,
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({error: 'Corps de requête JSON invalide.'}, 400);
  }

  if (!Array.isArray(body?.messages) || body.messages.length === 0) {
    return jsonResponse({error: 'Aucun message reçu.'}, 400);
  }

  const sanitized = body.messages
    .filter(
      (m) =>
        typeof m === 'object' &&
        m !== null &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.text === 'string' &&
        m.text.trim().length > 0,
    )
    .slice(-16)
    .map((m) => ({
      role: m.role,
      text: m.text.trim().slice(0, 2000),
    }));

  if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
    return jsonResponse({error: 'Veuillez saisir un message valide.'}, 400);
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
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: SYSTEM_PROMPT,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      return jsonResponse(
        {error: "L'assistant n'a pas pu générer de réponse pour le moment. Réessayez."},
        502,
      );
    }

    return jsonResponse({reply}, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur inconnue';
    if (
      message.includes('API_KEY_INVALID') ||
      message.includes('403') ||
      message.includes('PERMISSION_DENIED')
    ) {
      return jsonResponse(
        {error: 'La clé GEMINI_API_KEY est invalide ou non autorisée sur Netlify.'},
        502,
      );
    }
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      return jsonResponse(
        {error: 'Limite de requêtes atteinte. Patientez quelques instants avant de réessayer.'},
        429,
      );
    }
    return jsonResponse({error: 'Vérifiez votre connexion et réessayez.'}, 502);
  }
};
