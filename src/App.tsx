import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import BillNew from './pages/BillNew';
import BillEdit from './pages/BillEdit';
import QuotationList from './pages/QuotationList';
import QuotationNew from './pages/QuotationNew';
import QuotationEdit from './pages/QuotationEdit';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import { useAppStore } from './store/useAppStore';

export default function App() {
  const initializeApp = useAppStore((s) => s.initializeApp);
  const isLoading = useAppStore((s) => s.isLoading);
  const isInitialized = useAppStore((s) => s.isInitialized);
  const error = useAppStore((s) => s.error);

  useEffect(() => {
    void initializeApp();
  }, [initializeApp]);

  if (!isInitialized && isLoading) {
    return (
      <Layout>
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="animate-pulse space-y-6">
            <div className="space-y-2">
              <div className="h-8 w-40 rounded-xl bg-stone-200" />
              <div className="h-4 w-56 rounded-lg bg-stone-100" />
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-24 rounded-2xl border border-stone-200 bg-white" />
              ))}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="h-4 w-24 rounded bg-stone-200" />
                      <div className="h-5 w-40 rounded bg-stone-200" />
                    </div>
                    <div className="h-6 w-20 rounded bg-stone-200" />
                  </div>
                  <div className="h-4 w-32 rounded bg-stone-100" />
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {[0, 1, 2, 3].map((button) => (
                      <div key={button} className="h-10 rounded-xl bg-stone-100" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error && !isLoading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="max-w-md text-center bg-white border border-rose-200 rounded-2xl p-6 shadow-sm">
            <p className="text-lg font-semibold text-slate-900">Database connection failed</p>
            <p className="text-sm text-slate-500 mt-2">{error}</p>
            <p className="text-xs text-slate-400 mt-3">
              Apply the SQL in <code>supabase/schema.sql</code> if the tables are not created yet.
            </p>
            <button
              onClick={() => void initializeApp()}
              className="btn-primary w-full mt-4"
            >
              Retry
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/bill/new" element={<BillNew />} />
        <Route path="/bill/edit/:id" element={<BillEdit />} />
        <Route path="/quotation" element={<QuotationList />} />
        <Route path="/quotation/new" element={<QuotationNew />} />
        <Route path="/quotation/edit/:id" element={<QuotationEdit />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  );
}
