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

export interface AppData {
  profile: Profile;
  bills: Bill[];
  quotations: Quotation[];
}

export interface AppStore extends AppData {
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  initializeApp: () => Promise<void>;
  setProfile: (profile: Partial<Profile>) => Promise<void>;
  addBill: (bill: Bill) => Promise<void>;
  updateBill: (id: string, updates: Partial<Bill>) => Promise<void>;
  deleteBill: (id: string) => Promise<void>;
  toggleBillStatus: (id: string) => Promise<void>;
  addQuotation: (quotation: Quotation) => Promise<void>;
  updateQuotation: (id: string, updates: Partial<Quotation>) => Promise<void>;
  deleteQuotation: (id: string) => Promise<void>;
  getNextBillNumber: () => string;
  getNextQuoteNumber: () => string;
  exportData: () => string;
  importData: (json: string) => Promise<boolean>;
  clearAllData: () => Promise<void>;
}
