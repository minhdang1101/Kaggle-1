/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, CONCHING_CHIPS, Transaction, BudgetLimit, SavingsTarget } from '../types';
import { BrainCircuit, Send, Sparkles, Loader2, User, HelpCircle, Activity } from 'lucide-react';

interface AICoachSectionProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isGenerating: boolean;
  transactions: Transaction[];
  budgets: Record<string, BudgetLimit>;
  savingsTarget: SavingsTarget;
}

// Sleek, efficient custom mini markdown formatting parser for styled AI outcomes without package bloat
function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    let cleanLine = line;

    // Check for Headers (e.g., ### Title)
    if (cleanLine.startsWith('### ')) {
      return (
        <h4 key={idx} className="font-display font-bold text-sm text-slate-800 mt-3 mb-1.5 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          {cleanLine.replace('### ', '')}
        </h4>
      );
    }
    if (cleanLine.startsWith('## ')) {
      return (
        <h3 key={idx} className="font-display font-bold text-base text-slate-900 mt-4 mb-2">
          {cleanLine.replace('## ', '')}
        </h3>
      );
    }
    if (cleanLine.startsWith('# ')) {
      return (
        <h2 key={idx} className="font-display font-extrabold text-lg text-indigo-950 mt-4 mb-2">
          {cleanLine.replace('# ', '')}
        </h2>
      );
    }

    // Check for Bullet points (- or *)
    if (cleanLine.startsWith('- ') || cleanLine.startsWith('* ')) {
      const content = cleanLine.substring(2);
      return (
        <li key={idx} className="ml-4 list-disc text-xs sm:text-sm text-slate-700 leading-relaxed py-0.5">
          {parseBold(content)}
        </li>
      );
    }

    // Default paragraph lines (skipping double newlines)
    if (cleanLine.trim() === '') {
      return <div key={idx} className="h-2" />;
    }

    return (
      <p key={idx} className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-1.5">
        {parseBold(cleanLine)}
      </p>
    );
  });
}

// Parsing custom **bold text** tokens inside strings
function parseBold(str: string): React.ReactNode[] {
  const parts = str.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-bold text-slate-900 bg-indigo-50/40 px-0.5 rounded-sm">
          {part.slice(2, -2)}
        </strong>
      );
    }
    // Simple inline highlights for currency tags
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={index} className="font-mono text-xs text-indigo-700 bg-slate-100 px-1 py-0.5 rounded-md">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export default function AICoachSection({
  messages,
  onSendMessage,
  isGenerating,
  transactions,
  budgets,
  savingsTarget
}: AICoachSectionProps) {
  const [inputValue, setInputValue] = useState('');
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to chat bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isGenerating) return;

    onSendMessage(inputValue.trim());
    setInputValue('');
  };

  const handleChipClick = (promptText: string) => {
    if (isGenerating) return;
    onSendMessage(promptText);
  };

  return (
    <div id="ai-coach-card" className="bg-slate-900 text-slate-200 rounded-2xl border border-slate-800 shadow-xl flex flex-col h-[650px] relative overflow-hidden">
      {/* Decorative dark background mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.1),transparent_45%)] pointer-events-none" />

      {/* Box Header */}
      <div className="relative z-10 px-5 py-4 border-b border-slate-800/80 bg-slate-950/40 backdrop-blur-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-500/30 shadow-inner">
            <BrainCircuit className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm sm:text-base text-white flex items-center gap-1.5 leading-none">
              Behavioral Budget Buddy
              <span className="text-[9px] bg-indigo-500/30 text-indigo-200 font-bold px-1.5 py-0.2 rounded-sm uppercase tracking-wider">Gemini IQ</span>
            </h3>
            <span className="text-[10px] text-slate-400 mt-1 block">Your psychological cashflow coach</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
          <span>Active</span>
        </div>
      </div>

      {/* Messages Window Scroll */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 relative z-14 scrollbar-thin">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              id={`chat-msg-${msg.id}`}
              className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              <div
                className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center border text-xs font-bold leading-none select-none ${
                  isUser
                    ? 'bg-slate-800 border-slate-700 text-indigo-400'
                    : 'bg-indigo-600 border-indigo-700 text-white'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <BrainCircuit className="w-4 h-4" />}
              </div>

              <div
                className={`p-3.5 rounded-2xl text-xs sm:text-sm shadow-xs ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/60'
                }`}
              >
                <div className="space-y-1.5 break-words">
                  {isUser ? <p className="leading-relaxed whitespace-pre-line">{msg.content}</p> : renderFormattedText(msg.content)}
                </div>
                <div className="text-[9px] text-slate-400/80 text-right mt-1.5 font-mono select-none">
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Generator Animation */}
        {isGenerating && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="w-7 h-7 rounded-lg bg-indigo-900 border border-indigo-800 text-indigo-300 shrink-0 flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3.5 rounded-2xl rounded-tl-none border border-slate-800 bg-slate-800/50 text-slate-300 flex items-center gap-2">
              <span className="text-xs font-medium font-sans">Synthesizing behavioral savings map...</span>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Suggestion Chips and Custom Input */}
      <div className="relative z-10 p-4 border-t border-slate-800/80 bg-slate-950/60 space-y-3 shrink-0">
        {/* Scrollable Prompt Suggestion Box */}
        <div className="space-y-1.5">
          <span className="text-[9px] font-extrabold text-slate-500 block uppercase tracking-wider flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            Quick coaching audits
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none scroll-smooth">
            {CONCHING_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                id={`chip-coaching-${idx}`}
                disabled={isGenerating}
                onClick={() => handleChipClick(chip.prompt)}
                className="shrink-0 text-[11px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 px-3 py-1.5 rounded-full border border-slate-700 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form Message input */}
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            id="chat-input-text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isGenerating}
            placeholder={isGenerating ? "Evaluating records..." : "Ask: 'Can I buy a espresso machine?' / 'Analyze food budget'"}
            className="flex-1 text-xs sm:text-sm px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-sans"
          />
          <button
            type="submit"
            id="chat-send-submit-btn"
            disabled={!inputValue.trim() || isGenerating}
            className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed border border-indigo-700 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <p className="text-[9px] text-slate-500 leading-none text-center pt-0.5">
          Buddy analyzes your local {transactions.length} spending logs + {Object.keys(budgets).length} category targets.
        </p>
      </div>
    </div>
  );
}
