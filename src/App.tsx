/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaction, BudgetLimit, SavingsTarget, ChatMessage, BUDGET_CATEGORIES } from './types';
import {
  INITIAL_TRANSACTIONS,
  INITIAL_BUDGET_LIMITS,
  INITIAL_SAVINGS_TARGET,
  INITIAL_CHAT
} from './data';
import MetricCard from './components/MetricCard';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import BudgetSection from './components/BudgetSection';
import SimulatorSection from './components/SimulatorSection';
import AICoachSection from './components/AICoachSection';

import {
  Wallet,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  BrainCircuit,
  Settings,
  Scale,
  RefreshCw,
  HeartPulse,
  Coins
} from 'lucide-react';

export default function App() {
  // --- Persistent States ---
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const stored = localStorage.getItem('personal_finance_ledger');
      return stored ? JSON.parse(stored) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [budgetBase, setBudgetBase] = useState<Record<string, number>>(() => {
    try {
      const stored = localStorage.getItem('personal_finance_budget_limits_v1');
      if (stored) return JSON.parse(stored);
      // Map initial budgets as category-to-limit dictionary
      const dict: Record<string, number> = {};
      INITIAL_BUDGET_LIMITS.forEach((item) => {
        dict[item.category] = item.limit;
      });
      return dict;
    } catch {
      const dict: Record<string, number> = {};
      INITIAL_BUDGET_LIMITS.forEach((item) => {
        dict[item.category] = item.limit;
      });
      return dict;
    }
  });

  const [savingsTarget, setSavingsTarget] = useState<SavingsTarget>(() => {
    try {
      const stored = localStorage.getItem('personal_finance_savings_target');
      return stored ? JSON.parse(stored) : INITIAL_SAVINGS_TARGET;
    } catch {
      return INITIAL_SAVINGS_TARGET;
    }
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const stored = localStorage.getItem('personal_finance_chat_logs');
      return stored ? JSON.parse(stored) : INITIAL_CHAT;
    } catch {
      return INITIAL_CHAT;
    }
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [currency] = useState('$');

  // --- Effects for LocalStorage Synchronization ---
  useEffect(() => {
    localStorage.setItem('personal_finance_ledger', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('personal_finance_budget_limits_v1', JSON.stringify(budgetBase));
  }, [budgetBase]);

  useEffect(() => {
    localStorage.setItem('personal_finance_savings_target', JSON.stringify(savingsTarget));
  }, [savingsTarget]);

  useEffect(() => {
    localStorage.setItem('personal_finance_chat_logs', JSON.stringify(messages));
  }, [messages]);

  // --- Calculations of Live Financial Ratios ---
  // Incomes sum
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  // Expenses sum
  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Net Balance
  const netSavings = totalIncome - totalExpenses;
  const currentTotalSavings = savingsTarget.currentSavings + Math.max(0, netSavings);

  // Spent calculation dynamically mapped per category
  const liveBudgets: Record<string, BudgetLimit> = {};
  BUDGET_CATEGORIES.forEach((cat) => {
    const limit = budgetBase[cat] !== undefined ? budgetBase[cat] : 150;
    const spent = transactions
      .filter((t) => t.type === 'expense' && t.category === cat)
      .reduce((sum, t) => sum + t.amount, 0);
    liveBudgets[cat] = { category: cat, limit, spent };
  });

  // Calculate dynamic savings rate of the tracked profile
  // If no transactions, fall back to target saving rate
  const actualSavingPercent = totalIncome > 0
    ? Math.max(0, Math.round((netSavings / totalIncome) * 100))
    : savingsTarget.savingRate;

  // --- Dynamic Financial Health Score calculation ---
  const calculateFinancialHealthScore = () => {
    let score = 75; // Initial average starting point

    // F1: Savings Ratio impact (Targeting savings percentage)
    const targetRate = savingsTarget.savingRate;
    const savingsDiff = actualSavingPercent - targetRate;
    score += savingsDiff * 0.8; // reward saving more, penalize saving less

    // F2: Overlimit categories penalty
    let overCount = 0;
    let warningCount = 0;
    Object.values(liveBudgets).forEach((b) => {
      const ratio = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
      if (ratio > 100) {
        overCount++;
      } else if (ratio >= 80) {
        warningCount++;
      }
    });

    score -= overCount * 12; // -12 points for each exceeded budget limit
    score -= warningCount * 5; // -5 points for warning zones

    // F3: Financial cushion factor
    if (currentTotalSavings > 10000) {
      score += 10;
    } else if (currentTotalSavings > 3000) {
      score += 5;
    } else if (currentTotalSavings < 500) {
      score -= 10;
    }

    // Clamp score safely between 10 and 100
    return Math.min(100, Math.max(10, Math.round(score)));
  };

  const healthScore = calculateFinancialHealthScore();

  // Get score visual details
  const getScoreAssessment = (score: number) => {
    if (score >= 85) return { label: 'Optimal Plan', color: 'text-emerald-600 bg-emerald-50 border-emerald-200', text: 'You have exceptional, active control of your cash flow!' };
    if (score >= 65) return { label: 'Healthy Control', color: 'text-indigo-600 bg-indigo-50 border-indigo-200', text: 'Good balance. Keep trimming micro-budgets to speed up compounding.' };
    if (score >= 45) return { label: 'Attention Advised', color: 'text-amber-600 bg-amber-50 border-amber-200', text: 'Impulsive category purchases are adding subtle structural drag.' };
    return { label: 'Critical Overspend', color: 'text-rose-600 bg-rose-50 border-rose-200', text: 'Cash flow limits exceeded! Initiate a saving freeze.' };
  };

  const scoreAssessment = getScoreAssessment(healthScore);

  // --- Handler Methods ---
  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const txWithId: Transaction = {
      ...newTx,
      id: `tx-${Date.now()}`
    };

    setTransactions((prev) => [txWithId, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUpdateLimit = (category: string, limit: number) => {
    setBudgetBase((prev) => ({
      ...prev,
      [category]: limit
    }));
  };

  const handleTargetChange = (newTarget: SavingsTarget) => {
    setSavingsTarget(newTarget);
  };

  const handleSendMessage = async (userText: string) => {
    // 1. Add user message
    const userMessage: ChatMessage = {
      id: `msg-usr-${Date.now()}`,
      sender: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsGenerating(true);

    try {
      // 2. Call our server proxy endpoint
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactions: transactions.slice(0, 15), // Send recent 15 logs to fit context smoothly
          budgets: liveBudgets,
          savingsTarget: {
            rate: savingsTarget.savingRate,
            horizonValue: `${yearsLabel(savingsTarget.horizonYears)} at ${savingsTarget.growthRate}% yield`
          },
          customPrompt: userText,
          currency
        })
      });

      if (!response.ok) {
        throw new Error('Analysis request failed on proxy server.');
      }

      const data = await response.json();

      // 3. Add Assistant response
      const assistantMessage: ChatMessage = {
        id: `msg-ast-${Date.now()}`,
        sender: 'assistant',
        content: data.text || "I was unable to analyze your profiles at this moment. Let's try again in a second!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error(err);
      const errorMessage: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        sender: 'assistant',
        content: `⚠️ **Financial API Alert:** Looks like your Gemini API key is missing or hasn't finished connecting. 

To resolve this and activate your smart behavioral coaching assistant, please set up your \`GEMINI_API_KEY\` in the **Settings > Secrets** panel in Google AI Studio! Once added, your budget queries connect directly.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsGenerating(false);
    }
  };

  const clearLedgerData = () => {
    if (window.confirm('Do you want to reset your ledger history to starter defaults?')) {
      setTransactions(INITIAL_TRANSACTIONS);
      const dict: Record<string, number> = {};
      INITIAL_BUDGET_LIMITS.forEach((item) => {
        dict[item.category] = item.limit;
      });
      setBudgetBase(dict);
      setSavingsTarget(INITIAL_SAVINGS_TARGET);
      setMessages(INITIAL_CHAT);
      localStorage.removeItem('personal_finance_ledger');
      localStorage.removeItem('personal_finance_budget_limits_v1');
      localStorage.removeItem('personal_finance_savings_target');
      localStorage.removeItem('personal_finance_chat_logs');
    }
  };

  const yearsLabel = (y: number) => (y === 1 ? '1 Year' : `${y} Years`);

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased text-slate-800 pb-16">
      {/* Visual Header */}
      <header id="app-header" className="bg-white border-b border-slate-100 py-5 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight flex items-center gap-2">
                Personal Finance Controller
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Gaining ultimate control of cash flow & long term compounding horizons
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              id="reset-state-btn"
              onClick={clearLedgerData}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-all flex items-center gap-1.5 cursor-pointer bg-white"
              title="Reset profile data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Workspace
            </button>
            <div className="px-3 py-1 bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-600 rounded-lg">
              Sandbox Draft Mode
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT CHUNK: Cockpit dashboard analytics and transaction logs (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Bento Block 1: Financial Health Score Indicator Dial & Core Stats */}
            <div id="health-dashboard-panel" className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-12">
                {/* Score Dial Circle */}
                <div className="sm:col-span-5 p-6 bg-slate-50/60 border-r border-slate-100 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">Finance Score</span>
                  
                  {/* Dynamic Score Circle */}
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="52"
                        className="stroke-slate-200"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="52"
                        className="stroke-indigo-600 transition-all duration-700 ease-out"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 52}
                        strokeDashoffset={2 * Math.PI * 52 * (1 - healthScore / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-3xl font-extrabold text-slate-900 font-mono tracking-tighter shrink-0">{healthScore}</span>
                      <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">Score</span>
                    </div>
                  </div>

                  <div className={`mt-3 px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold uppercase ${scoreAssessment.color}`}>
                    {scoreAssessment.label}
                  </div>
                </div>

                {/* Score details & live text statement */}
                <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-slate-700 font-display font-medium text-sm">
                      <HeartPulse className="w-5 h-5 text-rose-500" />
                      <h4>Behavioral Audit Feedback</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {scoreAssessment.text} Spending habits are tracked in real-time. Keep saving rate matching your target budget ratios to boost this rating value!
                    </p>
                  </div>

                  {/* Summary progress indicators */}
                  <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-100">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 block tracking-wider uppercase">Month Spend Margin</span>
                      <span className={`text-sm font-extrabold font-mono ${netSavings >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {currency}{netSavings.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 block tracking-wider uppercase">Savings Ratio</span>
                      <span className="text-sm font-extrabold font-mono text-slate-900">
                        {actualSavingPercent}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bento Block 2: 4-Way Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard
                id="metric-balance"
                title="Current Liquidity"
                value={`${currency}${currentTotalSavings.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
                subtext="Total net nested reserves"
                icon={Wallet}
                variant="info"
              />
              <MetricCard
                id="metric-income"
                title="Total Income"
                value={`${currency}${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
                subtext="All loaded cash flows"
                icon={TrendingUp}
                variant="success"
              />
              <MetricCard
                id="metric-expenses"
                title="Logged Expense"
                value={`${currency}${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
                subtext="Total debit transactions"
                icon={TrendingDown}
                variant="danger"
              />
              <MetricCard
                id="metric-savings"
                title="Budget Buffer"
                value={`${currency}${(budgetBase['Dining & Groceries'] || 0).toLocaleString()}`}
                subtext="Groceries limit base"
                icon={Coins}
                variant="warning"
              />
            </div>

            {/* Bento Block 3: Log Form & Transaction History Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-5">
                <TransactionForm onAddTransaction={handleAddTransaction} currency={currency} />
              </div>
              <div className="md:col-span-7">
                <TransactionList
                  transactions={transactions}
                  onDeleteTransaction={handleDeleteTransaction}
                  currency={currency}
                />
              </div>
            </div>

            {/* Bento Block 4: Compound Simulator Charting Widget */}
            <SimulatorSection onTargetChange={handleTargetChange} currency={currency} />

          </div>

          {/* RIGHT CHUNK: The Gemini AI Behavioral Coach (4 cols) */}
          <div className="lg:col-span-4 h-full">
            <div className="sticky top-[86px]">
              <AICoachSection
                messages={messages}
                onSendMessage={handleSendMessage}
                isGenerating={isGenerating}
                transactions={transactions}
                budgets={liveBudgets}
                savingsTarget={savingsTarget}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
