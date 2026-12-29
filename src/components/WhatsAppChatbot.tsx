import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import {
  DEFAULT_PORTRAIT_IMAGE,
  TECH_NODES,
  type ProfileData,
} from '../data/portfolioData';
import {
  buildWhatsAppUrl,
  generateAssistantReply,
  type ChatMessage,
} from '../utils/chatAssistant';

interface WhatsAppChatbotProps {
  profile: ProfileData;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
}

const QUICK_PROMPTS = [
  'Tell me about RAG & LangGraph',
  'ML & Data Science stack',
  'What is FDE (In Progress)?',
  'How to reach on WhatsApp?',
];

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function WhatsAppChatbot({
  profile,
  isOpen,
  onToggle,
}: WhatsAppChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello — I am the portfolio assistant for ${profile.name}. Ask about Python, ML, Deep Learning, RAG, LangGraph, or Langflow, or send a direct WhatsApp message anytime.`,
      timestamp: nowTimeLabel(),
      whatsappPrefill: `Hi ${profile.name}, I visited your portfolio and would like to connect.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [latestWhatsappText, setLatestWhatsappText] = useState(
    `Hi ${profile.name}, I visited your portfolio and would like to connect.`
  );
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    inputRef.current?.focus();
  }, [isOpen, messages.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggle(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onToggle]);

  const sendQuestion = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: nowTimeLabel(),
    };

    const { reply, whatsappPrefill } = generateAssistantReply(
      trimmed,
      profile,
      TECH_NODES
    );

    const botMsg: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply,
      timestamp: nowTimeLabel(),
      whatsappPrefill,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setLatestWhatsappText(whatsappPrefill);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const directWhatsAppHref = buildWhatsAppUrl(
    profile.phone,
    input.trim() ? `Hi ${profile.name}, ${input.trim()}` : latestWhatsappText
  );

  return (
    <div className="fixed bottom-5 right-5 z-[65] flex flex-col items-end">
      {isOpen && (
        <section
          role="dialog"
          aria-label="Direct Message Assistant and WhatsApp Chat"
          data-testid="whatsapp-chatbot-drawer"
          className="bento-card mb-3 flex h-[min(540px,calc(100vh-110px))] w-[min(385px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl shadow-2xl backdrop-blur-md"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#F4F0E8]/10 bg-[#070709]/95 px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={profile.photoUrl || DEFAULT_PORTRAIT_IMAGE}
                alt={profile.name}
                className="h-10 w-10 shrink-0 rounded-full border border-[#D69E52]/70 object-cover object-top"
              />
              <div className="min-w-0">
                <p className="font-display text-sm font-bold tracking-[0.03em] text-[#F4F0E8] truncate">
                  {profile.name}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[#D69E52] truncate">
                  AI Assistant · WhatsApp {profile.phone}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Close direct message chatbot"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F4F0E8]/15 text-[#A29D95] transition-colors hover:border-[#D69E52] hover:text-[#F4F0E8]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl border px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      isUser
                        ? 'border-[#D69E52]/50 bg-[#D69E52]/12 text-[#F4F0E8]'
                        : 'border-[#F4F0E8]/[0.09] bg-[#070709] text-[#F4F0E8]/90'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.whatsappPrefill && !isUser && (
                      <div className="mt-2 border-t border-[#F4F0E8]/[0.08] pt-2">
                        <a
                          href={buildWhatsAppUrl(profile.phone, msg.whatsappPrefill)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#D69E52] hover:text-[#E6B46C]"
                        >
                          <span>Continue on WhatsApp</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-[#6E6A64] tabular-nums">
                    {isUser ? 'You' : 'Assistant'} · {msg.timestamp}
                  </span>
                </div>
              );
            })}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick prompts */}
          <div className="flex flex-wrap gap-1.5 border-t border-[#F4F0E8]/[0.08] bg-[#0A0A0D] px-4 py-2.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendQuestion(prompt)}
                className="rounded-md border border-[#F4F0E8]/12 bg-[#0E0E12] px-2.5 py-1 text-[11px] text-[#A29D95] transition-colors hover:border-[#D69E52]/70 hover:text-[#F4F0E8]"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input composer + Direct WhatsApp launch */}
          <div className="border-t border-[#F4F0E8]/10 bg-[#070709] p-3.5">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <label htmlFor="chatbot-message-input" className="sr-only">
                Type a question or WhatsApp message
              </label>
              <input
                ref={inputRef}
                id="chatbot-message-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about skills or type a message..."
                className="min-w-0 flex-1 rounded-lg border border-[#F4F0E8]/15 bg-[#0E0E12] px-3 py-2 text-xs text-[#F4F0E8] placeholder:text-[#6E6A64] focus:border-[#D69E52] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message to assistant"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F0E8] text-[#070709] transition-colors hover:bg-[#D69E52]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <a
              href={directWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-direct-link"
              className="mt-2.5 flex w-full items-center justify-between rounded-lg border border-[#D69E52]/65 bg-[#D69E52]/12 px-3.5 py-2 text-xs font-semibold text-[#F4F0E8] transition-colors hover:bg-[#D69E52] hover:text-[#070709]"
            >
              <span>Send Directly on WhatsApp ({profile.phone})</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      )}

      {/* Compact Pill Trigger Button */}
      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        aria-expanded={isOpen}
        aria-label={
          isOpen
            ? 'Close WhatsApp chat assistant'
            : 'Open WhatsApp direct message chatbot'
        }
        className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D69E52]/65 bg-[#0B0B0F]/95 px-4 text-xs font-semibold text-[#F4F0E8] shadow-xl backdrop-blur-md transition-colors hover:bg-[#D69E52] hover:text-[#070709]"
      >
        <MessageSquare className="h-4 w-4 text-[#D69E52]" aria-hidden="true" />
        <span className="whitespace-nowrap">WhatsApp Chat</span>
      </button>
    </div>
  );
}
