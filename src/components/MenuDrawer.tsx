import {useState} from 'react';
import {
  X,
  Download,
  Check,
  Smartphone,
  Home,
  MessageSquareText,
  LayoutGrid,
  UserRound,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import {BRAND, buildWhatsAppUrl} from '../data/brand';
import {FLUTTER_FILES} from '../data/flutterProject';
import {BrandImage} from './BrandImage';
import {usePWAInstall} from '../hooks/usePWAInstall';

type AppTab = 'home' | 'chat' | 'services' | 'contact';

interface MenuDrawerProps {
  open: boolean;
  activeTab: AppTab;
  onClose: () => void;
  onNavigate: (tab: AppTab) => void;
}

const MENU_LINKS: Array<{key: AppTab; label: string; icon: typeof Home}> = [
  {key: 'home', label: 'Accueil', icon: Home},
  {key: 'chat', label: 'Assistant Tech New', icon: MessageSquareText},
  {key: 'services', label: 'Services & Prix', icon: LayoutGrid},
  {key: 'contact', label: 'Contact', icon: UserRound},
];

export function MenuDrawer({open, activeTab, onClose, onNavigate}: MenuDrawerProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [downloadDone, setDownloadDone] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  if (!open) {
    return null;
  }

  const handleDownloadApkPack = () => {
    const content = [
      `# ${BRAND.name} — Projet APK Flutter`,
      `Fondateur : ${BRAND.founder} (${BRAND.city})`,
      `WhatsApp : ${BRAND.whatsappDisplay}`,
      '',
      'Ce fichier regroupe tout le code source Flutter/Dart prêt à compiler en APK avec :',
      '```bash',
      'flutter pub get',
      'flutter build apk --release --dart-define=LLAMA_API_KEY=VOTRE_CLE',
      '```',
      '',
      ...FLUTTER_FILES.map(
        (f) => `## ${f.path}\n${f.summary}\n\n\`\`\`${f.language}\n${f.code}\n\`\`\``,
      ),
    ].join('\n\n---\n\n');

    const blob = new Blob([content], {type: 'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'TECH_NEW_Flutter_APK_Source.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setDownloadDone(true);
  };

  const handleSelectTab = (tab: AppTab) => {
    onNavigate(tab);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/70 backdrop-blur-xs p-0 lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <button
        type="button"
        aria-label="Fermer le menu"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative w-full lg:max-w-md rounded-t-3xl lg:rounded-2xl bg-[#0D1426] border-t lg:border border-sky-400/20 p-5 sm:p-6 pb-8 lg:pb-6 space-y-5 max-h-[88dvh] overflow-y-auto">
        <div
          className="w-10 h-1 rounded-full bg-slate-600 mx-auto lg:hidden -mt-1 mb-1"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-sky-400/25 shrink-0 bg-[#060A14]">
              <BrandImage
                src={BRAND.logoSrc}
                alt="Logo TECH NEW"
                className="w-full h-full object-cover"
                fallbackLabel="TN"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white truncate">Menu</h2>
              <p className="text-xs text-slate-400 truncate">{BRAND.name}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-[#131D36] hover:bg-[#1C2A4D] text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Install & Download Actions */}
        <div className="rounded-2xl bg-[#090F1E] border border-sky-400/18 p-4 space-y-3">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white">Installer sur téléphone</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ajoutez l&apos;application sur l&apos;écran d&apos;accueil pour l&apos;ouvrir en plein écran comme une
              application mobile native, ou enregistrez le pack source Flutter.
            </p>
          </div>

          {isInstalled ? (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-300 font-medium flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              Application déjà installée sur ce téléphone
            </div>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={() => void install()}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 active:scale-[0.99] text-[#060A14] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Smartphone className="w-4 h-4 shrink-0" />
              Installer l&apos;application maintenant
            </button>
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setShowInstallGuide((v) => !v)}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 active:scale-[0.99] text-[#060A14] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Smartphone className="w-4 h-4 shrink-0" />
                {isIOS ? 'Installer sur iPhone / iPad' : 'Installer sur Android'}
              </button>

              {showInstallGuide ? (
                <div className="rounded-xl bg-[#0D1426] border border-sky-400/15 p-3.5 space-y-2 text-xs text-slate-300 leading-relaxed">
                  {isIOS ? (
                    <>
                      <p className="font-semibold text-white">Étapes sur iPhone / iPad (Safari) :</p>
                      <ol className="list-decimal list-inside space-y-1">
                        <li>Appuyez sur le bouton <span className="text-white font-medium">Partager</span>.</li>
                        <li>Choisissez <span className="text-white font-medium">Sur l&apos;écran d&apos;accueil</span>.</li>
                        <li>Appuyez sur <span className="text-white font-medium">Ajouter</span>.</li>
                      </ol>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-white">Étapes sur Android (Chrome / Samsung) :</p>
                      <ol className="list-decimal list-inside space-y-1">
                        <li>Ouvrez le menu <span className="text-white font-medium">⋮</span> en haut à droite du navigateur.</li>
                        <li>Appuyez sur <span className="text-white font-medium">Installer l&apos;application</span> ou <span className="text-white font-medium">Ajouter à l&apos;écran d&apos;accueil</span>.</li>
                        <li>Confirmez pour créer l&apos;icône <span className="text-white font-medium">TECH NEW</span>.</li>
                      </ol>
                    </>
                  )}
                </div>
              ) : null}
            </div>
          )}

          <button
            type="button"
            onClick={handleDownloadApkPack}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#131D36] hover:bg-[#1C2A4D] border border-sky-400/20 text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {downloadDone ? (
              <>
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                Enregistré dans Téléchargements
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-sky-400 shrink-0" />
                Télécharger mon APK (pack source Flutter)
              </>
            )}
          </button>

          {downloadDone ? (
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Le pack <span className="font-mono text-sky-300">TECH_NEW_Flutter_APK_Source.md</span> est enregistré dans
              votre dossier Téléchargements. Pour générer un fichier binaire <span className="font-mono">.apk</span>,
              compilez ce code avec Flutter sur un ordinateur.
            </p>
          ) : null}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Navigation du menu" className="divide-y divide-sky-400/10 border-y border-sky-400/10">
          {MENU_LINKS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectTab(item.key)}
                className={`w-full min-h-[48px] px-2 flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                  active ? 'text-sky-300' : 'text-slate-200 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sky-400' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Direct WhatsApp */}
        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          Écrire sur WhatsApp
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
