import React from 'react';
import { Pencil, MessageSquare, Eye, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { formatCurrency, formatDate } from '../utils/formatters';
import { sendViaWhatsApp } from '../utils/whatsapp';
import { pdf } from '@react-pdf/renderer';
import QuotationPDFDocument from '../pdf/QuotationPDF';
import type { Quotation } from '../types';

interface QuotationCardProps {
  quotation: Quotation;
  onDelete: (id: string) => void;
}

export default function QuotationCard({ quotation, onDelete }: QuotationCardProps) {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);

  const handleViewPDF = async () => {
    const blob = await pdf(
      <QuotationPDFDocument quotation={quotation} profile={profile} />
    ).toBlob();
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const handleSendWhatsApp = async () => {
    const blob = await pdf(
      <QuotationPDFDocument quotation={quotation} profile={profile} />
    ).toBlob();
    const fileName = `Quotation_${quotation.quoteNumber}_${quotation.customer.name}.pdf`;
    await sendViaWhatsApp(
      blob,
      quotation.customer.phone,
      quotation.customer.name,
      profile.name || 'SparkBill',
      fileName
    );
  };

  return (
    <div className="card group">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0 flex-1">
          <span className="text-sm font-bold text-slate-800">{quotation.quoteNumber}</span>
          <p className="text-base font-semibold text-slate-900 mt-0.5 truncate">
            {quotation.customer.name}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">{formatDate(quotation.date)}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-lg font-bold text-slate-900">
            {formatCurrency(quotation.subtotal)}
          </p>
        </div>
      </div>

      {quotation.customer.address && (
        <p className="text-xs text-slate-400 mb-2 truncate">{quotation.customer.address}</p>
      )}

      <div className="flex items-center gap-1.5 border-t border-stone-100 pt-3 mt-1">
        <button
          onClick={() => navigate(`/quotation/edit/${quotation.id}`)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all duration-200"
          title="Edit"
        >
          <Pencil size={14} />
          <span className="hidden sm:inline">Edit</span>
        </button>
        <button
          onClick={handleViewPDF}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
          title="View PDF"
        >
          <Eye size={14} />
          <span className="hidden sm:inline">PDF</span>
        </button>
        <button
          onClick={handleSendWhatsApp}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all duration-200"
          title="Send on WhatsApp"
        >
          <MessageSquare size={14} />
          <span className="hidden sm:inline">WhatsApp</span>
        </button>
        <button
          onClick={() => onDelete(quotation.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all duration-200 ml-auto"
          title="Delete"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
