import {useState} from 'react';
import {Check, Copy, Download, FileCode2, Globe, Smartphone} from 'lucide-react';
import {FLUTTER_FILES} from '../data/flutterProject';
import {NETLIFY_FILES, NETLIFY_STEPS} from '../data/netlifyFiles';

type DeployTab = 'netlify' | 'flutter';

export function FlutterCodeView() {
  const [section, setSection] = useState<DeployTab>('netlify');
  const [selectedFlutterPath, setSelectedFlutterPath] = useState<string>('lib/api_service.dart');
  const [selectedNetlifyPath, setSelectedNetlifyPath] = useState<string>('netlify.toml');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const files = section === 'netlify' ? NETLIFY_FILES : FLUTTER_FILES;
  const activePath = section === 'netlify' ? selectedNetlifyPath : selectedFlutterPath;
  const activeFile = files.find((f) => f.path === activePath) ?? files[0];

  const handleSelectFile = (filePath: string) => {
    if (section === 'netlify') {
      setSelectedNetlifyPath(filePath);
    } else {
      setSelectedFlutterPath(filePath);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopiedPath(activeFile.path);
      setTimeout(() => setCopiedPath(null), 2000);
    } catch {
      setCopiedPath(null);
    }
  };

  const handleDownloadFlutterBundle = () => {
    const content = FLUTTER_FILES.map(
      (f) => `## ${f.path}\n${f.summary}\n\n\`\`\`${f.language}\n${f.code}\n\`\`\``,
    ).join('\n\n---\n\n');
    const blob = new Blob([content], {type: 'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tech_new_flutter_project.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10 space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-sky-400/12 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Déployer sur Netlify &amp; APK
          </h1>
          <p className="text-sm text-slate-300 max-w-[65ch]">
            Mettez l&apos;application installable (PWA) en ligne sur Netlify avec fonction serveur, ou récupérez le code
            Flutter amélioré pour compiler votre APK Android.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadFlutterBundle}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#060A14] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          Exporter le projet Flutter
        </button>
      </header>

      {/* Segmented Switch */}
      <div
        role="tablist"
        aria-label="Choisir la cible de déploiement"
        className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0D1426] border border-sky-400/15"
      >
        <button
          type="button"
          role="tab"
          aria-selected={section === 'netlify'}
          onClick={() => setSection('netlify')}
          className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            section === 'netlify'
              ? 'bg-sky-400 text-[#060A14]'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Globe className="w-4 h-4" />
          Netlify (Web &amp; PWA)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'flutter'}
          onClick={() => setSection('flutter')}
          className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            section === 'flutter'
              ? 'bg-sky-400 text-[#060A14]'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          Flutter (APK Android)
        </button>
      </div>

      {section === 'netlify' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {NETLIFY_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-[#0D1426] border border-sky-400/12 p-4 space-y-1.5"
            >
              <p className="text-xs font-semibold text-sky-400 tabular-nums">
                Étape {item.step}
              </p>
              <h2 className="text-sm font-semibold text-white">{item.title}</h2>
              <p className="text-xs text-slate-400 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#090F1E] border border-sky-400/15 p-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <span className="font-semibold text-white">Compilation sécurisée recommandée :</span>{' '}
          <span className="font-mono text-sky-300">lib/api_service.dart</span> supporte désormais{' '}
          <span className="font-mono text-sky-300">
            flutter build apk --release --dart-define=LLAMA_API_KEY=VOTRE_CLE
          </span>{' '}
          (ou le remplacement direct de <span className="font-mono text-sky-300">API_KEY</span>).
        </div>
      )}

      {/* File Browser & Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <nav
          aria-label={section === 'netlify' ? 'Fichiers Netlify' : 'Fichiers Flutter'}
          className="lg:col-span-4 rounded-2xl bg-[#0D1426] border border-sky-400/15 p-2 space-y-1 max-h-[540px] overflow-y-auto"
        >
          {files.map((file) => {
            const active = file.path === activeFile.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => handleSelectFile(file.path)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer flex items-start gap-2.5 ${
                  active
                    ? 'bg-sky-400/15 text-sky-200'
                    : 'text-slate-300 hover:bg-[#131D36]'
                }`}
              >
                <FileCode2
                  className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-sky-400' : 'text-slate-500'}`}
                />
                <div className="min-w-0">
                  <p className="font-mono text-xs font-medium truncate">{file.path}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{file.summary}</p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="lg:col-span-8 rounded-2xl bg-[#090F1E] border border-sky-400/15 overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-[#0D1426] border-b border-sky-400/12 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-xs sm:text-sm font-medium text-white truncate">
                {activeFile.path}
              </p>
              <p className="text-[11px] text-slate-400 truncate">{activeFile.summary}</p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#131D36] hover:bg-[#1C2A4D] text-xs font-medium text-slate-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedPath === activeFile.path ? (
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

          <pre className="p-4 overflow-x-auto max-h-[540px] text-[12px] leading-relaxed font-mono text-slate-200">
            <code>{activeFile.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
