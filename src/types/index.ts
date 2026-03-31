export interface Profile {
  name: string;
  phone: string;
  address: string;
  upiId: string;
  logo?: string;
}

export interface Customer {
  id: string;
  name: string;
  address: string;
  phone: string;
}

export interface BillItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  date: string;
  customer: Customer;
  items: BillItem[];
  subtotal: number;
  status: 'paid' | 'unpaid';
  createdAt: string;
  updatedAt: string;
}

export interface QuotationItem {
  id: string;
  srNo: number;
  descriptionGujarati: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  date: string;
  customer: Customer;
  items: QuotationItem[];
  subtotal: number;
  createdAt: string;
}

export interface AppStore {
  profile: Profile;
  bills: Bill[];
  quotations: Quotation[];
  setProfile: (profile: Partial<Profile>) => void;
  addBill: (bill: Bill) => void;
  updateBill: (id: string, updates: Partial<Bill>) => void;
  deleteBill: (id: string) => void;
  toggleBillStatus: (id: string) => void;
  addQuotation: (quotation: Quotation) => void;
  updateQuotation: (id: string, updates: Partial<Quotation>) => void;
  deleteQuotation: (id: string) => void;
  getNextBillNumber: () => string;
  getNextQuoteNumber: () => string;
  exportData: () => string;
  importData: (json: string) => boolean;
  clearAllData: () => void;
}
