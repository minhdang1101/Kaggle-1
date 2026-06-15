/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction } from '../types';
import { Search, Trash2, ArrowUpRight, ArrowDownLeft, SlidersHorizontal, Tag } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  currency: string;
}

export default function TransactionList({
  transactions,
  onDeleteTransaction,
  currency
}: TransactionListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Gather unique categories from current transactions to populate category filter dropdown
  const uniqueCategories = Array.from(new Set(transactions.map((t) => t.category)));

  // Filter transactions
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch =
      tx.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.notes && tx.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tx.tags && tx.tags.toLowerCase().includes(searchTerm.toLowerCase())) ||
      tx.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === 'all' || tx.type === filterType;

    const matchesCategory =
      filterCategory === 'all' || tx.category === filterCategory;

    return matchesSearch && matchesType && matchesCategory;
  });

  return (
    <div id="ledger-box" className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col h-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-800">Financial Ledger</h3>
          <p className="text-xs text-slate-500">Searchable history of your flows</p>
        </div>

        <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 self-start">
          {(['all', 'income', 'expense'] as const).map((type) => (
            <button
              key={type}
              type="button"
              id={`filter-type-${type}`}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                filterType === type
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            id="tx-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search items, notes or tags..."
            className="w-full text-xs pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
          />
        </div>

        <div className="relative">
          <SlidersHorizontal className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <select
            id="tx-category-filter-select"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full text-xs pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans appearance-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            {uniqueCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sizable list container */}
      <div className="flex-1 overflow-y-auto max-h-[380px] pr-1 space-y-2.5">
        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            No transaction records match the filters. Try cleaning searches or add items above!
          </div>
        ) : (
          filteredTransactions.map((tx) => {
            const isIncome = tx.type === 'income';
            return (
              <div
                key={tx.id}
                id={`tx-item-${tx.id}`}
                className="group flex items-center justify-between p-3.5 rounded-xl border border-slate-50 bg-slate-50 hover:bg-white hover:border-slate-200/80 hover:shadow-xs transition-all duration-200"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 ${
                      isIncome ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowDownLeft className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs sm:text-sm text-slate-800 truncate block">
                        {tx.title}
                      </span>
                      <span className="text-[10px] bg-slate-200/60 text-slate-600 px-1.5 py-0.5 rounded-sm font-medium shrink-0">
                        {tx.category}
                      </span>
                    </div>
                    {tx.notes && (
                      <p className="text-[11px] text-slate-500 italic truncate mt-0.5">
                        {tx.notes}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="text-[10px] text-slate-400 font-mono font-medium">{tx.date}</span>
                      {tx.tags &&
                        tx.tags.split(',').map((tag) => (
                          <span
                            key={tag}
                            className="text-[9px] bg-indigo-50 text-indigo-600 px-1.5 py-0.2 rounded-sm font-medium border border-indigo-100 flex items-center gap-0.5"
                          >
                            <Tag className="w-2 h-2 shrink-0" />
                            {tag.trim()}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono font-bold text-xs sm:text-sm ${
                      isIncome ? 'text-emerald-600' : 'text-slate-800'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {currency}
                    {tx.amount.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(tx.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-xs text-slate-500 uppercase font-bold tracking-wider font-mono">
        <span>Filtered Total</span>
        <span className="font-bold text-slate-800">
          {currency}
          {filteredTransactions
            .reduce((sum, tx) => sum + (tx.type === 'income' ? tx.amount : -tx.amount), 0)
            .toFixed(2)}
        </span>
      </div>
    </div>
  );
}
