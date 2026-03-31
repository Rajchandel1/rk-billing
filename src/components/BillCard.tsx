import React from 'react';
import { Pencil, MessageSquare, Eye, Trash2, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { formatCurrency, formatDate } from '../utils/formatters';
import { sendViaWhatsApp } from '../utils/whatsapp';
import { pdf } from '@react-pdf/renderer';
import BillPDFDocument from '../pdf/BillPDF';
import { generateQRDataURL } from '../pdf/generateQR';
import type { Bill } from '../types';
import { createUpiPaymentLink } from '../utils/upi';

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
    const upiPaymentLink = profile.upiId
      ? createUpiPaymentLink(profile.upiId, profile.name, bill.subtotal)
      : '';
    const blob = await pdf(
      <BillPDFDocument
        bill={bill}
        profile={profile}
        qrDataUrl={qrDataUrl}
        upiPaymentLink={upiPaymentLink}
      />
    ).toBlob();
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const handleDownloadPDF = async () => {
    const qrDataUrl = profile.upiId
      ? await generateQRDataURL(profile.upiId, profile.name, bill.subtotal)
      : '';
    const upiPaymentLink = profile.upiId
      ? createUpiPaymentLink(profile.upiId, profile.name, bill.subtotal)
      : '';
    const blob = await pdf(
      <BillPDFDocument
        bill={bill}
        profile={profile}
        qrDataUrl={qrDataUrl}
        upiPaymentLink={upiPaymentLink}
      />
    ).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bill_${bill.billNumber}_${bill.customer.name || 'customer'}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSendWhatsApp = async () => {
    const qrDataUrl = profile.upiId
      ? await generateQRDataURL(profile.upiId, profile.name, bill.subtotal)
      : '';
    const upiPaymentLink = profile.upiId
      ? createUpiPaymentLink(profile.upiId, profile.name, bill.subtotal)
      : '';
    const blob = await pdf(
      <BillPDFDocument
        bill={bill}
        profile={profile}
        qrDataUrl={qrDataUrl}
        upiPaymentLink={upiPaymentLink}
      />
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
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1 space-y-2">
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
          <div className="min-w-0">
            <p className="text-base font-semibold text-slate-900 truncate">{bill.customer.name}</p>
            <p className="text-xs text-slate-500 mt-0.5">{formatDate(bill.date)}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <p className="text-lg font-bold text-slate-900">{formatCurrency(bill.subtotal)}</p>
          <button
            onClick={() => onDelete(bill.id)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all duration-200"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {bill.customer.address && (
        <p className="text-xs text-slate-400 mb-3 line-clamp-2">{bill.customer.address}</p>
      )}

      <div className="grid grid-cols-2 gap-2 border-t border-stone-100 pt-3 mt-1">
        <button
          onClick={() => navigate(`/bill/edit/${bill.id}`)}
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
