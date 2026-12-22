import {ArrowRight, MessageSquareText, Smartphone, Globe, Cpu, ShieldCheck, ExternalLink} from 'lucide-react';
import {BRAND, SERVICES, buildWhatsAppUrl, type ServiceItem} from '../data/brand';
import {BrandImage} from './BrandImage';
import {PWAInstallButton} from './PWAInstallButton';

interface HomeViewProps {
  onStartChat: (prompt?: string) => void;
  onViewServices: () => void;
  onOpenContact: () => void;
}

const PILLARS = [
  {
    icon: Globe,
    title: 'Web & Boutiques',
    detail: 'Sites vitrines, plateformes professionnelles et boutiques en ligne adaptées au mobile.',
    starting: 'À partir de 60 $',
  },
  {
    icon: Smartphone,
    title: 'Applications & Logiciels',
    detail: 'APK Android simples ou avancées, logiciels PC de gestion et bases de données.',
    starting: 'À partir de 40 $',
  },
  {
    icon: Cpu,
    title: 'IA & Automatisation',
    detail: 'Chatbots intelligents, solutions IA sur mesure et automatisation de vos tâches.',
    starting: 'À partir de 10 $',
  },
  {
    icon: ShieldCheck,
    title: 'Comptes & Maintenance',
    detail: 'Comptes monétisés, protection de comptes, installation et formation pratique.',
    starting: 'À partir de 10 $',
  },
];

export function HomeView({onStartChat, onViewServices, onOpenContact}: HomeViewProps) {
  const featuredServices: ServiceItem[] = SERVICES.filter((s) => s.featured);

  return (
    <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10 space-y-12 sm:space-y-16">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-sky-400/25 bg-[#060A14] shrink-0">
              <BrandImage
                src={BRAND.logoSrc}
                alt="Logo TECH NEW DE L'INTÉRIEUR"
                className="w-full h-full object-cover"
                fallbackLabel="TN"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm text-sky-400 font-medium">
                {BRAND.founder} <span aria-hidden="true">·</span> {BRAND.city}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {BRAND.whatsappDisplay}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-[clamp(2rem,4.5vw,3.35rem)] font-bold leading-[1.08] tracking-tight text-white">
              {BRAND.name}
            </h1>
            <p className="text-lg sm:text-xl font-medium text-sky-300 leading-snug">
              {BRAND.slogan}
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-[60ch]">
              Des solutions numériques concrètes conçues à Kinshasa : applications Android, logiciels PC, sites web,
              chatbots intelligents, comptes monétisés et accompagnement technique.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onStartChat()}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 active:scale-[0.99] text-[#060A14] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <MessageSquareText className="w-4 h-4" />
              Discuter avec l&apos;assistant
            </button>
            <button
              type="button"
              onClick={onViewServices}
              className="min-h-[48px] px-6 py-3 rounded-xl border border-sky-400/25 hover:border-sky-400/50 bg-[#0D1426] hover:bg-[#131D36] text-slate-100 font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Voir les services &amp; prix
              <ArrowRight className="w-4 h-4 text-sky-400" />
            </button>
            <PWAInstallButton className="min-h-[48px] text-sm" />
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="relative h-full min-h-[280px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-sky-400/15 bg-[#0D1426]">
            <BrandImage
              src={BRAND.founderSrc}
              alt="Joseph Kanyenye — Informaticien IA"
              className="w-full h-full object-cover object-top"
              fallbackLabel="JK"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060A14] via-[#060A14]/35 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
              <p className="text-base font-semibold text-white">{BRAND.founder}</p>
              <p className="text-xs sm:text-sm text-sky-300 mt-0.5">
                {BRAND.role} <span aria-hidden="true">·</span> {BRAND.city}
              </p>
              <button
                type="button"
                onClick={onOpenContact}
                className="mt-3 text-xs font-medium text-slate-200 hover:text-sky-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                Voir la fiche contact
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Domains Strip */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4 border-b border-sky-400/10 pb-3">
          <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
            Domaines d&apos;intervention
          </h2>
          <button
            type="button"
            onClick={onViewServices}
            className="text-xs sm:text-sm font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            17 services au catalogue
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <button
                key={pillar.title}
                type="button"
                onClick={onViewServices}
                className="text-left p-5 rounded-2xl bg-[#0D1426] hover:bg-[#131D36] border border-sky-400/12 hover:border-sky-400/30 transition-colors cursor-pointer flex flex-col gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-sky-400/10 text-sky-400 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-white">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{pillar.detail}</p>
                </div>
                <p className="mt-auto pt-1 text-xs font-medium text-sky-300 tabular-nums">{pillar.starting}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Services + Workspace Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              Services les plus demandés
            </h2>
            <p className="text-sm text-slate-400">
              Tarifs indicatifs en dollars US. Le prix final dépend toujours de votre projet.
            </p>
          </div>

          <div className="divide-y divide-sky-400/10 border-y border-sky-400/10">
            {featuredServices.map((service) => (
              <div
                key={service.id}
                className="py-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                    {service.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5 line-clamp-1">
                    {service.summary}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <span className="text-sm font-semibold text-sky-300 tabular-nums whitespace-nowrap">
                    Dès {service.startingPrice} $
                  </span>
                  <button
                    type="button"
                    onClick={() => onStartChat(`Combien coûte : ${service.title} ?`)}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#131D36] hover:bg-sky-400 hover:text-[#060A14] text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Demander
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={buildWhatsAppUrl(
                "Bonjour Joseph, je souhaite commander un service chez TECH NEW DE L'INTÉRIEUR.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              Commander sur WhatsApp
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onViewServices}
              className="text-sm font-medium text-slate-300 hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              Tout afficher →
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[240px] rounded-2xl overflow-hidden border border-sky-400/15 bg-[#0D1426]">
            <BrandImage
              src={BRAND.workspaceSrc}
              alt="Poste de travail développement et IA"
              className="w-full h-full object-cover object-left"
              fallbackLabel="IA"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060A14] via-[#060A14]/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <p className="text-sm font-semibold text-white">Accompagnement direct</p>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Posez vos questions à Assistant Tech New à tout moment, puis confirmez directement avec Joseph sur
                WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
