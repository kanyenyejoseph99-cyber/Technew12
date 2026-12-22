export const BRAND = {
  name: "TECH NEW DE L'INTÉRIEUR",
  shortName: 'TECH NEW',
  founder: 'Joseph Kanyenye',
  role: 'Informaticien IA',
  slogan: 'Informaticien IA - Rapide, Professionnel, Fiable',
  city: 'Kinshasa, RDC',
  whatsappDisplay: '+243 848 018 632',
  whatsappNumber: '243848018632',
  assistantName: 'Assistant Tech New',
  logoSrc: '/src/assets/images/tech_new_logo_1797789206531.jpg',
  workspaceSrc: '/src/assets/images/hero_workspace_1797789207731.jpg',
  founderSrc: '/src/assets/images/joseph_portrait_1797789208077.jpg',
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${BRAND.whatsappNumber}`;
  if (!message) {
    return `${base}?text=${encodeURIComponent(
      "Bonjour Joseph, je vous contacte depuis l'application TECH NEW DE L'INTÉRIEUR.",
    )}`;
  }
  return `${base}?text=${encodeURIComponent(message)}`;
}

export type ServiceCategory =
  | 'Tous'
  | 'Web & Apps'
  | 'IA & Automatisation'
  | 'Comptes & Sécurité'
  | 'Support & Formation';

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Tous',
  'Web & Apps',
  'IA & Automatisation',
  'Comptes & Sécurité',
  'Support & Formation',
];

export interface ServiceItem {
  id: string;
  title: string;
  startingPrice: number;
  unit?: string;
  category: Exclude<ServiceCategory, 'Tous'>;
  summary: string;
  featured?: boolean;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'compte-monetise',
    title: 'Création de compte monétisé',
    startingPrice: 20,
    category: 'Comptes & Sécurité',
    summary: 'Configuration propre et accompagnement pour lancer votre présence monétisable.',
    featured: true,
  },
  {
    id: 'apk-simple',
    title: 'APK mobile simple',
    startingPrice: 50,
    category: 'Web & Apps',
    summary: 'Application Android fluide pour présenter votre activité ou un outil interne.',
    featured: true,
  },
  {
    id: 'apk-avancee',
    title: 'APK mobile avancée',
    startingPrice: 100,
    category: 'Web & Apps',
    summary: 'Application mobile complète avec authentification, base de données ou IA intégrée.',
  },
  {
    id: 'logiciel-pc-simple',
    title: 'Logiciel PC simple',
    startingPrice: 60,
    category: 'Web & Apps',
    summary: 'Application de bureau dédiée à une tâche précise ou une petite gestion.',
  },
  {
    id: 'logiciel-pc-avance',
    title: 'Logiciel PC avancé',
    startingPrice: 120,
    category: 'Web & Apps',
    summary: 'Système complet de gestion Windows avec rapports, sauvegardes et multi-utilisateurs.',
  },
  {
    id: 'base-donnees',
    title: 'Création de base de données',
    startingPrice: 40,
    category: 'Web & Apps',
    summary: 'Modélisation structurée et sécurisée pour stocker et exploiter vos données.',
  },
  {
    id: 'site-vitrine',
    title: 'Site web vitrine',
    startingPrice: 60,
    category: 'Web & Apps',
    summary: 'Présence en ligne moderne et rapide pour présenter vos offres et contacts.',
    featured: true,
  },
  {
    id: 'site-pro',
    title: 'Site web professionnel',
    startingPrice: 100,
    category: 'Web & Apps',
    summary: 'Site multi-pages sur mesure avec optimisation mobile et formulaire de contact.',
  },
  {
    id: 'boutique-en-ligne',
    title: 'Boutique en ligne',
    startingPrice: 150,
    category: 'Web & Apps',
    summary: 'Catalogue produits, panier et gestion des commandes en ligne pour vendre 24h/24.',
  },
  {
    id: 'chatbot-intelligent',
    title: 'Chatbot intelligent',
    startingPrice: 50,
    category: 'IA & Automatisation',
    summary: 'Assistant automatisé qui accueille vos clients et répond selon vos propres règles.',
    featured: true,
  },
  {
    id: 'solution-ia',
    title: 'Solution IA sur mesure',
    startingPrice: 100,
    category: 'IA & Automatisation',
    summary: 'Conception d’outils intelligents adaptés aux besoins spécifiques de votre activité.',
  },
  {
    id: 'automatisation',
    title: 'Automatisation des tâches',
    startingPrice: 30,
    category: 'IA & Automatisation',
    summary: 'Scripts et flux automatisés pour gagner du temps sur les actions répétitives.',
  },
  {
    id: 'contenu-ia',
    title: 'Montage / Contenu avec IA',
    startingPrice: 10,
    category: 'IA & Automatisation',
    summary: 'Création et montage rapide de visuels, scripts ou vidéos assistés par IA.',
  },
  {
    id: 'maintenance',
    title: 'Maintenance informatique',
    startingPrice: 15,
    category: 'Support & Formation',
    summary: 'Diagnostic, nettoyage système et optimisation de vos ordinateurs.',
  },
  {
    id: 'securite-compte',
    title: 'Sécurité et protection de compte',
    startingPrice: 20,
    category: 'Comptes & Sécurité',
    summary: 'Renforcement des accès, double authentification et récupération préventive.',
  },
  {
    id: 'installation-logiciels',
    title: 'Installation de logiciels',
    startingPrice: 10,
    category: 'Support & Formation',
    summary: 'Installation propre et paramétrage de vos outils bureautiques ou professionnels.',
  },
  {
    id: 'formation',
    title: 'Formation informatique',
    startingPrice: 15,
    unit: '/ séance',
    category: 'Support & Formation',
    summary: 'Accompagnement pratique en bureautique, outils numériques ou usage de l’IA.',
  },
];

export const QUICK_QUESTIONS: string[] = [
  'Quels sont vos services ?',
  'Combien coûte un site web ?',
  'Je veux un compte monétisé',
  'Je veux une application',
];
