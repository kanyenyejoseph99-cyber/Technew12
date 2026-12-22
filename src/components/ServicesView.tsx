import {useMemo, useState} from 'react';
import {Search, MessageSquareText, ExternalLink} from 'lucide-react';
import {
  SERVICES,
  SERVICE_CATEGORIES,
  buildWhatsAppUrl,
  type ServiceCategory,
} from '../data/brand';

interface ServicesViewProps {
  onAskAssistant: (prompt: string) => void;
}

export function ServicesView({onAskAssistant}: ServicesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('Tous');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICES.filter((service) => {
      const matchesCat = selectedCategory === 'Tous' || service.category === selectedCategory;
      const matchesQuery =
        q.length === 0 ||
        service.title.toLowerCase().includes(q) ||
        service.summary.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, query]);

  return (
    <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10 space-y-8">
      <header className="space-y-2 border-b border-sky-400/12 pb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Services &amp; Prix
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-[65ch]">
          Tous les tarifs sont exprimés en dollars américains (USD). Chaque montant indique un prix de départ : le coût
          final dépend de votre projet.
        </p>
      </header>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filtrer par catégorie"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-400 text-[#060A14]'
                    : 'bg-[#0D1426] text-slate-300 hover:bg-[#131D36] hover:text-white border border-sky-400/12'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un service..."
            aria-label="Rechercher un service"
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#0D1426] border border-sky-400/18 focus:border-sky-400 focus:outline-none text-sm text-white placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Results Count */}
      <div className="text-xs text-slate-400">
        {filtered.length} {filtered.length > 1 ? 'services affichés' : 'service affiché'}
        <span aria-hidden="true"> · </span>
        <span>Devis confirmé directement avec Joseph sur WhatsApp</span>
      </div>

      {/* Services Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#0D1426] border border-sky-400/12 p-8 text-center space-y-3">
          <p className="text-base font-medium text-white">Aucun service ne correspond à votre recherche.</p>
          <p className="text-sm text-slate-400">
            Pour un besoin hors liste, écrivez à Joseph en privé, il va vous aider.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('Tous');
              }}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#131D36] hover:bg-[#1C2A4D] text-sm text-white cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
            <a
              href={buildWhatsAppUrl(
                `Bonjour Joseph, je cherche un service personnalisé : "${query}". Pouvez-vous m'aider ?`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-sm font-medium text-white inline-flex items-center gap-2"
            >
              Écrire à Joseph
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((service) => (
            <article
              key={service.id}
              className="rounded-2xl bg-[#0D1426] border border-sky-400/12 hover:border-sky-400/28 transition-colors p-5 flex flex-col gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-slate-400">
                  {service.category}
                </p>
                <h2 className="text-base font-semibold text-white leading-snug">
                  {service.title}
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {service.summary}
                </p>
              </div>

              <div className="mt-auto pt-4 border-t border-sky-400/10 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs text-slate-400">À partir de</span>
                  <span className="text-lg font-bold text-sky-300 tabular-nums">
                    {service.startingPrice} $
                    {service.unit ? (
                      <span className="text-xs font-normal text-slate-400 ml-1">{service.unit}</span>
                    ) : null}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onAskAssistant(`Je veux des détails sur : ${service.title}`)}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[#131D36] hover:bg-[#1C2A4D] text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MessageSquareText className="w-3.5 h-3.5 text-sky-400" />
                    Assistant
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Bonjour Joseph, je souhaite commander le service "${service.title}" (à partir de ${service.startingPrice} $).`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-sky-400/12 hover:bg-sky-400 hover:text-[#060A14] text-sky-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    Commander
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Custom service note */}
      <div className="rounded-2xl bg-[#090F1E] border border-sky-400/15 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-white">Vous avez un besoin hors liste ?</h3>
          <p className="text-sm text-slate-400">
            Écrivez à Joseph en privé sur WhatsApp au +243 848 018 632, il va vous aider.
          </p>
        </div>
        <a
          href={buildWhatsAppUrl(
            "Bonjour Joseph, j'ai un besoin spécifique qui n'est pas dans la liste des services.",
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          Écrire sur WhatsApp
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
