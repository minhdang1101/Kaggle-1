/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Transaction {
  id: string;
  title: string;
  type: 'income' | 'expense';
  amount: number;
  date: string; // YYYY-MM-DD
  category: string;
  notes?: string;
  tags?: string;
}

export interface BudgetLimit {
  category: string;
  limit: number;
  spent: number;
}

export interface SavingsTarget {
  monthlyIncome: number;
  savingRate: number; // percentage, e.g. 20
  currentSavings: number;
  horizonYears: number; // e.g. 5
  growthRate: number; // e.g. 7% expected annual return
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// Pre-defined default list of budget categories for a solid UX
export const BUDGET_CATEGORIES = [
  'Dining & Groceries',
  'Housing & Utilities',
  'Shopping',
  'Transport',
  'Subscriptions & Sub-services',
  'Health & Fitness',
  'Entertainment & Leisure',
  'Others'
] as const;

export type CategoryType = typeof BUDGET_CATEGORIES[number];

// Predefined suggestion chips for the behavioral AI advisor
export const CONCHING_CHIPS = [
  {
    label: "My Financial Audit 🔍",
    prompt: "Please analyze my spending profile, calculate my financial health score based on the income, logs, and budgets, and highlight any high-risk categories."
  },
  {
    label: "Impulse Control Hacks 🛑",
    prompt: "I keep buying things on impulse, especially shopping. Brainstorm 3 actionable psychological and physical habits to create friction before I purchase."
  },
  {
    label: "Savings Jar Plan 🏺",
    prompt: "I want to establish a 6-month Emergency Fund buffer. Based on my current savings rate and net cash flow, map out a progressive timeline and tell me how to automate it."
  },
  {
    label: "Subscriptions Overload 💸",
    prompt: "Help me evaluate my ongoing recurring subscriptions and tech services. Suggest a 'Subscription Fasting' protocol to trim hidden baseline costs."
  }
];
