import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: 'amber' | 'emerald' | 'rose' | 'blue' | 'purple';
}

const colorMap = {
  amber: {
    bg: 'bg-amber-50',
    iconBg: 'bg-primary-500',
    text: 'text-primary-600',
  },
  emerald: {
    bg: 'bg-emerald-50',
    iconBg: 'bg-emerald-500',
    text: 'text-emerald-600',
  },
  rose: {
    bg: 'bg-rose-50',
    iconBg: 'bg-rose-500',
    text: 'text-rose-600',
  },
  blue: {
    bg: 'bg-blue-50',
    iconBg: 'bg-blue-500',
    text: 'text-blue-600',
  },
  purple: {
    bg: 'bg-purple-50',
    iconBg: 'bg-purple-500',
    text: 'text-purple-600',
  },
};

export default function StatCard({ title, value, icon: Icon, color = 'amber' }: StatCardProps) {
  const colors = colorMap[color];
  return (
    <div className={`card h-full min-w-0 p-3 sm:p-4 ${colors.bg} border-transparent`}>
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500 leading-4 pr-1">
            {title}
          </p>
          <p
            className={`mt-3 text-[15px] sm:text-lg font-bold ${colors.text} leading-none whitespace-nowrap tracking-tight`}
            title={String(value)}
          >
            {value}
          </p>
        </div>
        <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${colors.iconBg} flex items-center justify-center flex-shrink-0 shadow-sm`}>
          <Icon size={18} className="text-white sm:w-5 sm:h-5" />
        </div>
      </div>
    </div>
  );
}
