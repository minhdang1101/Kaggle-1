/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BudgetLimit } from '../types';
import { Target, AlertTriangle, CheckCircle, Pencil, Save, X } from 'lucide-react';

interface BudgetSectionProps {
  budgets: Record<string, BudgetLimit>;
  onUpdateLimit: (category: string, limit: number) => void;
  currency: string;
}

export default function BudgetSection({ budgets, onUpdateLimit, currency }: BudgetSectionProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [tempLimit, setTempLimit] = useState('');

  const handleStartEdit = (category: string, currentLimit: number) => {
    setEditingCategory(category);
    setTempLimit(currentLimit.toString());
  };

  const handleSave = (category: string) => {
    const val = parseFloat(tempLimit);
    if (!isNaN(val) && val >= 0) {
      onUpdateLimit(category, val);
      setEditingCategory(null);
    }
  };

  return (
    <div id="budgets-card" className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-600" />
            Category Budgets
          </h3>
          <p className="text-xs text-slate-500">Track and adjust monthly spending boundaries</p>
        </div>
      </div>

      <div className="space-y-4">
        {Object.values(budgets).map((b) => {
          const ratio = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
          const isOver = b.spent > b.limit;
          const isWarning = ratio >= 80 && ratio <= 100;
          const isEditing = editingCategory === b.category;

          return (
            <div
              key={b.category}
              id={`budget-item-${b.category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              className="p-3.5 rounded-xl border border-slate-50 hover:bg-slate-50/60 transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div>
                  <h4 className="font-semibold text-xs sm:text-sm text-slate-800">{b.category}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5 text-xs text-slate-500 font-mono">
                    <span className="font-bold text-slate-700">Spent: {currency}{b.spent.toFixed(2)}</span>
                    <span>/</span>
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <span className="text-[10px]">{currency}</span>
                        <input
                          type="number"
                          id={`input-limit-${b.category}`}
                          value={tempLimit}
                          onChange={(e) => setTempLimit(e.target.value)}
                          className="w-18 px-1 py-0.2 text-xs font-mono font-bold bg-white border border-slate-300 rounded-sm focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                          min="0"
                          step="10"
                        />
                        <button
                          type="button"
                          onClick={() => handleSave(b.category)}
                          className="p-0.5 text-emerald-600 hover:bg-emerald-50 rounded"
                          title="Save limit"
                        >
                          <Save className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          className="p-0.5 text-slate-400 hover:bg-slate-100 rounded"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 group">
                        <span className="font-semibold">Limit: {currency}{b.limit.toFixed(2)}</span>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(b.category, b.limit)}
                          className="p-0.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                          title="Change limit"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-xs font-bold font-mono ${isOver ? 'text-rose-600' : isWarning ? 'text-amber-600' : 'text-slate-600'}`}>
                    {ratio.toFixed(0)}%
                  </span>
                  <div className="flex items-center justify-end gap-1 mt-0.5 shrink-0">
                    {isOver ? (
                      <span className="text-[9px] bg-rose-100 text-rose-700 px-1.5 py-0.2 rounded-sm font-semibold flex items-center gap-0.5">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        Overlimit
                      </span>
                    ) : isWarning ? (
                      <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.2 rounded-sm font-semibold flex items-center gap-0.5">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        Caution
                      </span>
                    ) : (
                      <span className="text-[9px] bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded-sm font-semibold flex items-center gap-0.5">
                        <CheckCircle className="w-2.5 h-2.5" />
                        Healthy
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress track */}
              <div className="w-full h-2 bg-slate-150 rounded-full overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOver ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-indigo-500'
                  }`}
                  style={{ width: `${Math.min(ratio, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
