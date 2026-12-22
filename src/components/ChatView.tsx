import {useEffect, useRef, useState, type FormEvent} from 'react';
import {
  Send,
  History,
  Plus,
  Trash2,
  X,
  RotateCcw,
  WifiOff,
  ExternalLink,
  MessageSquare,
  Copy,
  Check,
} from 'lucide-react';
import {BRAND, QUICK_QUESTIONS, buildWhatsAppUrl} from '../data/brand';
import {
  createNewSession,
  loadChatSessions,
  saveChatSessions,
  type ChatMessage,
  type ChatSession,
} from '../types/chat';
import {BrandImage} from './BrandImage';

interface ChatViewProps {
  pendingPrompt: string | null;
  onPromptConsumed: () => void;
}

function formatTime(ts: number): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

function formatShortDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export function ChatView({pendingPrompt, onPromptConsumed}: ChatViewProps) {
  const [initialSessions] = useState<ChatSession[]>(() => loadChatSessions());
  const [sessions, setSessions] = useState<ChatSession[]>(initialSessions);
  const [activeId, setActiveId] = useState<string>(initialSessions[0]?.id ?? '');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [historyOpen, setHistoryOpen] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const consumedPromptRef = useRef<string | null>(null);

  const activeSession =
    sessions.find((s) => s.id === activeId) ?? sessions[0] ?? createNewSession();

  // Persist sessions locally whenever updated
  useEffect(() => {
    saveChatSessions(sessions);
  }, [sessions]);

  // Monitor browser online/offline state
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-scroll smoothly when messages or typing state change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({behavior: 'smooth', block: 'end'});
  }, [activeSession.messages.length, isTyping]);

  const updateSessionMessages = (
    targetId: string,
    updater: (prev: ChatSession) => ChatSession,
  ) => {
    setSessions((prev) => {
      const exists = prev.some((s) => s.id === targetId);
      if (!exists) {
        const fresh = updater(createNewSession());
        return [fresh, ...prev];
      }
      const next = prev.map((s) => (s.id === targetId ? updater(s) : s));
      // Bring active updated session to top
      const updated = next.find((s) => s.id === targetId);
      if (!updated) return next;
      return [updated, ...next.filter((s) => s.id !== targetId)];
    });
  };

  const sendMessage = async (rawText: string, isRetry = false) => {
    const text = rawText.trim();
    if (!text || isTyping) return;

    const targetSessionId = activeSession.id;
    const now = Date.now();
    setInput('');
    setLastFailedPrompt(null);

    let historySnapshot: ChatMessage[] = activeSession.messages;

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `u_${now}_${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text,
        timestamp: now,
      };
      historySnapshot = [...activeSession.messages, userMsg];
      updateSessionMessages(targetSessionId, (s) => {
        const isFirstUserMsg = !s.messages.some((m) => m.role === 'user');
        return {
          ...s,
          title: isFirstUserMsg
            ? text.length > 36
              ? `${text.slice(0, 36)}…`
              : text
            : s.title,
          updatedAt: now,
          messages: [...s.messages, userMsg],
        };
      });
    } else {
      // Remove trailing error bubble before retrying
      historySnapshot = activeSession.messages.filter((m) => !m.error);
      updateSessionMessages(targetSessionId, (s) => ({
        ...s,
        updatedAt: now,
        messages: s.messages.filter((m) => !m.error),
      }));
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOffline(true);
      setLastFailedPrompt(text);
      const offlineMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        text: 'Vérifiez votre connexion et réessayez',
        timestamp: Date.now(),
        error: true,
      };
      updateSessionMessages(targetSessionId, (s) => ({
        ...s,
        updatedAt: Date.now(),
        messages: [...s.messages, offlineMsg],
      }));
      return;
    }

    setIsTyping(true);
    try {
      const payloadMessages = historySnapshot
        .filter((m) => !m.error && m.id.indexOf('msg_welcome_') !== 0)
        .map((m) => ({role: m.role, text: m.text}));

      if (payloadMessages.length === 0 || payloadMessages[payloadMessages.length - 1].role !== 'user') {
        payloadMessages.push({role: 'user', text});
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({messages: payloadMessages}),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        const errorText = data.error || 'Vérifiez votre connexion et réessayez';
        setLastFailedPrompt(text);
        updateSessionMessages(targetSessionId, (s) => ({
          ...s,
          updatedAt: Date.now(),
          messages: [
            ...s.messages,
            {
              id: `err_${Date.now()}`,
              role: 'assistant',
              text: errorText,
              timestamp: Date.now(),
              error: true,
            },
          ],
        }));
        return;
      }

      updateSessionMessages(targetSessionId, (s) => ({
        ...s,
        updatedAt: Date.now(),
        messages: [
          ...s.messages,
          {
            id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            role: 'assistant',
            text: data.reply!.trim(),
            timestamp: Date.now(),
          },
        ],
      }));
    } catch {
      setLastFailedPrompt(text);
      updateSessionMessages(targetSessionId, (s) => ({
        ...s,
        updatedAt: Date.now(),
        messages: [
          ...s.messages,
          {
            id: `err_${Date.now()}`,
            role: 'assistant',
            text: 'Vérifiez votre connexion et réessayez',
            timestamp: Date.now(),
            error: true,
          },
        ],
      }));
    } finally {
      setIsTyping(false);
    }
  };

  // Trigger incoming prompt from Home or Services tabs
  useEffect(() => {
    if (pendingPrompt && pendingPrompt !== consumedPromptRef.current) {
      consumedPromptRef.current = pendingPrompt;
      onPromptConsumed();
      void sendMessage(pendingPrompt);
    }
    if (!pendingPrompt) {
      consumedPromptRef.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleNewSession = () => {
    const fresh = createNewSession();
    setSessions((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setLastFailedPrompt(null);
    setHistoryOpen(false);
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== sessionId);
      if (remaining.length === 0) {
        const fresh = createNewSession();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (activeId === sessionId) {
        setActiveId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleClearAllSessions = () => {
    const fresh = createNewSession();
    setSessions([fresh]);
    setActiveId(fresh.id);
    setLastFailedPrompt(null);
    setConfirmClearAll(false);
    setHistoryOpen(false);
  };

  const handleCopyMessage = async (msgId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(msgId);
      setTimeout(() => setCopiedMsgId(null), 1800);
    } catch {
      setCopiedMsgId(null);
    }
  };

  const renderHistoryList = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-sky-400/12 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">Historique local</h2>
        <button
          type="button"
          onClick={handleNewSession}
          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-sky-400/12 hover:bg-sky-400 hover:text-[#060A14] text-sky-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Nouveau
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {sessions.map((session) => {
          const isSelected = session.id === activeSession.id;
          return (
            <div
              key={session.id}
              className={`group flex items-center gap-2 rounded-xl px-3 py-2.5 transition-colors ${
                isSelected
                  ? 'bg-[#131D36] text-white'
                  : 'text-slate-300 hover:bg-[#0D1426]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveId(session.id);
                  setLastFailedPrompt(null);
                  setHistoryOpen(false);
                }}
                className="flex-1 min-w-0 text-left cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-sky-400' : 'text-slate-500'}`} />
                  <p className="text-xs font-medium truncate">{session.title}</p>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 pl-5.5 tabular-nums">
                  {session.messages.length} msg <span aria-hidden="true">·</span> {formatShortDate(session.updatedAt)}
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSession(session.id)}
                aria-label="Supprimer cette discussion"
                className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-sky-400/10 space-y-2.5">
        {confirmClearAll ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearAllSessions}
              className="flex-1 min-h-[36px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium cursor-pointer transition-colors"
            >
              Confirmer
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearAll(false)}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#131D36] hover:bg-[#1C2A4D] text-slate-200 text-xs font-medium cursor-pointer transition-colors"
            >
              Annuler
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#131D36] hover:bg-rose-500/15 text-slate-300 hover:text-rose-300 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Effacer l&apos;historique
          </button>
        )}
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Vos conversations sont sauvegardées localement sur cet appareil.
        </p>
      </div>
    </div>
  );

  return (
    <div className="w-full h-[calc(100dvh-6.75rem)] lg:h-dvh flex bg-[#060A14]">
      {/* Desktop History Column */}
      <aside className="hidden xl:flex w-72 shrink-0 flex-col bg-[#090F1E] border-r border-sky-400/12">
        {renderHistoryList()}
      </aside>

      {/* Mobile History Drawer */}
      {historyOpen ? (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          <div
            className="flex-1 bg-black/60 backdrop-blur-xs"
            onClick={() => setHistoryOpen(false)}
          />
          <aside className="w-80 max-w-[85vw] bg-[#090F1E] border-l border-sky-400/20 flex flex-col relative">
            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              aria-label="Fermer l'historique"
              className="absolute top-3 right-3 min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {renderHistoryList()}
          </aside>
        </div>
      ) : null}

      {/* Main Chat Pane */}
      <section className="flex-1 min-w-0 flex flex-col h-full">
        {/* Chat Header */}
        <header className="shrink-0 h-16 px-4 sm:px-6 bg-[#0D1426] border-b border-sky-400/15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-sky-400/30 shrink-0 bg-[#060A14]">
              <BrandImage
                src={BRAND.logoSrc}
                alt="Assistant Tech New"
                className="w-full h-full object-cover"
                fallbackLabel="TN"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-semibold text-white truncate">
                {BRAND.assistantName}
              </h1>
              <p className="text-[11px] sm:text-xs text-sky-300 truncate">
                {isTyping
                  ? "Assistant en train d'écrire..."
                  : `${BRAND.name}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href={buildWhatsAppUrl(
                "Bonjour Joseph, je viens d'échanger avec Assistant Tech New et je souhaite confirmer ma commande.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#16A34A]/15 hover:bg-[#16A34A] text-emerald-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              WhatsApp
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleNewSession}
              title="Nouvelle discussion"
              aria-label="Nouvelle discussion"
              className="min-h-[40px] min-w-[40px] rounded-lg bg-[#131D36] hover:bg-[#1C2A4D] text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              title="Historique des conversations"
              aria-label="Ouvrir l'historique"
              className="xl:hidden min-h-[40px] min-w-[40px] rounded-lg bg-[#131D36] hover:bg-[#1C2A4D] text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <History className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Offline Banner */}
        {isOffline ? (
          <div className="shrink-0 px-4 py-2.5 bg-amber-950/70 border-b border-amber-500/30 flex items-center gap-2 text-xs sm:text-sm text-amber-200">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>Vérifiez votre connexion et réessayez</span>
          </div>
        ) : null}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-3 bg-[#060A14]">
          <div className="max-w-3xl mx-auto space-y-3">
            {activeSession.messages.map((msg) => {
              const isUser = msg.role === 'user';
              const mentionsWhatsApp = !isUser && !msg.error && msg.text.includes('848 018 632');

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[86%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      msg.error
                        ? 'bg-[#2A1218] text-rose-100 border border-rose-500/35 rounded-tl-sm'
                        : isUser
                          ? 'bg-[#0284C7] text-white rounded-tr-sm'
                          : 'bg-[#0F182E] text-slate-100 border border-sky-400/12 rounded-tl-sm'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.error && lastFailedPrompt ? (
                      <button
                        type="button"
                        onClick={() => void sendMessage(lastFailedPrompt, true)}
                        className="mt-2.5 min-h-[36px] px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-100 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Réessayer
                      </button>
                    ) : null}

                    {mentionsWhatsApp ? (
                      <div className="mt-3 pt-2.5 border-t border-sky-400/12">
                        <a
                          href={buildWhatsAppUrl(
                            "Bonjour Joseph, je vous contacte suite à ma discussion avec Assistant Tech New.",
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                          Écrire à Joseph sur WhatsApp (+243 848 018 632)
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-1 px-1 flex items-center gap-2.5 text-[10px] text-slate-500 tabular-nums">
                    <span>{formatTime(msg.timestamp)}</span>
                    {!isUser && !msg.error ? (
                      <button
                        type="button"
                        onClick={() => void handleCopyMessage(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 text-slate-400 hover:text-sky-300 transition-colors cursor-pointer"
                        aria-label="Copier la réponse"
                      >
                        {copiedMsgId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            Copié
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Copier
                          </>
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}

            {isTyping ? (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-tl-sm bg-[#0F182E] border border-sky-400/15 px-4 py-3 flex items-center gap-2.5">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-sky-400" />
                  </div>
                  <span className="text-xs text-sky-300 font-medium">
                    Assistant en train d&apos;écrire...
                  </span>
                </div>
              </div>
            ) : null}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Bottom Dock: Quick Questions + Input */}
        <div className="shrink-0 bg-[#090F1E] border-t border-sky-400/12 px-3 sm:px-6 pt-3 pb-3 space-y-2.5">
          <div className="max-w-3xl mx-auto flex items-center gap-2 overflow-x-auto pb-1">
            {QUICK_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                disabled={isTyping}
                onClick={() => void sendMessage(question)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#131D36] hover:bg-sky-400/20 disabled:opacity-50 border border-sky-400/20 text-xs font-medium text-sky-100 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {question}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isTyping}
              placeholder="Écrivez votre message..."
              aria-label="Message à Assistant Tech New"
              className="flex-1 min-w-0 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0D1426] border border-sky-400/20 focus:border-sky-400 focus:outline-none text-sm text-white placeholder:text-slate-500 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isTyping || input.trim().length === 0}
              aria-label="Envoyer le message"
              className="min-h-[46px] min-w-[48px] px-4 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-[#131D36] disabled:text-slate-500 text-[#060A14] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
