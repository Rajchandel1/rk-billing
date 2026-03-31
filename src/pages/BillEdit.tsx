import { useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import BillForm from '../components/BillForm';

export default function BillEdit() {
  const { id } = useParams<{ id: string }>();
  const bills = useAppStore((s) => s.bills);
  const bill = bills.find((b) => b.id === id);

  if (!bill) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <p className="text-lg font-semibold text-slate-700 mb-2">Bill not found</p>
        <p className="text-sm text-slate-400">The bill you're looking for doesn't exist.</p>
      </div>
    );
  }

  return <BillForm initialData={bill} />;
}
