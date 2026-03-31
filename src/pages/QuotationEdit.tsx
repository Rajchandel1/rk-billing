import { useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import QuotationForm from '../components/QuotationForm';

export default function QuotationEdit() {
  const { id } = useParams<{ id: string }>();
  const quotations = useAppStore((s) => s.quotations);
  const quotation = quotations.find((q) => q.id === id);

  if (!quotation) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <p className="text-lg font-semibold text-slate-700 mb-2">Quotation not found</p>
        <p className="text-sm text-slate-400">The quotation you're looking for doesn't exist.</p>
      </div>
    );
  }

  return <QuotationForm initialData={quotation} />;
}
