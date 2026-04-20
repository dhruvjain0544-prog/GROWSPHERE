import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Send, 
  Bot, 
  User, 
  Calendar, 
  CheckCircle2
} from 'lucide-react';
import Markdown from 'react-markdown';
import { cn } from '../lib/utils';
import { DISPLAY_CONTACT_EMAIL, LOGO_DARK_PATH, LOGO_LIGHT_PATH } from '../lib/lead';

// --- Types ---
interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  type?: 'text' | 'options' | 'booking';
  options?: string[];
  slots?: string[];
}

interface ChatAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
}

const INITIAL_GREETING = "Growsphere Consulting Operational Protocol 1.0 initiated. I am the Growth Analyst. To architect your expansion, I need to understand your mission first. What is the core nature of your digital ecosystem?";

const QUALIFYING_STEPS = [
  {
    question: "Excellent. Resource allocation is critical for scaling intensity. What is your estimated capital deployment?",
    options: ["$499 - $5k", "$10k - $25k", "$25k - $100k", "Unlimited Series A+"],
    key: 'budget'
  },
  {
    question: "Manifestation velocity matters. When do you require this reality to be deployed?",
    options: ["ASAP (Blitz)", "4-8 Weeks", "Quarterly Cycle", "Strategic Planning"],
    key: 'timeline'
  },
  {
    question: "Analysis complete. I've prepared a strategic projection for your expansion. Let's schedule a deep-dive growth briefing. Which slot works for your timeline?",
    booking: true,
    slots: ["Mon, 10:00 AM", "Mon, 2:00 PM", "Tue, 11:30 AM", "Wed, 4:00 PM"],
    key: 'booking'
  }
];

const getStrategicReply = (text: string, choices: Record<string, string>) => {
  const normalizedText = text.toLowerCase();
  const need = choices.need || 'digital platform';
  const timeline = choices.timeline || 'your preferred launch window';
  const budget = choices.budget || 'your current budget range';
  const booking = choices.booking || 'a strategy slot';

  if (normalizedText.includes('price') || normalizedText.includes('cost') || normalizedText.includes('budget')) {
    return `Your current allocation is logged as **${budget}**. Final pricing depends on scope density, integrations, automation depth, and launch velocity. For a precise estimate, the fastest path is our booked strategy briefing at **${booking}**.`;
  }

  if (normalizedText.includes('time') || normalizedText.includes('timeline') || normalizedText.includes('delivery') || normalizedText.includes('launch')) {
    return `For a **${need}** project targeting **${timeline}**, we usually phase the work into strategy, interface design, build, and launch hardening. The exact schedule depends on features and integrations, but your current timing target is already captured for the briefing.`;
  }

  if (normalizedText.includes('security') || normalizedText.includes('safe') || normalizedText.includes('secure')) {
    return `Security remains part of the standard operating model: encrypted traffic, secure coding practices, access control discipline, and deployment hardening. We map the exact safeguards to your product type during the strategy call.`;
  }

  if (normalizedText.includes('ai') || normalizedText.includes('automation')) {
    return `AI can be layered into **${need}** through lead qualification, support copilots, workflow automation, knowledge retrieval, and internal operations tooling. The right stack depends on where automation creates the most leverage for your business first.`;
  }

  if (normalizedText.includes('book') || normalizedText.includes('call') || normalizedText.includes('meeting')) {
    return `Your briefing slot is currently set to **${booking}**. If you want, you can keep using this panel to outline goals, blockers, or must-have features before the session.`;
  }

  if (normalizedText.includes('email') || normalizedText.includes('contact')) {
    return `You can reach the team directly at **${DISPLAY_CONTACT_EMAIL}**. If you already have scope, budget, and timing in mind, send those details and we can turn them into a clearer execution brief quickly.`;
  }

  return `Expansion signal received. Based on your **${need}** scope, **${budget}** budget band, and **${timeline}** target, the strongest next move is to turn the briefing at **${booking}** into a concrete execution plan with priorities, architecture, and rollout phases.`;
};

export const ChatAssistant: React.FC<ChatAssistantProps> = ({ isOpen, onClose, theme }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: INITIAL_GREETING, type: 'options', options: ["Web Ecosystem", "Mobile App", "Enterprise SaaS", "Strategic Infrastructure"] }
  ]);
  const [input, setInput] = useState('');
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const addMessage = (msg: Omit<Message, 'id'>) => {
    setMessages(prev => [...prev, { ...msg, id: Math.random().toString(36).substring(7) }]);
  };

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const trimmedText = text.trim();

    // Add user message
    addMessage({ role: 'user', content: trimmedText });
    setInput('');

    if (step < QUALIFYING_STEPS.length) {
      const choiceKey = step === 0 ? 'need' : QUALIFYING_STEPS[step - 1].key;
      setChoices((prev) => ({ ...prev, [choiceKey]: trimmedText }));
      setIsTyping(true);

      setTimeout(() => {
        const nextStepData = QUALIFYING_STEPS[step];
        setStep(step + 1);
        addMessage({ 
          role: 'assistant', 
          content: nextStepData.question, 
          type: nextStepData.booking ? 'booking' : 'options',
          options: nextStepData.options,
          slots: nextStepData.slots
        });
        setIsTyping(false);
      }, 1000);
    } else {
      const nextChoices =
        trimmedText.startsWith('Confirmed:')
          ? { ...choices, booking: trimmedText.replace('Confirmed:', '').trim() }
          : choices;

      if (nextChoices !== choices) {
        setChoices(nextChoices);
      }

      setIsTyping(true);

      setTimeout(() => {
        const response = trimmedText.startsWith('Confirmed:')
          ? `Deep-dive briefing locked for **${nextChoices.booking}**. Your expansion profile is now queued with these parameters:

- Scope: **${nextChoices.need || 'Digital Product'}**
- Budget: **${nextChoices.budget || 'To be confirmed'}**
- Timeline: **${nextChoices.timeline || 'To be confirmed'}**

Use this channel to add any critical requirements before the session.`
          : getStrategicReply(trimmedText, nextChoices);

        addMessage({ role: 'assistant', content: response });
        setIsTyping(false);
      }, 900);
    }
  };

  const handleOptionClick = (option: string) => {
    handleSend(option);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 100, scale: 0.9 }}
          role="dialog"
          aria-modal="true"
          aria-label="Growth analyst chat"
          className="fixed inset-x-4 bottom-20 z-[100] h-[min(76vh,620px)] bg-card-bg border border-border rounded-[28px] shadow-[0_40px_100px_rgba(0,0,0,0.2)] overflow-hidden flex flex-col sm:inset-x-auto sm:left-6 sm:w-[400px] sm:bottom-24 sm:rounded-[32px]"
        >
          {/* Header */}
          <div className="p-6 border-b border-border bg-bg/40 backdrop-blur-md flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white px-2.5 py-2 shadow-[0_12px_40px_rgba(255,255,255,0.08)]">
                <img src={theme === 'dark' ? LOGO_DARK_PATH : LOGO_LIGHT_PATH} alt="Growsphere Consulting" className="h-5 w-auto" />
              </div>
              <div>
                <div className="text-sm font-bold text-text-primary tracking-tight">Growth Analyst</div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
                  <span className="text-[10px] text-accent font-bold uppercase tracking-widest">Active Link</span>
                </div>
              </div>
            </div>
            <button type="button" aria-label="Close chat" onClick={onClose} className="p-2 hover:bg-text-primary/5 rounded-full transition-colors">
              <X className="w-5 h-5 text-text-secondary" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-grow overflow-y-auto p-6 space-y-6 scrollbar-hide">
            {messages.map((msg) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={msg.id}
                className={cn(
                  "flex gap-3",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full border border-border flex items-center justify-center shrink-0",
                  msg.role === 'assistant' ? "bg-text-primary/5" : "bg-accent/10"
                )}>
                  {msg.role === 'assistant' ? <Bot className="w-4 h-4 text-accent" /> : <User className="w-4 h-4 text-accent" />}
                </div>
                <div className="space-y-3 max-w-[80%]">
                  <div className={cn(
                    "p-4 rounded-2xl text-sm leading-relaxed",
                    msg.role === 'assistant' ? "bg-text-primary/5 text-text-primary" : "bg-accent text-black font-semibold"
                  )}>
                    <div className="prose prose-invert prose-sm max-w-none">
                      <Markdown>{msg.content}</Markdown>
                    </div>
                  </div>

                  {msg.type === 'options' && msg.options && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {msg.options.map((opt) => (
                        <button
                          type="button"
                          key={opt}
                          onClick={() => handleOptionClick(opt)}
                          className="px-4 py-2 bg-text-primary/5 border border-border rounded-full text-[11px] font-bold text-text-secondary hover:border-accent hover:text-accent transition-all"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.type === 'booking' && msg.slots && (
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      {msg.slots.map((slot) => (
                        <button
                          type="button"
                          key={slot}
                          onClick={() => handleOptionClick(`Confirmed: ${slot}`)}
                          className="flex items-center justify-center gap-2 px-3 py-2 bg-accent/10 border border-accent/30 rounded-xl text-[11px] font-bold text-accent hover:bg-accent hover:text-black transition-all"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-text-primary/5 border border-border flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-accent" />
                </div>
                <div className="p-4 rounded-2xl bg-text-primary/5 flex gap-1 items-center">
                  <div className="w-1.5 h-1.5 bg-accent/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 bg-accent/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 bg-accent/40 rounded-full animate-bounce" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-6 border-t border-border bg-bg/40 backdrop-blur-md">
            <div className="relative">
              <input
                aria-label="Chat message"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
                placeholder="Type your transmission..."
                className="w-full bg-text-primary/5 border border-border rounded-xl py-3 pl-4 pr-12 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-accent transition-all"
              />
              <button 
                type="button"
                aria-label="Send chat message"
                onClick={() => handleSend(input)}
                disabled={!input.trim()}
                className="absolute right-2 top-1.5 p-2 bg-accent text-black rounded-lg hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 flex flex-col items-center justify-center gap-2 text-center">
              <span className="text-[10px] font-bold text-text-secondary/60 uppercase tracking-widest leading-none">
                Direct email: {DISPLAY_CONTACT_EMAIL}
              </span>
              <CheckCircle2 className="w-3 h-3 text-text-secondary/60" />
              <span className="text-[10px] font-bold text-text-secondary/60 uppercase tracking-widest leading-none">Global Sync Enabled</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
