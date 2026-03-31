import React from 'react';
import { Pencil, MessageSquare, Eye, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { formatCurrency, formatDate } from '../utils/formatters';
import { sendViaWhatsApp } from '../utils/whatsapp';
import { pdf } from '@react-pdf/renderer';
import BillPDFDocument from '../pdf/BillPDF';
import { generateQRDataURL } from '../pdf/generateQR';
import type { Bill } from '../types';

interface BillCardProps {
  bill: Bill;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function BillCard({ bill, onToggleStatus, onDelete }: BillCardProps) {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);

  const handleViewPDF = async () => {
    const qrDataUrl = profile.upiId
      ? await generateQRDataURL(profile.upiId, profile.name, bill.subtotal)
      : '';
    const blob = await pdf(
      <BillPDFDocument bill={bill} profile={profile} qrDataUrl={qrDataUrl} />
    ).toBlob();
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const handleSendWhatsApp = async () => {
    const qrDataUrl = profile.upiId
      ? await generateQRDataURL(profile.upiId, profile.name, bill.subtotal)
      : '';
    const blob = await pdf(
      <BillPDFDocument bill={bill} profile={profile} qrDataUrl={qrDataUrl} />
    ).toBlob();
    const fileName = `Bill_${bill.billNumber}_${bill.customer.name}.pdf`;
    await sendViaWhatsApp(blob, bill.customer.phone, bill.customer.name, profile.name || 'SparkBill', fileName);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onToggleStatus(bill.id);
  };

  const isPaid = bill.status === 'paid';

  return (
    <div className="card group">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-slate-800">{bill.billNumber}</span>
            <button
              onClick={handleToggle}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 active:scale-95 select-none ${
                isPaid
                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                  : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
              }`}
              title="Tap to toggle paid/unpaid"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              {isPaid ? 'Paid' : 'Unpaid'}
            </button>
          </div>
          <p className="text-base font-semibold text-slate-900 mt-0.5 truncate">{bill.customer.name}</p>
          <p className="text-xs text-slate-500 mt-0.5">{formatDate(bill.date)}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-lg font-bold text-slate-900">{formatCurrency(bill.subtotal)}</p>
        </div>
      </div>

      {bill.customer.address && (
        <p className="text-xs text-slate-400 mb-2 truncate">{bill.customer.address}</p>
      )}

      <div className="flex items-center gap-1.5 border-t border-stone-100 pt-3 mt-1">
        <button
          onClick={() => navigate(`/bill/edit/${bill.id}`)}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all duration-200 min-h-[36px]"
          title="Edit"
        >
          <Pencil size={14} />
          <span className="hidden sm:inline">Edit</span>
        </button>
        <button
          onClick={handleViewPDF}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 min-h-[36px]"
          title="View PDF"
        >
          <Eye size={14} />
          <span className="hidden sm:inline">PDF</span>
        </button>
        <button
          onClick={handleSendWhatsApp}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all duration-200 min-h-[36px]"
          title="Send on WhatsApp"
        >
          <MessageSquare size={14} />
          <span className="hidden sm:inline">WhatsApp</span>
        </button>
        <button
          onClick={() => onDelete(bill.id)}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all duration-200 ml-auto min-h-[36px]"
          title="Delete"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
