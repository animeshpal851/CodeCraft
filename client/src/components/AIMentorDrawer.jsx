import React, { useState, useEffect, useRef, useCallback } from 'react';
import { mentorAPI } from '../services/api';
import {
  Sparkles,
  Bot,
  Send,
  Loader2,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  X,
  RefreshCw,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Trash2,
  User,
  Code2,
  ArrowRight,
  Clock,
  Terminal,
} from 'lucide-react';

/**
 * Code Block Component with 1-Click Copy and Language Tag
 */
const CodeBlock = ({ code, language = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy code to clipboard', err);
    }
  };

  const displayLang = (language || 'code').toUpperCase();

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-neutral-700/60 bg-[#0d1117] text-neutral-100 font-mono text-[11px] shadow-lg">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#161b22] border-b border-neutral-700/60 text-neutral-400 select-none">
        <div className="flex items-center gap-1.5 font-bold tracking-wider text-[10px]">
          <Terminal className="w-3 h-3 text-emerald-400" />
          <span>{displayLang}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded hover:bg-neutral-700/60 text-neutral-300 hover:text-white transition cursor-pointer"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 text-neutral-400" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[11px] leading-relaxed font-mono scrollbar-thin scrollbar-thumb-neutral-700">
        <code>{code}</code>
      </pre>
    </div>
  );
};

/**
 * Rich Markdown Formatter for Mentor Messages
 */
const FormattedMessage = ({ text }) => {
  if (!text) return null;

  // Split text into code blocks vs standard text
  const parts = [];
  const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.substring(lastIndex, match.index) });
    }
    parts.push({ type: 'code', language: match[1], content: match[2].trimEnd() });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.substring(lastIndex) });
  }

  const renderInlineFormatted = (rawStr) => {
    // Process inline code `foo`, bold **bar**, and link-style text
    const segments = rawStr.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return segments.map((seg, idx) => {
      if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
        return (
          <code
            key={idx}
            className="px-1.5 py-0.5 rounded bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] border border-emerald-500/20"
          >
            {seg.slice(1, -1)}
          </code>
        );
      }
      if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
        return (
          <strong key={idx} className="font-bold text-neutral-900 dark:text-neutral-100">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return seg;
    });
  };

  return (
    <div className="space-y-2 text-xs leading-relaxed font-sans break-words">
      {parts.map((part, pIdx) => {
        if (part.type === 'code') {
          return <CodeBlock key={pIdx} code={part.content} language={part.language} />;
        }

        const lines = part.content.split('\n');
        return (
          <div key={pIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();

              if (!trimmed) {
                return <div key={lIdx} className="h-1" />;
              }

              // Headers: ### or ####
              if (trimmed.startsWith('#### ')) {
                return (
                  <h5 key={lIdx} className="font-bold text-emerald-600 dark:text-emerald-400 font-mono text-xs mt-2 mb-1">
                    {trimmed.replace(/^####\s*/, '')}
                  </h5>
                );
              }
              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lIdx} className="font-bold text-emerald-600 dark:text-emerald-400 font-mono text-sm mt-3 mb-1 border-b border-emerald-500/20 pb-0.5">
                    {trimmed.replace(/^###\s*/, '')}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lIdx} className="font-bold text-neutral-900 dark:text-white font-mono text-sm mt-3 mb-1">
                    {trimmed.replace(/^##\s*/, '')}
                  </h3>
                );
              }

              // Blockquotes: > quote
              if (trimmed.startsWith('> ')) {
                return (
                  <blockquote
                    key={lIdx}
                    className="pl-3 py-1 my-1.5 border-l-2 border-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-r-lg text-neutral-700 dark:text-neutral-300 italic text-[11px]"
                  >
                    {renderInlineFormatted(trimmed.replace(/^>\s*/, ''))}
                  </blockquote>
                );
              }

              // Bullet points: - item or * item
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 ml-1 my-0.5">
                    <span className="text-emerald-500 font-bold mt-0.5">•</span>
                    <span className="flex-1">{renderInlineFormatted(trimmed.substring(2))}</span>
                  </div>
                );
              }

              // Numbered list: 1. item
              const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
              if (numMatch) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 ml-1 my-0.5">
                    <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 rounded mt-0.5">
                      {numMatch[1]}
                    </span>
                    <span className="flex-1">{renderInlineFormatted(numMatch[2])}</span>
                  </div>
                );
              }

              return (
                <p key={lIdx} className="leading-relaxed text-neutral-800 dark:text-neutral-200">
                  {renderInlineFormatted(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export const AIMentorDrawer = ({
  isOpen,
  onClose,
  challengeTitle = '',
  challengeDescription = '',
  code = '',
  language = 'Python',
  recentError = '',
}) => {
  const initialGreeting = {
    id: 1,
    sender: 'mentor',
    text: `Hello! I'm your **CodeCraft AI Mentor**.

I am a full-spectrum programming assistant ready to help you master **Python**, **C**, **C++**, **DSA**, **OOP**, and **software engineering**!
- Ask me **any** question: *"Explain binary search"*, *"How do pointers work in C?"*, *"Show recursion with an example"*.
- Stuck on this challenge? Click **Give hint** or **Explain concept** above.
- Debugging an issue? Click **Explain error** or paste code here!`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

  const [messages, setMessages] = useState([initialGreeting]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeHintTier, setActiveHintTier] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState(null);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      // Auto-focus input when opened
      setTimeout(() => textareaRef.current?.focus(), 150);
    }
  }, [messages, isOpen, scrollToBottom]);

  // If a new error occurs in the workspace, add an alert chip notification in chat
  useEffect(() => {
    if (recentError && isOpen) {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.text.includes('Execution error detected')) return prev;
        return [
          ...prev,
          {
            id: Date.now(),
            sender: 'system',
            text: `⚠️ Execution error detected: \`${recentError.slice(0, 100)}\`. Click **Explain error** to diagnose it together!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ];
      });
    }
  }, [recentError, isOpen]);

  // Clear chat conversation
  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'mentor',
        text: `Chat cleared! How can I help you master **${challengeTitle || 'programming'}** in **${language}**?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setActiveHintTier(1);
    setInputMessage('');
  };

  // Copy full message text
  const handleCopyMessage = async (msgId, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(msgId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (e) {}
  };

  // Send query to AI backend
  const sendQuery = async (queryText) => {
    const query = queryText.trim();
    if (!query || loading) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      timestamp: timeStr,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputMessage('');
    setLoading(true);

    // Build history for conversational continuity
    const historyPayload = nextMessages.slice(-8).map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text,
    }));

    try {
      const res = await mentorAPI.chat({
        message: query,
        code,
        language,
        challengeTitle,
        challengeDescription,
        error: recentError,
        history: historyPayload,
      });

      const mentorReply = {
        id: Date.now() + 1,
        sender: 'mentor',
        text: res.data?.message || 'I am ready to help! What concept or code snippet would you like to explore next?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, mentorReply]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: `I ran into a temporary connection issue. However, you can explore the problem step-by-step: check your loop boundaries, verify memory allocations, or ask me for a progressive hint!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Form submit / Enter key handler
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendQuery(inputMessage);
    }
  };

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    sendQuery(inputMessage);
  };

  // Handle Progressive Hint (Tier 1 -> Tier 2 -> Tier 3)
  const handleGetHint = async (tierToFetch) => {
    const tier = tierToFetch || activeHintTier;
    if (loading) return;
    setLoading(true);

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: `Can you give me a Hint (Tier ${tier}) for ${challengeTitle || 'this challenge'}?`,
      timestamp: timeStr,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await mentorAPI.getHint({
        tier,
        code,
        language,
        challengeTitle: challengeTitle || 'Coding Challenge',
        challengeDescription,
      });

      const hintData = res.data;
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: `#### ${hintData.title || `Tier ${tier} Hint`}\n${hintData.content}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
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
          text: `**Hint Tier ${tier}**: Consider your input boundaries. What data structure gives you the fastest lookup time for intermediate results?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Explain error
  const handleExplainError = async () => {
    if (loading) return;
    setLoading(true);

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: 'Can you diagnose and explain the error I encountered in my code?',
      timestamp: timeStr,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await mentorAPI.explainError({
        error: recentError || 'Index boundary or compilation mismatch',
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
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: `### 🔍 Error Breakdown\nVerify collection bounds and return statements. In **${language}**, common culprits are index boundaries or unhandled null/empty inputs.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Analyze complexity
  const handleAnalyzeComplexity = async () => {
    if (loading) return;
    setLoading(true);

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: 'What is the time and space complexity of my current code?',
      timestamp: timeStr,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await mentorAPI.analyzeComplexity({
        code: code || 'def solve(): pass',
        language,
        challengeTitle,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: res.data?.markdown || `### 📊 Complexity Evaluation\n- **Time**: ${res.data?.estimatedTimeComplexity || 'O(N)'}\n- **Space**: ${res.data?.estimatedSpaceComplexity || 'O(1)'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'mentor',
          text: `### 📊 Complexity Evaluation\nBased on standard traversal patterns, linear loops over an array scale with $O(N)$ time complexity and $O(1)$ auxiliary space unless extra collections are allocated.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Handle Quick Prompt Chips
  const handlePromptChip = (chipType) => {
    if (chipType === 'hint') {
      handleGetHint(activeHintTier);
    } else if (chipType === 'error') {
      handleExplainError();
    } else if (chipType === 'complexity') {
      handleAnalyzeComplexity();
    } else if (chipType === 'binary_search') {
      sendQuery('Can you explain the Binary Search algorithm with an example in ' + language + ' and analyze its time complexity?');
    } else if (chipType === 'recursion') {
      sendQuery('How does recursion work and how does the call stack execute recursive calls?');
    } else if (chipType === 'pointers') {
      sendQuery('Explain how pointers and dynamic memory management work in C and C++ with code examples.');
    } else if (chipType === 'concept') {
      sendQuery(`What are the core computer science concepts and optimal algorithmic techniques for ${challengeTitle || 'this problem'} in ${language}?`);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-y-0 right-0 z-50 bg-white dark:bg-[#10131c] border-l border-neutral-200 dark:border-[#222634] shadow-2xl flex flex-col transition-all duration-300 ease-in-out ${
        isExpanded ? 'w-full sm:w-[620px]' : 'w-full sm:w-[460px]'
      }`}
    >
      {/* 1. HEADER */}
      <div className="p-3.5 border-b border-neutral-200 dark:border-[#222634] flex items-center justify-between bg-neutral-50/90 dark:bg-[#0c0e14]/90 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold font-mono text-neutral-900 dark:text-white">
                CodeCraft AI Mentor
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Online Tutor
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              {challengeTitle ? (
                <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate max-w-[200px]" title={challengeTitle}>
                  {challengeTitle}
                </span>
              ) : (
                <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                  General Coding Hub
                </span>
              )}
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-bold">
                {language}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
            title={isExpanded ? 'Collapse Drawer' : 'Expand Drawer'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleClearChat}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
            title="Clear Chat / New Conversation"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
            title="Close AI Mentor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. SUGGESTED PROMPT CHIPS */}
      <div className="p-2 border-b border-neutral-200 dark:border-[#222634] bg-neutral-50/80 dark:bg-[#141722]/80 flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono scrollbar-none shrink-0">
        <button
          type="button"
          onClick={() => handlePromptChip('hint')}
          disabled={loading}
          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1 shrink-0 font-medium cursor-pointer transition disabled:opacity-50"
        >
          <Lightbulb className="w-3 h-3 text-emerald-500" />
          <span>Give hint (T{activeHintTier})</span>
        </button>

        {recentError && (
          <button
            type="button"
            onClick={() => handlePromptChip('error')}
            disabled={loading}
            className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-500/40 flex items-center gap-1 shrink-0 font-bold cursor-pointer transition disabled:opacity-50 animate-pulse"
          >
            <AlertTriangle className="w-3 h-3 text-rose-500" />
            <span>Explain error</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => handlePromptChip('complexity')}
          disabled={loading}
          className="px-2.5 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 flex items-center gap-1 shrink-0 font-medium cursor-pointer transition disabled:opacity-50"
        >
          <Clock className="w-3 h-3 text-indigo-500" />
          <span>Complexity (Big-O)</span>
        </button>

        <button
          type="button"
          onClick={() => handlePromptChip('binary_search')}
          disabled={loading}
          className="px-2.5 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30 flex items-center gap-1 shrink-0 font-medium cursor-pointer transition disabled:opacity-50"
        >
          <Sparkles className="w-3 h-3 text-blue-500" />
          <span>Binary Search</span>
        </button>

        <button
          type="button"
          onClick={() => handlePromptChip('recursion')}
          disabled={loading}
          className="px-2.5 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 flex items-center gap-1 shrink-0 font-medium cursor-pointer transition disabled:opacity-50"
        >
          <HelpCircle className="w-3 h-3 text-purple-500" />
          <span>Recursion</span>
        </button>

        <button
          type="button"
          onClick={() => handlePromptChip('pointers')}
          disabled={loading}
          className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1 shrink-0 font-medium cursor-pointer transition disabled:opacity-50"
        >
          <Code2 className="w-3 h-3 text-amber-500" />
          <span>Pointers in C</span>
        </button>
      </div>

      {/* 3. MESSAGES STREAM */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs scrollbar-thin scrollbar-thumb-neutral-300 dark:scrollbar-thumb-neutral-800">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          const isSystem = m.sender === 'system';

          if (isSystem) {
            return (
              <div
                key={m.id}
                className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 font-mono text-[11px] flex items-start gap-2 shadow-sm"
              >
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed">{m.text}</div>
              </div>
            );
          }

          return (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs shadow-sm ${
                  isUser
                    ? 'bg-neutral-800 dark:bg-neutral-700 text-white'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble Container */}
              <div className={`flex flex-col max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`relative rounded-2xl px-4 py-3 leading-relaxed shadow-sm transition-all ${
                    isUser
                      ? 'bg-emerald-600 text-white rounded-tr-none'
                      : 'bg-neutral-100 dark:bg-[#181c28] text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-[#272c3d] rounded-tl-none'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap font-sans text-xs">{m.text}</p>
                  ) : (
                    <FormattedMessage text={m.text} />
                  )}

                  {/* Copy message button (for AI replies) */}
                  {!isUser && (
                    <div className="mt-2 pt-1 border-t border-neutral-200 dark:border-neutral-800/80 flex items-center justify-between text-[10px] text-neutral-400">
                      <span>AI Mentor</span>
                      <button
                        type="button"
                        onClick={() => handleCopyMessage(m.id, m.text)}
                        className="hover:text-neutral-900 dark:hover:text-white flex items-center gap-1 transition cursor-pointer"
                        title="Copy message response"
                      >
                        {copiedMessageId === m.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span className="text-emerald-500">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy response</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Timestamp */}
                {m.timestamp && (
                  <span className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1 px-1 font-mono">
                    {m.timestamp}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3 rounded-2xl bg-neutral-100 dark:bg-[#181c28] border border-neutral-200 dark:border-[#272c3d] rounded-tl-none flex items-center gap-2 text-xs font-mono text-neutral-500">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
              <span>AI Mentor is thinking & crafting response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 4. MULTILINE INPUT BAR */}
      <div className="p-3 border-t border-neutral-200 dark:border-[#222634] bg-neutral-50/80 dark:bg-[#0c0e14]/80 backdrop-blur-md shrink-0">
        <form onSubmit={handleSendMessage} className="space-y-1.5">
          <div className="flex items-end gap-2 bg-white dark:bg-[#161a26] border border-neutral-200 dark:border-[#272c3d] rounded-2xl p-2 focus-within:border-emerald-500 transition shadow-inner">
            <textarea
              ref={textareaRef}
              rows={2}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask any programming question, syntax, logic, or bug diagnosis...`}
              className="flex-1 bg-transparent border-none text-xs font-mono text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none resize-none leading-relaxed"
            />
            <button
              type="submit"
              disabled={loading || !inputMessage.trim()}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-40 disabled:hover:bg-emerald-600 transition cursor-pointer shadow-md shrink-0"
              title="Send message (Enter)"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
          <div className="flex items-center justify-between px-1 text-[10px] font-mono text-neutral-400">
            <span>Press <kbd className="px-1 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">Enter</kbd> to send, <kbd className="px-1 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">Shift + Enter</kbd> for newline</span>
            <span>Markdown & code supported</span>
          </div>
        </form>
      </div>
    </div>
  );
};
