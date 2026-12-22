export interface DeployConfigFile {
  path: string;
  language: 'toml' | 'text' | 'javascript' | 'markdown';
  summary: string;
  code: string;
}

export const NETLIFY_FILES: DeployConfigFile[] = [
  {
    path: 'netlify.toml',
    language: 'toml',
    summary: 'Configuration build Vite, dossier functions et redirections API/SPA.',
    code: `[build]
  command = "npm run build"
  publish = "dist"
  functions = "netlify/functions"

[[redirects]]
  from = "/api/chat"
  to = "/.netlify/functions/chat"
  status = 200

[[redirects]]
  from = "/api/health"
  to = "/.netlify/functions/health"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
`,
  },
  {
    path: 'public/_redirects',
    language: 'text',
    summary: 'Règles de redirection Netlify pour la navigation et les appels API.',
    code: `/api/chat    /.netlify/functions/chat    200
/api/health  /.netlify/functions/health  200
/*           /index.html                 200
`,
  },
  {
    path: 'netlify/functions/chat.mjs',
    language: 'javascript',
    summary: 'Fonction serverless qui alimente /api/chat sur Netlify avec GEMINI_API_KEY.',
    code: `import {GoogleGenAI} from '@google/genai';

// Configurez GEMINI_API_KEY dans :
// Netlify > Site configuration > Environment variables

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({error: 'Méthode non autorisée.'}), {
      status: 405,
      headers: {'Content-Type': 'application/json'},
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error: 'Ajoutez GEMINI_API_KEY dans Netlify > Environment variables.',
      }),
      {status: 503, headers: {'Content-Type': 'application/json'}},
    );
  }

  // Voir le fichier complet netlify/functions/chat.mjs inclus à la racine du projet.
  const body = await req.json();
  const ai = new GoogleGenAI({apiKey});
  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: body.messages[body.messages.length - 1].text,
    store: false,
  });

  return new Response(JSON.stringify({reply: interaction.output_text ?? ''}), {
    status: 200,
    headers: {'Content-Type': 'application/json'},
  });
};
`,
  },
];

export const NETLIFY_STEPS = [
  {
    step: '1',
    title: 'Publier le projet sur GitHub',
    detail:
      'Les fichiers netlify.toml, public/_redirects et netlify/functions/chat.mjs sont déjà inclus dans ce projet.',
  },
  {
    step: '2',
    title: 'Importer le dépôt sur Netlify',
    detail:
      'Sur app.netlify.com, cliquez sur Add new site > Import an existing project et sélectionnez votre dépôt.',
  },
  {
    step: '3',
    title: 'Ajouter la variable GEMINI_API_KEY',
    detail:
      'Dans Site configuration > Environment variables, ajoutez GEMINI_API_KEY avec votre clé serveur puis relancez un déploiement.',
  },
  {
    step: '4',
    title: 'Installer sur téléphone comme une app',
    detail:
      'Ouvrez votre lien Netlify HTTPS sur Android ou iPhone, puis appuyez sur « Installer l’app » pour l’ajouter à l’écran d’accueil.',
  },
];
