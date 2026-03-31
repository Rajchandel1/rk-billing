import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import QuotationCard from '../components/QuotationCard';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function QuotationList() {
  const navigate = useNavigate();
  const quotations = useAppStore((s) => s.quotations);
  const deleteQuotation = useAppStore((s) => s.deleteQuotation);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (deleteId) {
      await deleteQuotation(deleteId);
      setDeleteId(null);
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quotations</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {quotations.length} quotation{quotations.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <button
          onClick={() => navigate('/quotation/new')}
          className="btn-primary gap-2"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">New Quotation</span>
        </button>
      </div>

      {/* Quotations List */}
      {quotations.length === 0 ? (
        <EmptyState
          title="No quotations yet"
          description="Create your first quotation with the pre-loaded template."
          actionLabel="Create Quotation"
          actionTo="/quotation/new"
          icon="quotation"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {quotations.map((q) => (
            <QuotationCard
              key={q.id}
              quotation={q}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Quotation"
        message="Are you sure you want to delete this quotation? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
