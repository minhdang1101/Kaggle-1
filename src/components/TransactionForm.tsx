/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BUDGET_CATEGORIES, Transaction } from '../types';
import { PlusCircle, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

interface TransactionFormProps {
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  currency: string;
}

export default function TransactionForm({ onAddTransaction, currency }: TransactionFormProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [category, setCategory] = useState<string>(BUDGET_CATEGORIES[0]);
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');

  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please provide a short description or name.');
      return;
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please provide a valid transaction amount greater than zero.');
      return;
    }

    if (!date) {
      setError('Please set a valid calendar date.');
      return;
    }

    onAddTransaction({
      title: title.trim(),
      type,
      amount: numericAmount,
      date,
      category,
      notes: notes.trim() || undefined,
      tags: tags.trim() || undefined
    });

    // Reset input fields
    setTitle('');
    setAmount('');
    setNotes('');
    setTags('');
  };

  return (
    <div id="quick-add-form-container" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
        <h3 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-indigo-600" />
          Quick-Log Transaction
        </h3>
        <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
          <button
            type="button"
            id="toggle-expense-btn"
            onClick={() => {
              setType('expense');
              setCategory(BUDGET_CATEGORIES[0]);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              type === 'expense'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            Expense
          </button>
          <button
            type="button"
            id="toggle-income-btn"
            onClick={() => {
              setType('income');
              setCategory('Others');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              type === 'income'
                ? 'bg-white text-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowUpCircle className="w-3.5 h-3.5" />
            Income
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl text-xs font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Short Description</label>
            <input
              type="text"
              id="tx-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Spotify renewal, Salary, Groceries"
              className="w-full text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Amount ({currency})</label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-sm text-slate-400 font-mono font-medium">{currency}</span>
              <input
                type="number"
                id="tx-amount-input"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100.00"
                className="w-full text-sm pl-8 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono font-medium"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Category</label>
            <select
              id="tx-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
            >
              {type === 'expense' ? (
                BUDGET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))
              ) : (
                <>
                  <option value="Salary">Salary</option>
                  <option value="Freelance">Freelance / Gig</option>
                  <option value="Investment">Investment Return</option>
                  <option value="Others">Others Contribution</option>
                </>
              )}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Date</label>
            <input
              type="date"
              id="tx-date-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Internal Note <span className="text-slate-400 font-normal">(Optional)</span></label>
            <input
              type="text"
              id="tx-notes-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Monthly premium plan split with Roommate"
              className="w-full text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600">Tags <span className="text-slate-400 font-normal">(Comma-separated)</span></label>
            <input
              type="text"
              id="tx-tags-input"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. impulse, tech, recurring, coffee"
              className="w-full text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
            />
          </div>
        </div>

        <button
          type="submit"
          id="submit-tx-btn"
          className="w-full mt-2 font-display bg-indigo-600 text-white font-semibold py-2.5 rounded-xl border border-indigo-700 hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
        >
          Add to Ledger
        </button>
      </form>
    </div>
  );
}
