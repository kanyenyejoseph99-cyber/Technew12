export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: number;
  error?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export const WELCOME_MESSAGE_TEXT =
  "Bonjour ! Je suis Assistant Tech New, l'assistant officiel de TECH NEW DE L'INTÉRIEUR.\n\nJe peux vous présenter nos services, donner nos prix de départ en dollars et vous orienter vers Joseph sur WhatsApp. Comment puis-je vous aider ?";

export const CHAT_STORAGE_KEY = 'tech_new_chat_sessions_v1';

export function createNewSession(initialMessages?: ChatMessage[]): ChatSession {
  const now = Date.now();
  return {
    id: `session_${now}_${Math.random().toString(36).slice(2, 8)}`,
    title: 'Nouvelle discussion',
    createdAt: now,
    updatedAt: now,
    messages: initialMessages ?? [
      {
        id: `msg_welcome_${now}`,
        role: 'assistant',
        text: WELCOME_MESSAGE_TEXT,
        timestamp: now,
      },
    ],
  };
}

export function loadChatSessions(): ChatSession[] {
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) {
      return [createNewSession()];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [createNewSession()];
    }
    const valid = parsed.filter(
      (s): s is ChatSession =>
        typeof s === 'object' &&
        s !== null &&
        typeof (s as ChatSession).id === 'string' &&
        Array.isArray((s as ChatSession).messages),
    );
    return valid.length > 0 ? valid : [createNewSession()];
  } catch {
    return [createNewSession()];
  }
}

export function saveChatSessions(sessions: ChatSession[]): void {
  try {
    window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(sessions.slice(0, 30)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
