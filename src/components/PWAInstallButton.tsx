import {useState} from 'react';
import {Download, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  compact?: boolean;
}

export function PWAInstallButton({className = '', compact = false}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-sky-400/15 hover:bg-sky-400 hover:text-[#060A14] border border-sky-400/30 text-sky-300 font-medium transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs'
        } ${className}`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        Installer l&apos;app
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/30 text-sky-300 font-medium transition-colors cursor-pointer whitespace-nowrap ${
            compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs'
          } ${className}`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          Installer sur iOS
        </button>

        {showIOSGuide ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#0D1426] border border-sky-400/25 p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-semibold text-white">
                  Installer sur iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fermer"
                  className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Appuyez sur le bouton <span className="font-semibold text-white">Partager</span> dans Safari.
                </li>
                <li>
                  Faites défiler et choisissez{' '}
                  <span className="font-semibold text-white">Sur l&apos;écran d&apos;accueil</span>.
                </li>
                <li>
                  Validez avec <span className="font-semibold text-white">Ajouter</span>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-sky-400 hover:bg-sky-300 text-[#060A14] text-sm font-semibold transition-colors cursor-pointer"
              >
                Compris
              </button>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return null;
}
