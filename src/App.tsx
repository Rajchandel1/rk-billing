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

export default function App() {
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
