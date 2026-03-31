import React from 'react';
import { FileText, Plus, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  icon?: 'bill' | 'quotation' | 'zap';
}

const iconMap = {
  bill: FileText,
  quotation: FileText,
  zap: Zap,
};

export default function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  icon = 'zap',
}: EmptyStateProps) {
  const navigate = useNavigate();
  const Icon = iconMap[icon];

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-stone-100 flex items-center justify-center mb-4">
        <Icon size={28} className="text-stone-400" />
      </div>
      <h3 className="text-lg font-semibold text-slate-700 mb-1">{title}</h3>
      <p className="text-sm text-slate-400 mb-6 max-w-xs">{description}</p>
      {actionLabel && actionTo && (
        <button onClick={() => navigate(actionTo)} className="btn-primary gap-2">
          <Plus size={18} />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
