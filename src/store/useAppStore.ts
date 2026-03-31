import { create } from 'zustand';
import type { AppData, AppStore, Bill, Profile, Quotation } from '../types';
import {
  clearAllAppData,
  createBillInDb,
  createQuotationInDb,
  deleteBillInDb,
  deleteQuotationInDb,
  fetchAppData,
  replaceAllAppData,
  saveProfile,
  updateBillInDb,
  updateQuotationInDb,
} from '../utils/database';

const emptyProfile: Profile = {
  name: '',
  phone: '',
  address: '',
  upiId: '',
  logo: undefined,
};

const emptyData: AppData = {
  profile: emptyProfile,
  bills: [],
  quotations: [],
};

export const useAppStore = create<AppStore>()((set, get) => ({
  ...emptyData,
  isLoading: false,
  isInitialized: false,
  error: null,

  initializeApp: async () => {
    if (get().isLoading) return;
    set({ isLoading: true, error: null });
    try {
      const data = await fetchAppData();
      set({
        ...data,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        isInitialized: true,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to load app data from Supabase.',
      });
    }
  },

  setProfile: async (updates: Partial<Profile>) => {
    const profile = { ...get().profile, ...updates };
    const previous = get().profile;
    set({ profile, error: null });
    try {
      await saveProfile(profile);
    } catch (error) {
      set({
        profile: previous,
        error:
          error instanceof Error ? error.message : 'Failed to save profile.',
      });
      throw error;
    }
  },

  addBill: async (bill: Bill) => {
    const previous = get().bills;
    set((state) => ({
      bills: [bill, ...state.bills],
      error: null,
    }));
    try {
      await createBillInDb(bill);
    } catch (error) {
      set({
        bills: previous,
        error:
          error instanceof Error ? error.message : 'Failed to save bill.',
      });
      throw error;
    }
  },

  updateBill: async (id: string, updates: Partial<Bill>) => {
    const existing = get().bills.find((bill) => bill.id === id);
    if (!existing) return;
    const nextBill: Bill = {
      ...existing,
      ...updates,
      customer: { ...existing.customer, ...(updates.customer ?? {}) },
      items: updates.items ?? existing.items,
      updatedAt: new Date().toISOString(),
    };
    const previous = get().bills;
    set((state) => ({
      bills: state.bills.map((bill) => (bill.id === id ? nextBill : bill)),
      error: null,
    }));
    try {
      await updateBillInDb(nextBill);
    } catch (error) {
      set({
        bills: previous,
        error:
          error instanceof Error ? error.message : 'Failed to update bill.',
      });
      throw error;
    }
  },

  deleteBill: async (id: string) => {
    const previous = get().bills;
    set((state) => ({
      bills: state.bills.filter((bill) => bill.id !== id),
      error: null,
    }));
    try {
      await deleteBillInDb(id);
    } catch (error) {
      set({
        bills: previous,
        error:
          error instanceof Error ? error.message : 'Failed to delete bill.',
      });
      throw error;
    }
  },

  toggleBillStatus: async (id: string) => {
    const existing = get().bills.find((bill) => bill.id === id);
    if (!existing) return;
    const nextBill: Bill = {
      ...existing,
      status: existing.status === 'paid' ? 'unpaid' : 'paid',
      updatedAt: new Date().toISOString(),
    };
    const previous = get().bills;
    set((state) => ({
      bills: state.bills.map((bill) => (bill.id === id ? nextBill : bill)),
      error: null,
    }));
    try {
      await updateBillInDb(nextBill);
    } catch (error) {
      set({
        bills: previous,
        error:
          error instanceof Error ? error.message : 'Failed to update bill status.',
      });
      throw error;
    }
  },

  addQuotation: async (quotation: Quotation) => {
    const previous = get().quotations;
    set((state) => ({
      quotations: [quotation, ...state.quotations],
      error: null,
    }));
    try {
      await createQuotationInDb(quotation);
    } catch (error) {
      set({
        quotations: previous,
        error:
          error instanceof Error ? error.message : 'Failed to save quotation.',
      });
      throw error;
    }
  },

  updateQuotation: async (id: string, updates: Partial<Quotation>) => {
    const existing = get().quotations.find((quotation) => quotation.id === id);
    if (!existing) return;
    const nextQuotation: Quotation = {
      ...existing,
      ...updates,
      customer: { ...existing.customer, ...(updates.customer ?? {}) },
      items: updates.items ?? existing.items,
    };
    const previous = get().quotations;
    set((state) => ({
      quotations: state.quotations.map((quotation) =>
        quotation.id === id ? nextQuotation : quotation
      ),
      error: null,
    }));
    try {
      await updateQuotationInDb(nextQuotation);
    } catch (error) {
      set({
        quotations: previous,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to update quotation.',
      });
      throw error;
    }
  },

  deleteQuotation: async (id: string) => {
    const previous = get().quotations;
    set((state) => ({
      quotations: state.quotations.filter((quotation) => quotation.id !== id),
      error: null,
    }));
    try {
      await deleteQuotationInDb(id);
    } catch (error) {
      set({
        quotations: previous,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to delete quotation.',
      });
      throw error;
    }
  },

  getNextBillNumber: () => {
    const maxNum = get().bills.reduce((max, bill) => {
      const match = bill.billNumber.match(/SB-(\d+)/);
      return match ? Math.max(max, parseInt(match[1], 10)) : max;
    }, 0);
    return `SB-${String(maxNum + 1).padStart(3, '0')}`;
  },

  getNextQuoteNumber: () => {
    const maxNum = get().quotations.reduce((max, quotation) => {
      const match = quotation.quoteNumber.match(/SQ-(\d+)/);
      return match ? Math.max(max, parseInt(match[1], 10)) : max;
    }, 0);
    return `SQ-${String(maxNum + 1).padStart(3, '0')}`;
  },

  exportData: () => {
    const { profile, bills, quotations } = get();
    return JSON.stringify({ profile, bills, quotations }, null, 2);
  },

  importData: async (json: string) => {
    const previous = {
      profile: get().profile,
      bills: get().bills,
      quotations: get().quotations,
    };
    try {
      const parsed = JSON.parse(json) as Partial<AppData>;
      const nextData: AppData = {
        profile: { ...emptyProfile, ...(parsed.profile ?? {}) },
        bills: parsed.bills ?? [],
        quotations: parsed.quotations ?? [],
      };
      set({ ...nextData, error: null });
      await replaceAllAppData(nextData);
      return true;
    } catch (error) {
      set({
        ...previous,
        error:
          error instanceof Error ? error.message : 'Failed to import data.',
      });
      return false;
    }
  },

  clearAllData: async () => {
    const previous = {
      profile: get().profile,
      bills: get().bills,
      quotations: get().quotations,
    };
    set({
      ...emptyData,
      error: null,
    });
    try {
      await clearAllAppData();
    } catch (error) {
      set({
        ...previous,
        error:
          error instanceof Error ? error.message : 'Failed to clear data.',
      });
      throw error;
    }
  },
}));
