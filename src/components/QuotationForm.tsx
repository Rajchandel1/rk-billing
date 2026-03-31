import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft, Save, FileText, MessageSquare, Download } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { Quotation, QuotationItem, Customer } from '../types';
import { formatCurrency, getTodayISO } from '../utils/formatters';
import { sendViaWhatsApp } from '../utils/whatsapp';
import QuotationPDFDocument from '../pdf/QuotationPDF';
import { pdf } from '@react-pdf/renderer';
import { createUpiPaymentLink } from '../utils/upi';
import { createDefaultQuotationItems } from '../utils/quotationTemplate';

interface QuotationFormProps {
  initialData?: Quotation;
}

function createEmptyCustomer(): Customer {
  return {
    id: '',
    name: '',
    address: '',
    phone: '',
  };
}

function createCustomItem(srNo: number): QuotationItem {
  return {
    id: crypto.randomUUID(),
    srNo,
    descriptionGujarati: '',
    quantity: 0,
    price: 0,
    total: 0,
  };
}

export default function QuotationForm({ initialData }: QuotationFormProps) {
  const navigate = useNavigate();
  const {
    addQuotation,
    updateQuotation,
    getNextQuoteNumber,
    profile,
  } = useAppStore();

  const isEditMode = !!initialData;

  const [customer, setCustomer] = useState<Customer>(() =>
    initialData
      ? { ...initialData.customer }
      : createEmptyCustomer()
  );

  const [items, setItems] = useState<QuotationItem[]>(() =>
    initialData
      ? initialData.items.map((item) => ({ ...item }))
      : createDefaultQuotationItems()
  );

  const [errors, setErrors] = useState<{
    customerName?: string;
    items?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  // --- Customer handlers ---

  const handleCustomerChange = (field: keyof Customer, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    if (field === 'name' && value.trim()) {
      setErrors((prev) => ({ ...prev, customerName: undefined }));
    }
  };

  // --- Item handlers ---

  const handleItemDescriptionChange = (
    index: number,
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const updated = { ...item, descriptionGujarati: value };
        updated.total = updated.quantity * updated.price;
        return updated;
      })
    );
    setErrors((prev) => ({ ...prev, items: undefined }));
  };

  const handleItemChange = (
    index: number,
    field: 'quantity' | 'price',
    value: number
  ) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const updated = { ...item, [field]: value };
        updated.total = updated.quantity * updated.price;
        return updated;
      })
    );
    setErrors((prev) => ({ ...prev, items: undefined }));
  };

  const addItem = () => {
    const maxSrNo = items.reduce((max, item) => Math.max(max, item.srNo), 0);
    setItems((prev) => [...prev, createCustomItem(maxSrNo + 1)]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  // --- Validation ---

  const validate = (): boolean => {
    const newErrors: { customerName?: string; items?: string } = {};

    if (!customer.name.trim()) {
      newErrors.customerName = 'Customer name is required';
    }

    const hasValidItem = items.some(
      (item) => item.quantity > 0 && item.price > 0
    );
    if (!hasValidItem) {
      newErrors.items =
        'At least one item with quantity and price is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- Build Quotation object ---

  const buildQuotation = (existingQuotation?: Quotation): Quotation => {
    const now = new Date().toISOString();
    const finalItems = items.map((item) => ({
      ...item,
      total: item.quantity * item.price,
    }));

    return {
      id: existingQuotation ? existingQuotation.id : crypto.randomUUID(),
      quoteNumber: existingQuotation
        ? existingQuotation.quoteNumber
        : getNextQuoteNumber(),
      date: existingQuotation ? existingQuotation.date : getTodayISO(),
      customer: {
        ...customer,
        id: existingQuotation?.customer.id || '',
      },
      items: finalItems,
      subtotal: finalItems.reduce((sum, item) => sum + item.total, 0),
      createdAt: existingQuotation?.createdAt || now,
    };
  };

  // --- Generate PDF blob ---

  const generatePDFBlob = async (
    quotation: Quotation
  ): Promise<Blob> => {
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
    return blob;
  };

  const downloadPDF = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // --- Action handlers ---

  const handleSave = () => {
    if (!validate()) return;

    const quotation = buildQuotation(initialData);
    setIsSubmitting(true);
    if (initialData) {
      void updateQuotation(initialData.id, {
        customer: quotation.customer,
        items: quotation.items,
        subtotal: quotation.subtotal,
        date: quotation.date,
      }).finally(() => setIsSubmitting(false));
    } else {
      void addQuotation(quotation).finally(() => setIsSubmitting(false));
    }
    navigate('/quotation');
  };

  const handleGeneratePDF = async () => {
    if (!validate()) return;
    setIsSubmitting(true);

    const quotation = buildQuotation(initialData);
    try {
      if (initialData) {
        void updateQuotation(initialData.id, {
          customer: quotation.customer,
          items: quotation.items,
          subtotal: quotation.subtotal,
          date: quotation.date,
        });
      } else {
        void addQuotation(quotation);
      }

      const blob = await generatePDFBlob(quotation);
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setIsSubmitting(false);
    }

    navigate('/quotation');
  };

  const handleDownloadPDF = async () => {
    if (!validate()) return;
    setIsSubmitting(true);

    const quotation = buildQuotation(initialData);
    try {
      if (initialData) {
        void updateQuotation(initialData.id, {
          customer: quotation.customer,
          items: quotation.items,
          subtotal: quotation.subtotal,
          date: quotation.date,
        });
      } else {
        void addQuotation(quotation);
      }

      const blob = await generatePDFBlob(quotation);
      const fileName = `Quotation_${quotation.quoteNumber}_${quotation.customer.name || 'customer'}.pdf`;
      downloadPDF(blob, fileName);
    } catch (err) {
      console.error('PDF download failed:', err);
    } finally {
      setIsSubmitting(false);
    }

    navigate('/quotation');
  };

  const handleSendWhatsApp = async () => {
    if (!validate()) return;
    setIsSubmitting(true);

    const quotation = buildQuotation(initialData);
    try {
      if (initialData) {
        void updateQuotation(initialData.id, {
          customer: quotation.customer,
          items: quotation.items,
          subtotal: quotation.subtotal,
          date: quotation.date,
        });
      } else {
        void addQuotation(quotation);
      }

      const blob = await generatePDFBlob(quotation);
      const fileName = `Quotation_${quotation.quoteNumber}_${quotation.customer.name}.pdf`;
      await sendViaWhatsApp(
        blob,
        quotation.customer.phone,
        quotation.customer.name,
        profile.name || 'SparkBill',
        fileName
      );
    } catch (err) {
      console.error('WhatsApp send failed:', err);
    } finally {
      setIsSubmitting(false);
    }

    navigate('/quotation');
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/quotation')}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all duration-200"
          aria-label="Go back"
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-xl font-bold text-slate-900">
          {isEditMode ? 'Edit Quotation' : 'New Quotation'}
        </h1>
      </div>

      {/* Customer Section */}
      <div className="card space-y-3">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
          Customer Details
        </h2>

        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            className={`input-field ${
              errors.customerName
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                : ''
            }`}
            placeholder="Customer name"
            value={customer.name}
            onChange={(e) => handleCustomerChange('name', e.target.value)}
          />
          {errors.customerName && (
            <p className="text-xs text-rose-500 mt-1">
              {errors.customerName}
            </p>
          )}
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Address
          </label>
          <textarea
            className="input-field resize-none"
            rows={2}
            placeholder="Customer address"
            value={customer.address}
            onChange={(e) => handleCustomerChange('address', e.target.value)}
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            className="input-field"
            placeholder="Phone number"
            value={customer.phone}
            onChange={(e) => handleCustomerChange('phone', e.target.value)}
          />
        </div>
      </div>

      {/* Items Section */}
      <div className="card space-y-3">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
          Items
        </h2>

        {errors.items && (
          <p className="text-xs text-rose-500">{errors.items}</p>
        )}

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-0">
            <thead>
              <tr className="border-b border-stone-200 text-left">
                <th className="text-xs font-semibold text-slate-500 uppercase tracking-wide pb-2 pr-3 w-16 text-center">
                  ક્રમાંક
                </th>
                <th className="text-xs font-semibold text-slate-500 uppercase tracking-wide pb-2 pr-3 min-w-0">
                  વર્ક ડિસ્ક્રિપ્શન
                </th>
                <th className="text-xs font-semibold text-slate-500 uppercase tracking-wide pb-2 pr-3 w-24 text-center">
                  ક્વાન્ટિટી
                </th>
                <th className="text-xs font-semibold text-slate-500 uppercase tracking-wide pb-2 pr-3 w-28 text-center">
                  ભાવ
                </th>
                <th className="text-xs font-semibold text-slate-500 uppercase tracking-wide pb-2 pr-3 w-28 text-right">
                  કુલ
                </th>
                <th className="text-xs font-semibold text-slate-500 uppercase tracking-wide pb-2 w-12 text-center">
                  {/* Delete column */}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {items.map((item, index) => (
                <tr key={item.id}>
                  {/* SR No - displayed, not editable */}
                  <td className="py-2 pr-3 text-center">
                    <span className="text-sm font-medium text-slate-600">
                      {item.srNo}
                    </span>
                  </td>
                  {/* Description - always editable as text input */}
                  <td className="py-2 pr-3 min-w-0">
                    <input
                      type="text"
                      className="input-field min-w-0 text-sm"
                      placeholder="વર્ક ડિસ્ક્રિપ્શન"
                      value={item.descriptionGujarati}
                      onChange={(e) =>
                        handleItemDescriptionChange(index, e.target.value)
                      }
                    />
                  </td>
                  {/* Quantity */}
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      className="input-field text-center"
                      min={1}
                      value={item.quantity || ''}
                      onChange={(e) =>
                        handleItemChange(
                          index,
                          'quantity',
                          Math.max(0, parseInt(e.target.value, 10) || 0)
                        )
                      }
                    />
                  </td>
                  {/* Price */}
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      className="input-field text-center"
                      min={0}
                      value={item.price || ''}
                      onChange={(e) =>
                        handleItemChange(
                          index,
                          'price',
                          Math.max(0, parseFloat(e.target.value) || 0)
                        )
                      }
                    />
                  </td>
                  {/* Total - auto-calculated */}
                  <td className="py-2 pr-3 text-right">
                    <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                      {formatCurrency(item.quantity * item.price)}
                    </span>
                  </td>
                  {/* Delete */}
                  <td className="py-2 text-center">
                    <button
                      onClick={() => removeItem(index)}
                      disabled={items.length <= 1}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
                      title="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="border border-stone-200 rounded-xl p-3 space-y-2 bg-stone-50/50"
            >
              {/* SR No + Delete */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  {item.srNo}.
                </span>
                <button
                  onClick={() => removeItem(index)}
                  disabled={items.length <= 1}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
                  title="Remove item"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Description */}
              <input
                type="text"
                className="input-field min-w-0 text-sm"
                placeholder="વર્ક ડિસ્ક્રિપ્શન"
                value={item.descriptionGujarati}
                onChange={(e) =>
                  handleItemDescriptionChange(index, e.target.value)
                }
              />

              {/* Quantity & Price */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    ક્વાન્ટિટી
                  </label>
                  <input
                    type="number"
                    className="input-field text-center"
                    min={1}
                    value={item.quantity || ''}
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        'quantity',
                        Math.max(0, parseInt(e.target.value, 10) || 0)
                      )
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    ભાવ
                  </label>
                  <input
                    type="number"
                    className="input-field text-center"
                    min={0}
                    value={item.price || ''}
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        'price',
                        Math.max(0, parseFloat(e.target.value) || 0)
                      )
                    }
                  />
                </div>
              </div>

              {/* Total */}
              <div className="text-right">
                <span className="text-sm font-bold text-slate-800">
                  કુલ: {formatCurrency(item.quantity * item.price)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Add Item Button */}
        <button
          onClick={addItem}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-xl border border-dashed border-primary-300 transition-all duration-200"
        >
          <Plus size={18} />
          Add Item
        </button>

        {/* Grand Total */}
        <div className="flex items-center justify-between bg-stone-100 rounded-xl px-4 py-3">
          <span className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
            Grand Total
          </span>
          <span className="text-xl font-bold text-slate-900">
            {formatCurrency(subtotal)}
          </span>
        </div>
      </div>

      {/* Sticky Action Bar */}
      <div className="sticky bottom-16 md:bottom-0 z-40 bg-white border-t border-stone-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] py-3 px-4 -mx-4 -mb-4 rounded-b-none">
        <div className="max-w-5xl mx-auto space-y-2">
          {/* Primary row */}
          <button onClick={() => void handleSave()} className="btn-primary w-full" disabled={isSubmitting}>
            <Save size={18} />
            {isSubmitting ? 'Saving...' : 'Save Quotation'}
          </button>
          {/* Secondary row */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => void handleGeneratePDF()}
              className="btn-secondary text-sm !py-2.5"
              disabled={isSubmitting}
            >
              <FileText size={16} />
              View PDF
            </button>
            <button
              onClick={() => void handleDownloadPDF()}
              className="btn-secondary text-sm !py-2.5"
              disabled={isSubmitting}
            >
              <Download size={16} />
              Download PDF
            </button>
            <button
              onClick={() => void handleSendWhatsApp()}
              className="btn-secondary text-sm !py-2.5 !bg-emerald-50 hover:!bg-emerald-100 active:!bg-emerald-200 !text-emerald-700"
              disabled={isSubmitting}
            >
              <MessageSquare size={16} />
              Send on WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
