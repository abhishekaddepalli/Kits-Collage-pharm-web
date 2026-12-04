import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  MessageCircle,
  MessageSquare,
  Minimize2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useCms } from '../../app/providers/CmsContext';
import { cmsService } from '../../services/cms/cmsService';
import { resolveChatbotReply } from '../../utils/chatbotEngine';
import { SafeImage } from '../common/SafeImage';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  source?: string;
}

export const KitsChatbot: React.FC = () => {
  const { state } = useCms();
  const { chatbot } = state;

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionToken] = useState(() => `kits-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'msg-welcome',
      sender: 'bot',
      text: chatbot.welcomeMessage,
      time: 'Now',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const autoOpenedRef = useRef(false);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'msg-welcome') {
        return [{ ...prev[0], text: chatbot.welcomeMessage }];
      }
      return prev;
    });
  }, [chatbot.welcomeMessage]);

  useEffect(() => {
    const delay = chatbot.autoOpenDelayMs ?? 0;
    if (!chatbot.enabled || delay <= 0 || autoOpenedRef.current) return;
    const t = window.setTimeout(() => {
      autoOpenedRef.current = true;
      setIsOpen(true);
    }, delay);
    return () => window.clearTimeout(t);
  }, [chatbot.enabled, chatbot.autoOpenDelayMs]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  if (!chatbot.enabled) return null;

  const headerColor = chatbot.headerBgColor || chatbot.primaryColor || 'var(--kits-primary)';
  const userBubble = chatbot.userBubbleColor || chatbot.primaryColor || 'var(--kits-primary)';
  const botBubble = chatbot.botBubbleColor || '#FFFFFF';
  const posClass =
    chatbot.position === 'bottom-left'
      ? 'bottom-16 md:bottom-6 left-4 md:left-6'
      : 'bottom-16 md:bottom-6 right-4 md:right-6';
  const waNumber = (state.settings.contact.whatsappNumber || state.settings.contact.primaryPhone || '919701518708').replace(
    /[^\d]/g,
    ''
  );

  const resetConversation = () => {
    setMessages([
      {
        id: 'msg-welcome',
        sender: 'bot',
        text: chatbot.welcomeMessage,
        time: 'Now',
      },
    ]);
  };

  const sendQuery = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'msg-welcome')
      .slice(-6)
      .map((m) => ({
        role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
        text: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    let replyText = '';
    let sourceLabel = '';

    try {
      const res = await cmsService.sendChatbotMessage(trimmed, sessionToken, historyPayload);
      if (res.ok && res.data?.reply) {
        replyText = res.data.reply;
        if (res.data.provider === 'openai' || res.data.provider === 'gemini' || res.data.provider === 'anthropic' || res.data.provider === 'custom_openai') {
          sourceLabel = 'AI Assistant';
        } else if (res.data.provider === 'faq') {
          sourceLabel = 'Verified FAQ';
        }
      }
    } catch {
      // Resilient fallback handled below
    }

    if (!replyText) {
      const localMatch = resolveChatbotReply(trimmed, chatbot, {
        phone: state.settings.contact.primaryPhone,
        email: state.settings.contact.email,
        address: state.settings.contact.address,
        workingHours: state.settings.contact.workingHours,
      });
      replyText = localMatch.response;
      if (localMatch.matched) sourceLabel = 'Verified FAQ';
    }

    const botMsg: ChatMessage = {
      id: `b-${Date.now()}`,
      sender: 'bot',
      text: replyText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source: sourceLabel,
    };

    setMessages((prev) => [...prev, botMsg]);
    setIsTyping(false);
  };

  return (
    <div className={`fixed ${posClass} z-50`}>
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Open ${chatbot.name}`}
          style={{ backgroundColor: headerColor }}
          className={`group flex items-center justify-center text-white rounded-full shadow-lg hover:shadow-xl transition-all cursor-pointer ${
            chatbot.launcherStyle === 'circle'
              ? 'w-13 h-13'
              : 'sm:gap-2.5 w-12 h-12 sm:w-auto sm:h-auto sm:px-4 sm:py-3'
          }`}
        >
          <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0 overflow-hidden">
            {chatbot.showAvatar !== false && chatbot.avatarUrl ? (
              <SafeImage src={chatbot.avatarUrl} alt={chatbot.name} className="w-full h-full object-cover" />
            ) : (
              <MessageSquare className="w-4 h-4" />
            )}
          </span>
          {chatbot.launcherStyle !== 'circle' && (
            <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap pr-1">
              {chatbot.launcherLabel || chatbot.name}
            </span>
          )}
        </button>
      ) : (
        <div
          role="dialog"
          aria-label={chatbot.name}
          className="fixed inset-0 md:static md:w-[395px] md:h-[560px] bg-white md:rounded-2xl shadow-2xl border border-[var(--kits-border)] flex flex-col overflow-hidden"
        >
          {/* Chat Header */}
          <div
            style={{ backgroundColor: headerColor }}
            className="px-4 py-3.5 text-white flex items-center justify-between shrink-0"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0 overflow-hidden border border-white/20">
                {chatbot.showAvatar !== false && chatbot.avatarUrl ? (
                  <SafeImage src={chatbot.avatarUrl} alt={chatbot.name} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen className="w-4 h-4 text-[var(--kits-gold)]" />
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold truncate font-sans">{chatbot.name}</h2>
                <p className="text-[11px] text-purple-100 truncate">
                  {chatbot.subtitle || 'Institutional Helpdesk · Online'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetConversation}
                title="Reset chat"
                aria-label="Reset conversation"
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chat"
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FCFAFF]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'bot' && chatbot.showAvatar !== false && (
                  <SafeImage
                    src={chatbot.avatarUrl}
                    alt={`${chatbot.name} avatar`}
                    className="w-7 h-7 rounded-full object-cover border border-[var(--kits-border)] shrink-0"
                  />
                )}
                <div
                  style={
                    msg.sender === 'user'
                      ? { backgroundColor: userBubble }
                      : { backgroundColor: botBubble }
                  }
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'text-white rounded-br-sm'
                      : 'text-[var(--kits-heading)] border border-[var(--kits-border)] rounded-bl-sm'
                  }`}
                >
                  {msg.source && (
                    <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#52128B] bg-[#F5F0FC] px-2 py-0.5 rounded-full mb-1">
                      <Sparkles className="w-2.5 h-2.5" /> {msg.source}
                    </div>
                  )}
                  <div>{msg.text}</div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-500 pl-9">
                <span className="inline-flex gap-1 bg-white border border-[var(--kits-border)] px-3 py-2 rounded-2xl">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce [animation-delay:240ms]" />
                </span>
              </div>
            )}

            {/* Suggested Quick Questions */}
            <div className="pt-2">
              <p className="text-[11px] font-semibold text-slate-500 mb-2">Suggested topics</p>
              <div className="flex flex-wrap gap-1.5">
                {chatbot.suggestedQuestions.slice(0, 6).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendQuery(q)}
                    className="text-left text-xs px-3 py-1.5 rounded-full border border-[var(--kits-border)] bg-white hover:bg-[var(--kits-surface)] text-[var(--kits-primary)] font-medium transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Direct WhatsApp Handoff Bar */}
          {chatbot.showWhatsAppButton !== false && (
            <div className="px-3 py-1.5 bg-[#F6FBF8] border-t border-emerald-100 flex items-center justify-between text-[11px]">
              <span className="text-emerald-900 font-medium">Prefer live counseling?</span>
              <a
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                  'Hello KITS Admissions Desk, I have a question from the website.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
              >
                <MessageCircle className="w-3 h-3" /> Chat on WhatsApp ↗
              </a>
            </div>
          )}

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="p-3 bg-white border-t border-[var(--kits-border)] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={chatbot.placeholderText || 'Type your question...'}
              aria-label={`Ask ${chatbot.name}`}
              className="flex-1 px-3.5 py-2 text-sm bg-[#FCFAFF] border border-[var(--kits-border)] rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--kits-primary)]"
            />
            <button
              type="submit"
              aria-label="Send message"
              style={{ backgroundColor: headerColor }}
              className="w-9 h-9 rounded-full text-white flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
