import {useState, type FormEvent} from 'react';
import {Check, Copy, ExternalLink, MapPin, Phone, UserCheck, Send} from 'lucide-react';
import {BRAND, SERVICES, buildWhatsAppUrl} from '../data/brand';
import {BrandImage} from './BrandImage';

export function ContactView() {
  const [copied, setCopied] = useState(false);
  const [clientName, setClientName] = useState('');
  const [selectedService, setSelectedService] = useState(SERVICES[0].title);
  const [details, setDetails] = useState('');
  const [preparedLink, setPreparedLink] = useState<string | null>(null);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.whatsappDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handlePrepareOrder = (e: FormEvent) => {
    e.preventDefault();
    const lines = [
      `Bonjour Joseph, je suis ${clientName.trim() || 'un client intéressé'}.`,
      `Service souhaité : ${selectedService}.`,
      details.trim() ? `Détails : ${details.trim()}` : '',
    ].filter(Boolean);
    setPreparedLink(buildWhatsAppUrl(lines.join('\n')));
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10 space-y-8">
      <header className="space-y-2 border-b border-sky-400/12 pb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Contact</h1>
        <p className="text-sm sm:text-base text-slate-300">
          Écrivez directement à Joseph Kanyenye sur WhatsApp pour confirmer votre commande ou discuter de votre projet.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Identity & Direct Coordinates */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-[#0D1426] border border-sky-400/15 p-6 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border border-sky-400/25 shrink-0">
                <BrandImage
                  src={BRAND.founderSrc}
                  alt={BRAND.founder}
                  className="w-full h-full object-cover object-top"
                  fallbackLabel="JK"
                />
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-white">{BRAND.founder}</h2>
                <p className="text-sm text-sky-300 mt-0.5">{BRAND.role}</p>
                <p className="text-xs text-slate-400 mt-1">{BRAND.name}</p>
              </div>
            </div>

            <div className="divide-y divide-sky-400/10 border-y border-sky-400/10">
              <div className="py-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">WhatsApp officiel</p>
                    <p className="text-sm font-semibold text-white tabular-nums">{BRAND.whatsappDisplay}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#131D36] hover:bg-[#1C2A4D] text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copié
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-sky-400" />
                      Copier
                    </>
                  )}
                </button>
              </div>

              <div className="py-4 flex items-center gap-3">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Ville</p>
                  <p className="text-sm font-semibold text-white">Kinshasa, République Démocratique du Congo</p>
                </div>
              </div>

              <div className="py-4 flex items-center gap-3">
                <UserCheck className="w-4 h-4 text-sky-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Spécialité</p>
                  <p className="text-sm font-medium text-slate-200">
                    Développement mobile, web, logiciels PC et intelligence artificielle
                  </p>
                </div>
              </div>
            </div>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              Ouvrir WhatsApp
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* WhatsApp Message Builder */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handlePrepareOrder}
            className="rounded-2xl bg-[#0D1426] border border-sky-400/15 p-6 sm:p-8 space-y-5"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-white">Préparer un message de commande</h2>
              <p className="text-sm text-slate-400">
                Décrivez rapidement votre besoin pour générer un message prêt à envoyer sur WhatsApp.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="client-name" className="block text-xs font-medium text-slate-300">
                  Votre nom (facultatif)
                </label>
                <input
                  id="client-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    setPreparedLink(null);
                  }}
                  placeholder="Ex : Patrick Mwamba"
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#060A14] border border-sky-400/18 focus:border-sky-400 focus:outline-none text-sm text-white placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="service-select" className="block text-xs font-medium text-slate-300">
                  Service concerné
                </label>
                <select
                  id="service-select"
                  value={selectedService}
                  onChange={(e) => {
                    setSelectedService(e.target.value);
                    setPreparedLink(null);
                  }}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#060A14] border border-sky-400/18 focus:border-sky-400 focus:outline-none text-sm text-white"
                >
                  {SERVICES.map((service) => (
                    <option key={service.id} value={service.title}>
                      {service.title} — à partir de {service.startingPrice} $
                      {service.unit ? ` ${service.unit}` : ''}
                    </option>
                  ))}
                  <option value="Service personnalisé (hors liste)">Service personnalisé (hors liste)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="project-details" className="block text-xs font-medium text-slate-300">
                  Détails de votre projet
                </label>
                <textarea
                  id="project-details"
                  rows={4}
                  value={details}
                  onChange={(e) => {
                    setDetails(e.target.value);
                    setPreparedLink(null);
                  }}
                  placeholder="Expliquez brièvement ce que vous souhaitez réaliser..."
                  className="w-full px-4 py-3 rounded-xl bg-[#060A14] border border-sky-400/18 focus:border-sky-400 focus:outline-none text-sm text-white placeholder:text-slate-500 resize-y"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="submit"
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#060A14] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                Générer le lien WhatsApp
              </button>

              {preparedLink ? (
                <a
                  href={preparedLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  Envoyer sur WhatsApp
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : null}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
