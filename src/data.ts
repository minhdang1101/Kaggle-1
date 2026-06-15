/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction, BudgetLimit, SavingsTarget, ChatMessage } from './types';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    title: 'Monthly Main Salary',
    type: 'income',
    amount: 3200,
    date: '2026-06-01',
    category: 'Others',
    notes: 'Primary job payment',
    tags: 'salary, recurring'
  },
  {
    id: 'tx-2',
    title: 'Freelance UI/UX Design',
    type: 'income',
    amount: 650,
    date: '2026-06-08',
    category: 'Others',
    notes: 'Client dashboard handoff',
    tags: 'freelance, design'
  },
  {
    id: 'tx-3',
    title: 'Weekly Grocery Stock',
    type: 'expense',
    amount: 142.50,
    date: '2026-06-02',
    category: 'Dining & Groceries',
    notes: 'Organic supplies & meal prep',
    tags: 'groceries'
  },
  {
    id: 'tx-4',
    title: 'Cozy Cafe - Brunch & Coffee',
    type: 'expense',
    amount: 34.20,
    date: '2026-06-03',
    category: 'Dining & Groceries',
    notes: 'Coffee with friends',
    tags: 'social, impulse'
  },
  {
    id: 'tx-5',
    title: 'Premium Cloud Host Server',
    type: 'expense',
    amount: 49.00,
    date: '2026-06-04',
    category: 'Subscriptions & Sub-services',
    notes: 'Dev databases and projects hosting',
    tags: 'developer, work'
  },
  {
    id: 'tx-6',
    title: 'Electric Scooter Commute Ride',
    type: 'expense',
    amount: 12.80,
    date: '2026-06-05',
    category: 'Transport',
    notes: 'Scooter rental for traffic bypass',
    tags: 'travel'
  },
  {
    id: 'tx-7',
    title: 'Retro Sneakers Sale',
    type: 'expense',
    amount: 120.00,
    date: '2026-06-06',
    category: 'Shopping',
    notes: 'Sneakers impulse purchase',
    tags: 'shoes, impulse'
  },
  {
    id: 'tx-8',
    title: 'Gym Club Monthly Premium',
    type: 'expense',
    amount: 65.00,
    date: '2026-06-07',
    category: 'Health & Fitness',
    notes: 'Subscription fee',
    tags: 'fitness, health'
  },
  {
    id: 'tx-9',
    title: 'Indie Cinema Film night',
    type: 'expense',
    amount: 22.00,
    date: '2026-06-10',
    category: 'Entertainment & Leisure',
    notes: 'Tickets + popcorn combo',
    tags: 'cinema, leisure'
  },
  {
    id: 'tx-10',
    title: 'Internet Fiber Connection',
    type: 'expense',
    amount: 55.00,
    date: '2026-06-05',
    category: 'Housing & Utilities',
    notes: 'ISP broadband bill',
    tags: 'utility'
  }
];

export const INITIAL_BUDGET_LIMITS: BudgetLimit[] = [
  { category: 'Dining & Groceries', limit: 500, spent: 176.70 },
  { category: 'Housing & Utilities', limit: 800, spent: 55.00 },
  { category: 'Shopping', limit: 250, spent: 120.00 },
  { category: 'Transport', limit: 200, spent: 12.80 },
  { category: 'Subscriptions & Sub-services', limit: 120, spent: 49.00 },
  { category: 'Health & Fitness', limit: 100, spent: 65.00 },
  { category: 'Entertainment & Leisure', limit: 150, spent: 22.00 },
  { category: 'Others', limit: 150, spent: 0 }
];

export const INITIAL_SAVINGS_TARGET: SavingsTarget = {
  monthlyIncome: 3500,
  savingRate: 30, // 30% saving goal
  currentSavings: 4500,
  horizonYears: 3,
  growthRate: 6 // 6% compound interest return rate
};

export const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'assistant',
    content: `Hi there! I am your behavioral financial advisor. 🧠💳 

I don't just count your pennies: my focus is helping you **gain permanent psychological control** over your money flow. 

I've loaded a clean set of reference transactions on your cockpit, with a starter **Financial Health Score**. Click one of the quick audit chips below, or write any specific dilemma (e.g. *'Can I afford the $800 laptop?'* or *'How can I save $400 this month?'*) and let's craft a habit plan together!`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
];
