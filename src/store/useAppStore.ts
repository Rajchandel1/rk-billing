import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppStore, Profile, Bill, Quotation } from '../types';

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      profile: {
        name: '',
        phone: '',
        address: '',
        upiId: '',
        logo: undefined,
      },
      bills: [],
      quotations: [],

      setProfile: (updates: Partial<Profile>) =>
        set((state) => ({
          profile: { ...state.profile, ...updates },
        })),

      addBill: (bill: Bill) =>
        set((state) => ({
          bills: [bill, ...state.bills],
        })),

      updateBill: (id: string, updates: Partial<Bill>) =>
        set((state) => ({
          bills: state.bills.map((b) =>
            b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b
          ),
        })),

      deleteBill: (id: string) =>
        set((state) => ({
          bills: state.bills.filter((b) => b.id !== id),
        })),

      toggleBillStatus: (id: string) =>
        set((state) => ({
          bills: state.bills.map((b) =>
            b.id === id
              ? {
                  ...b,
                  status: b.status === 'paid' ? 'unpaid' : 'paid',
                  updatedAt: new Date().toISOString(),
                }
              : b
          ),
        })),

      addQuotation: (quotation: Quotation) =>
        set((state) => ({
          quotations: [quotation, ...state.quotations],
        })),

      updateQuotation: (id: string, updates: Partial<Quotation>) =>
        set((state) => ({
          quotations: state.quotations.map((q) =>
            q.id === id ? { ...q, ...updates } : q
          ),
        })),

      deleteQuotation: (id: string) =>
        set((state) => ({
          quotations: state.quotations.filter((q) => q.id !== id),
        })),

      getNextBillNumber: () => {
        const bills = get().bills;
        const maxNum = bills.reduce((max, b) => {
          const match = b.billNumber.match(/SB-(\d+)/);
          return match ? Math.max(max, parseInt(match[1], 10)) : max;
        }, 0);
        return `SB-${String(maxNum + 1).padStart(3, '0')}`;
      },

      getNextQuoteNumber: () => {
        const quotations = get().quotations;
        const maxNum = quotations.reduce((max, q) => {
          const match = q.quoteNumber.match(/SQ-(\d+)/);
          return match ? Math.max(max, parseInt(match[1], 10)) : max;
        }, 0);
        return `SQ-${String(maxNum + 1).padStart(3, '0')}`;
      },

      exportData: () => {
        const { profile, bills, quotations } = get();
        return JSON.stringify({ profile, bills, quotations }, null, 2);
      },

      importData: (json: string): boolean => {
        try {
          const data = JSON.parse(json);
          if (data.profile) set({ profile: data.profile });
          if (data.bills) set({ bills: data.bills });
          if (data.quotations) set({ quotations: data.quotations });
          return true;
        } catch {
          return false;
        }
      },

      clearAllData: () =>
        set({
          profile: { name: '', phone: '', address: '', upiId: '', logo: undefined },
          bills: [],
          quotations: [],
        }),
    }),
    {
      name: 'sparkbill-storage',
    }
  )
);
