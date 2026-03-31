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
    <div className={`card flex items-center gap-3 ${colors.bg} border-transparent`}>
      <div className={`w-11 h-11 rounded-xl ${colors.iconBg} flex items-center justify-center flex-shrink-0 shadow-sm`}>
        <Icon size={20} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 truncate">{title}</p>
        <p className={`text-lg font-bold ${colors.text} truncate`}>{value}</p>
      </div>
    </div>
  );
}
