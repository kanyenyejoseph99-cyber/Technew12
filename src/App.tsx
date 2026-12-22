import {useState} from 'react';
import {
  Home,
  MessageSquareText,
  LayoutGrid,
  UserRound,
  Menu,
  MessageCircle,
} from 'lucide-react';
import {BRAND, buildWhatsAppUrl} from './data/brand';
import {BrandImage} from './components/BrandImage';
import {HomeView} from './components/HomeView';
import {ChatView} from './components/ChatView';
import {ServicesView} from './components/ServicesView';
import {ContactView} from './components/ContactView';
import {MenuDrawer} from './components/MenuDrawer';

type TabKey = 'home' | 'chat' | 'services' | 'contact';

const NAV_ITEMS: Array<{key: TabKey; label: string; icon: typeof Home}> = [
  {key: 'home', label: 'Accueil', icon: Home},
  {key: 'chat', label: 'Assistant', icon: MessageSquareText},
  {key: 'services', label: 'Services', icon: LayoutGrid},
  {key: 'contact', label: 'Contact', icon: UserRound},
];

function getInitialTab(): TabKey {
  if (typeof window === 'undefined') return 'home';
  const param = new URLSearchParams(window.location.search).get('tab');
  if (param === 'chat' || param === 'services' || param === 'contact' || param === 'home') {
    return param;
  }
  return 'home';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>(getInitialTab);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const openChatWithPrompt = (prompt?: string) => {
    if (prompt) {
      setPendingPrompt(prompt);
    }
    setActiveTab('chat');
  };

  return (
    <div className="min-h-dvh bg-[#060A14] text-slate-100 flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#090F1E] border-r border-sky-400/12 sticky top-0 h-dvh">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="p-5 border-b border-sky-400/10 flex items-center gap-3 text-left cursor-pointer hover:bg-[#0D1426] transition-colors"
        >
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-sky-400/25 shrink-0 bg-[#060A14]">
            <BrandImage
              src={BRAND.logoSrc}
              alt="Logo TECH NEW"
              className="w-full h-full object-cover"
              fallbackLabel="TN"
            />
          </div>
          <span className="font-[var(--font-display)] text-sm font-bold text-white tracking-tight whitespace-nowrap truncate">
            {BRAND.shortName}
          </span>
        </button>

        <nav aria-label="Navigation principale" className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-sky-400/14 text-sky-300'
                    : 'text-slate-300 hover:bg-[#0D1426] hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sky-400' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
              menuOpen
                ? 'bg-sky-400/14 text-sky-300'
                : 'text-slate-300 hover:bg-[#0D1426] hover:text-white'
            }`}
          >
            <Menu className="w-4 h-4 shrink-0 text-slate-400" />
            Menu
          </button>
        </nav>

        <div className="p-4 border-t border-sky-400/10 space-y-2.5">
          <div className="text-xs text-slate-400 leading-relaxed">
            <p className="font-medium text-slate-200">{BRAND.founder}</p>
            <p className="mt-0.5">{BRAND.city}</p>
          </div>
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp direct
          </a>
        </div>
      </aside>

      {/* Mobile Compact Top Header (48px) */}
      <header className="lg:hidden sticky top-0 z-30 h-12 px-4 bg-[#090F1E]/95 backdrop-blur-md border-b border-sky-400/12 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="font-[var(--font-display)] text-sm font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          {BRAND.name}
        </button>
        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-emerald-400 whitespace-nowrap shrink-0"
        >
          WhatsApp
        </a>
      </header>

      {/* Main Content Canvas */}
      <main
        className={`flex-1 min-w-0 ${
          activeTab === 'chat' ? 'pb-[60px] lg:pb-0' : 'pb-24 lg:pb-10'
        }`}
      >
        {activeTab === 'home' ? (
          <HomeView
            onStartChat={openChatWithPrompt}
            onViewServices={() => setActiveTab('services')}
            onOpenContact={() => setActiveTab('contact')}
          />
        ) : null}

        {activeTab === 'chat' ? (
          <ChatView
            pendingPrompt={pendingPrompt}
            onPromptConsumed={() => setPendingPrompt(null)}
          />
        ) : null}

        {activeTab === 'services' ? (
          <ServicesView onAskAssistant={(prompt) => openChatWithPrompt(prompt)} />
        ) : null}

        {activeTab === 'contact' ? <ContactView /> : null}
      </main>

      {/* Floating WhatsApp Button (hidden on Chat tab to avoid overlapping input) */}
      {activeTab !== 'chat' ? (
        <a
          href={buildWhatsAppUrl(
            "Bonjour Joseph, je vous contacte depuis TECH NEW DE L'INTÉRIEUR.",
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contacter Joseph sur WhatsApp au +243 848 018 632"
          title="Contacter sur WhatsApp"
          className="fixed right-4 bottom-20 lg:right-6 lg:bottom-6 z-30 w-13 h-13 rounded-full bg-[#16A34A] hover:bg-[#15803D] active:scale-95 text-white flex items-center justify-center shadow-lg shadow-black/40 transition-transform"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      ) : null}

      {/* Mobile Bottom Tab Bar (60px) */}
      <nav
        aria-label="Navigation mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[#090F1E]/95 backdrop-blur-md border-t border-sky-400/15 grid grid-cols-5 items-center pb-safe"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.key && !menuOpen;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setActiveTab(item.key);
              }}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
            menuOpen ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] font-medium whitespace-nowrap">Menu</span>
        </button>
      </nav>

      {/* Menu Drawer with Télécharger mon APK */}
      <MenuDrawer
        open={menuOpen}
        activeTab={activeTab}
        onClose={() => setMenuOpen(false)}
        onNavigate={(tab) => setActiveTab(tab)}
      />
    </div>
  );
}
