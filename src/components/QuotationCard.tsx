import React from 'react';
import { Pencil, MessageSquare, Eye, Trash2, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { formatCurrency, formatDate } from '../utils/formatters';
import { sendViaWhatsApp } from '../utils/whatsapp';
import { pdf } from '@react-pdf/renderer';
import QuotationPDFDocument from '../pdf/QuotationPDF';
import type { Quotation } from '../types';
import { createUpiPaymentLink } from '../utils/upi';

interface QuotationCardProps {
  quotation: Quotation;
  onDelete: (id: string) => void;
}

export default function QuotationCard({ quotation, onDelete }: QuotationCardProps) {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);

  const handleViewPDF = async () => {
    const upiPaymentLink = profile.upiId
      ? createUpiPaymentLink(profile.upiId, profile.name, quotation.subtotal)
      : '';
    const blob = await pdf(
      <QuotationPDFDocument
        quotation={quotation}
        profile={profile}
        upiPaymentLink={upiPaymentLink}
      />
    ).toBlob();
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const handleDownloadPDF = async () => {
    const upiPaymentLink = profile.upiId
      ? createUpiPaymentLink(profile.upiId, profile.name, quotation.subtotal)
      : '';
    const blob = await pdf(
      <QuotationPDFDocument
        quotation={quotation}
        profile={profile}
        upiPaymentLink={upiPaymentLink}
      />
    ).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Quotation_${quotation.quoteNumber}_${quotation.customer.name || 'customer'}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSendWhatsApp = async () => {
    const upiPaymentLink = profile.upiId
      ? createUpiPaymentLink(profile.upiId, profile.name, quotation.subtotal)
      : '';
    const blob = await pdf(
      <QuotationPDFDocument
        quotation={quotation}
        profile={profile}
        upiPaymentLink={upiPaymentLink}
      />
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
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1 space-y-2">
          <span className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1 text-sm font-bold text-blue-700">{quotation.quoteNumber}</span>
          <div className="min-w-0">
            <p className="text-base font-semibold text-slate-900 truncate">
              {quotation.customer.name}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{formatDate(quotation.date)}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <p className="text-lg font-bold text-slate-900">
            {formatCurrency(quotation.subtotal)}
          </p>
          <button
            onClick={() => onDelete(quotation.id)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all duration-200"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {quotation.customer.address && (
        <p className="text-xs text-slate-400 mb-3 line-clamp-2">{quotation.customer.address}</p>
      )}

      <div className="grid grid-cols-2 gap-2 border-t border-stone-100 pt-3 mt-1">
        <button
          onClick={() => navigate(`/quotation/edit/${quotation.id}`)}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200 min-h-[40px] w-full bg-stone-50"
          title="Edit"
        >
          <Pencil size={14} />
          <span>Edit</span>
        </button>
        <button
          onClick={handleViewPDF}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200 min-h-[40px] w-full bg-stone-50"
          title="View PDF"
        >
          <Eye size={14} />
          <span>View PDF</span>
        </button>
        <button
          onClick={handleDownloadPDF}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all duration-200 min-h-[40px] w-full bg-stone-50"
          title="Download PDF"
        >
          <Download size={14} />
          <span>Download</span>
        </button>
        <button
          onClick={handleSendWhatsApp}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all duration-200 min-h-[40px] w-full bg-stone-50"
          title="Send on WhatsApp"
        >
          <MessageSquare size={14} />
          <span>WhatsApp</span>
        </button>
      </div>
    </div>
  );
}
