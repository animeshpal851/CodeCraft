import React, { useState, useEffect, useRef } from 'react';
import { mentorAPI } from '../services/api';
import {
  Sparkles,
  Bot,
  Send,
  Loader2,
  HelpCircle,
  AlertTriangle,
  Gauge,
  Lightbulb,
  X,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  Code2,
  Trash2,
  Terminal,
} from 'lucide-react';

export const AIMentorDrawer = ({
  isOpen,
  onClose,
  challengeTitle = 'Coding Problem',
  challengeDescription = '',
  code = '',
  language = 'Python',
  recentError = '',
}) => {
  const initialGreeting = {
    id: 1,
    sender: 'mentor',
    text: `Hello! I'm your **CodeCraft AI Mentor**.

I am here to guide you through **${language}** and help you develop true problem-solving intuition!
- Click a suggested prompt chip below, or ask any conceptual question.
- Need a hint? Click **Give hint** to get progressive Socratic guidance.
- Stuck on a bug? Click **Explain error** to diagnose what went wrong.`,
  };

  const [messages, setMessages] = useState([initialGreeting]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeHintTier, setActiveHintTier] = useState(1);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // If new error occurs in the workspace, notify the user in chat
  useEffect(() => {
    if (recentError && isOpen) {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.text.includes('diagnose this error together')) return prev;
        return [
          ...prev,
          {
            id: Date.now(),
            sender: 'system',
            text: `⚠️ A runtime or compiler error was detected. Click **Explain error** to diagnose it together!`,
          },
        ];
      });
    }
  }, [recentError, isOpen]);

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'mentor',
        text: `Chat cleared! How can I help you master **${challengeTitle}** in **${language}**?`,
      },
    ]);
    setActiveHintTier(1);
  };

  const sendQuery = async (queryText) => {
    const query = queryText.trim();
    if (!query || loading) return;

    const userMsg = { id: Date.now(), sender: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await mentorAPI.chat({
        message: query,
        code,
        language,
        challengeTitle,
        challengeDescription,
        error: recentError,
      });

      const mentorReply = {
        id: Date.now() + 1,
        sender: 'mentor',
        text: res.data?.message || 'Let us explore this together. What does your current intuition tell you?',
      };
      setMessages((prev) => [...prev, mentorReply]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: 'I had trouble processing that request just now, but remember: break the problem into smaller subproblems and test the smallest unit first!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    sendQuery(inputMessage);
  };

  const handleGetHint = async (tierToFetch) => {
    const tier = tierToFetch || activeHintTier;
    if (loading) return;
    setLoading(true);

    const userMsg = { id: Date.now(), sender: 'user', text: `Can you give me a Hint (Tier ${tier}) for this challenge?` };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await mentorAPI.getHint({
        tier,
        code,
        language,
        challengeTitle,
        challengeDescription,
      });

      const hintData = res.data;
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: `#### ${hintData.title || `Tier ${tier} Hint`}\n${hintData.content}`,
        },
      ]);

      if (tier < 3) {
        setActiveHintTier(tier + 1);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: `**Hint Tier ${tier}**: Consider your input boundaries. What data structure gives you the fastest lookup time for your intermediate results?`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleExplainError = async () => {
    if (loading) return;
    setLoading(true);

    const userMsg = { id: Date.now(), sender: 'user', text: 'Can you explain the error I encountered?' };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await mentorAPI.explainError({
        error: recentError || 'General execution warning or mismatch',
        code,
        language,
        challengeTitle,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: res.data?.markdown || `### 🔍 Error Breakdown\n${res.data?.analysis || 'An error occurred during execution.'}\n\n**Advice:** ${res.data?.advice || 'Check loop boundaries and variable types.'}`,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: `### 🔍 Error Breakdown\nVerify your collection bounds and return statements. In **${language}**, common culprits are index boundaries or unhandled null/empty inputs.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handlePromptChip = (chipType) => {
    if (chipType === 'hint') {
      handleGetHint(activeHintTier);
    } else if (chipType === 'error') {
      handleExplainError();
    } else if (chipType === 'concept') {
      sendQuery(`Can you explain the core underlying computer science concept behind ${challengeTitle} in ${language}?`);
    } else if (chipType === 'logic') {
      sendQuery(`What high-level algorithmic logic and step-by-step approach should I consider for ${challengeTitle}?`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-white dark:bg-[#12141c] border-l border-neutral-200 dark:border-[#222634] shadow-2xl flex flex-col transition-all duration-300">
      {/* Header */}
      <div className="p-4 border-b border-neutral-200 dark:border-[#222634] flex items-center justify-between bg-neutral-50/80 dark:bg-[#0c0d0e]/80 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold font-mono text-neutral-900 dark:text-white">
                AI Mentor
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/30">
                Socratic Tutor
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[11px] font-mono text-neutral-500 truncate max-w-[180px]">
                {challengeTitle}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-bold">
                {language}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleClearChat}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
            title="Close AI Mentor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="p-2.5 border-b border-neutral-200 dark:border-[#222634] bg-neutral-50 dark:bg-[#161822] flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono scrollbar-none">
        <button
          onClick={() => handlePromptChip('concept')}
          disabled={loading}
          className="px-2.5 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30 flex items-center gap-1 shrink-0 font-medium cursor-pointer transition disabled:opacity-50"
        >
          <Sparkles className="w-3 h-3 text-blue-500" />
          <span>Explain concept</span>
        </button>

        <button
          onClick={() => handlePromptChip('logic')}
          disabled={loading}
          className="px-2.5 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 flex items-center gap-1 shrink-0 font-medium cursor-pointer transition disabled:opacity-50"
        >
          <HelpCircle className="w-3 h-3 text-purple-500" />
          <span>Explain logic</span>
        </button>

        <button
          onClick={() => handlePromptChip('hint')}
          disabled={loading}
          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1 shrink-0 font-medium cursor-pointer transition disabled:opacity-50"
        >
          <Lightbulb className="w-3 h-3 text-emerald-500" />
          <span>Give hint (T{activeHintTier})</span>
        </button>

        {recentError && (
          <button
            onClick={() => handlePromptChip('error')}
            disabled={loading}
            className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30 flex items-center gap-1 shrink-0 font-medium cursor-pointer transition disabled:opacity-50"
          >
            <AlertTriangle className="w-3 h-3 text-rose-500" />
            <span>Explain error</span>
          </button>
        )}
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          const isSystem = m.sender === 'system';

          if (isSystem) {
            return (
              <div
                key={m.id}
                className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 font-mono text-[11px]"
              >
                {m.text}
              </div>
            );
          }

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 leading-relaxed font-sans ${
                  isUser
                    ? 'bg-emerald-600 text-white rounded-br-none'
                    : 'bg-neutral-100 dark:bg-[#1a1d28] text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-[#262a38] rounded-bl-none prose prose-invert max-w-none'
                }`}
              >
                {m.text.split('\n').map((line, idx) => {
                  if (line.startsWith('### ') || line.startsWith('#### ')) {
                    return (
                      <p key={idx} className="font-bold text-emerald-600 dark:text-emerald-400 my-1 font-mono">
                        {line.replace(/^#+\s*/, '')}
                      </p>
                    );
                  }
                  if (line.startsWith('> ')) {
                    return (
                      <blockquote key={idx} className="pl-2 border-l-2 border-emerald-500 italic my-1 text-neutral-600 dark:text-neutral-400">
                        {line.substring(2)}
                      </blockquote>
                    );
                  }
                  return (
                    <p key={idx} className={idx > 0 ? 'mt-1' : ''}>
                      {line}
                    </p>
                  );
                })}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-neutral-400 text-xs font-mono p-2">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
            <span>AI Mentor is thinking...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <form
        onSubmit={handleSendMessage}
        className="p-3 border-t border-neutral-200 dark:border-[#222634] bg-neutral-50/50 dark:bg-[#0c0d0e]/50 backdrop-blur-md flex items-center gap-2"
      >
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder={`Ask about ${language} syntax, logic, or hints...`}
          className="flex-1 bg-white dark:bg-[#161822] border border-neutral-200 dark:border-[#262a38] rounded-xl px-3.5 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={loading || !inputMessage.trim()}
          className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 cursor-pointer transition shrink-0"
          title="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
