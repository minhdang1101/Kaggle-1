/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  id: string;
  title: string;
  value: string;
  subtext?: string;
  icon: LucideIcon;
  variant: 'info' | 'success' | 'danger' | 'warning';
}

export default function MetricCard({
  id,
  title,
  value,
  subtext,
  icon: Icon,
  variant
}: MetricCardProps) {
  const getColors = () => {
    switch (variant) {
      case 'success':
        return {
          bg: 'bg-emerald-50 border-emerald-100',
          iconBg: 'bg-emerald-500 text-white',
          text: 'text-emerald-700',
          indicator: 'text-emerald-600'
        };
      case 'danger':
        return {
          bg: 'bg-rose-50 border-rose-100',
          iconBg: 'bg-rose-500 text-white',
          text: 'text-rose-700',
          indicator: 'text-rose-600'
        };
      case 'warning':
        return {
          bg: 'bg-amber-50 border-amber-100',
          iconBg: 'bg-amber-500 text-white',
          text: 'text-amber-700',
          indicator: 'text-amber-600'
        };
      case 'info':
      default:
        return {
          bg: 'bg-blue-50 border-blue-100',
          iconBg: 'bg-blue-600 text-white',
          text: 'text-blue-700',
          indicator: 'text-blue-600'
        };
    }
  };

  const colors = getColors();

  return (
    <div
      id={id}
      className={`p-5 rounded-2xl border ${colors.bg} shadow-xs flex items-center justify-between transition-all hover:translate-y-[-2px] hover:shadow-md duration-300`}
    >
      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        <div className="text-2xl font-bold font-mono tracking-tight text-slate-900">{value}</div>
        {subtext && (
          <p className="text-xs text-slate-600">{subtext}</p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${colors.iconBg} shadow-xs`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}
