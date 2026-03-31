import { supabase } from './supabase';
import type {
  AppData,
  Bill,
  BillItem,
  Profile,
  Quotation,
  QuotationItem,
} from '../types';

const DEFAULT_PROFILE: Profile = {
  name: '',
  phone: '',
  address: '',
  upiId: '',
  logo: undefined,
};

type DbProfileRow = {
  id: string;
  name: string;
  phone: string;
  address: string;
  upi_id: string;
  logo: string | null;
};

type DbBillRow = {
  id: string;
  bill_number: string;
  date: string;
  customer_name: string;
  customer_address: string;
  customer_phone: string;
  subtotal: number;
  status: 'paid' | 'unpaid';
  created_at: string;
  updated_at: string;
};

type DbBillItemRow = {
  id: string;
  bill_id: string;
  description: string;
  quantity: number;
  price: number;
  total: number;
  position: number;
};

type DbQuotationRow = {
  id: string;
  quote_number: string;
  date: string;
  customer_name: string;
  customer_address: string;
  customer_phone: string;
  subtotal: number;
  created_at: string;
};

type DbQuotationItemRow = {
  id: string;
  quotation_id: string;
  sr_no: number;
  description_gujarati: string;
  quantity: number;
  price: number;
  total: number;
  position: number;
};

function mapProfileFromRow(row: DbProfileRow | null): Profile {
  if (!row) {
    return DEFAULT_PROFILE;
  }

  return {
    name: row.name ?? '',
    phone: row.phone ?? '',
    address: row.address ?? '',
    upiId: row.upi_id ?? '',
    logo: row.logo ?? undefined,
  };
}

function mapProfileToRow(profile: Profile): DbProfileRow {
  return {
    id: 'default',
    name: profile.name,
    phone: profile.phone,
    address: profile.address,
    upi_id: profile.upiId,
    logo: profile.logo ?? null,
  };
}

function mapBillItems(items: DbBillItemRow[], billId: string): BillItem[] {
  return items
    .filter((item) => item.bill_id === billId)
    .sort((a, b) => a.position - b.position)
    .map((item) => ({
      id: item.id,
      description: item.description,
      quantity: item.quantity,
      price: item.price,
      total: item.total,
    }));
}

function mapQuotationItems(
  items: DbQuotationItemRow[],
  quotationId: string
): QuotationItem[] {
  return items
    .filter((item) => item.quotation_id === quotationId)
    .sort((a, b) => a.position - b.position)
    .map((item) => ({
      id: item.id,
      srNo: item.sr_no,
      descriptionGujarati: item.description_gujarati,
      quantity: item.quantity,
      price: item.price,
      total: item.total,
    }));
}

function mapBillRow(row: DbBillRow, items: DbBillItemRow[]): Bill {
  return {
    id: row.id,
    billNumber: row.bill_number,
    date: row.date,
    customer: {
      id: row.id,
      name: row.customer_name,
      address: row.customer_address ?? '',
      phone: row.customer_phone ?? '',
    },
    items: mapBillItems(items, row.id),
    subtotal: row.subtotal,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapQuotationRow(
  row: DbQuotationRow,
  items: DbQuotationItemRow[]
): Quotation {
  return {
    id: row.id,
    quoteNumber: row.quote_number,
    date: row.date,
    customer: {
      id: row.id,
      name: row.customer_name,
      address: row.customer_address ?? '',
      phone: row.customer_phone ?? '',
    },
    items: mapQuotationItems(items, row.id),
    subtotal: row.subtotal,
    createdAt: row.created_at,
  };
}

function toBillRow(bill: Bill): DbBillRow {
  return {
    id: bill.id,
    bill_number: bill.billNumber,
    date: bill.date,
    customer_name: bill.customer.name,
    customer_address: bill.customer.address,
    customer_phone: bill.customer.phone,
    subtotal: bill.subtotal,
    status: bill.status,
    created_at: bill.createdAt,
    updated_at: bill.updatedAt,
  };
}

function toBillItemRows(bill: Bill): DbBillItemRow[] {
  return bill.items.map((item, index) => ({
    id: item.id,
    bill_id: bill.id,
    description: item.description,
    quantity: item.quantity,
    price: item.price,
    total: item.total,
    position: index,
  }));
}

function toQuotationRow(quotation: Quotation): DbQuotationRow {
  return {
    id: quotation.id,
    quote_number: quotation.quoteNumber,
    date: quotation.date,
    customer_name: quotation.customer.name,
    customer_address: quotation.customer.address,
    customer_phone: quotation.customer.phone,
    subtotal: quotation.subtotal,
    created_at: quotation.createdAt,
  };
}

function toQuotationItemRows(quotation: Quotation): DbQuotationItemRow[] {
  return quotation.items.map((item, index) => ({
    id: item.id,
    quotation_id: quotation.id,
    sr_no: item.srNo,
    description_gujarati: item.descriptionGujarati,
    quantity: item.quantity,
    price: item.price,
    total: item.total,
    position: index,
  }));
}

async function requireNoError<T>(
  promise: PromiseLike<{ data: T; error: { message: string } | null }>
): Promise<T> {
  const { data, error } = await promise;
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function fetchAppData(): Promise<AppData> {
  const [profileRow, billRows, billItemRows, quotationRows, quotationItemRows] =
    await Promise.all([
      requireNoError(
        supabase
          .from('app_settings')
          .select('*')
          .eq('id', 'default')
          .maybeSingle()
      ),
      requireNoError(supabase.from('bills').select('*').order('date', { ascending: false })),
      requireNoError(
        supabase.from('bill_items').select('*').order('position', { ascending: true })
      ),
      requireNoError(
        supabase.from('quotations').select('*').order('date', { ascending: false })
      ),
      requireNoError(
        supabase
          .from('quotation_items')
          .select('*')
          .order('position', { ascending: true })
      ),
    ]);

  const bills = (billRows as DbBillRow[]).map((row) =>
    mapBillRow(row, billItemRows as DbBillItemRow[])
  );
  const quotations = (quotationRows as DbQuotationRow[]).map((row) =>
    mapQuotationRow(row, quotationItemRows as DbQuotationItemRow[])
  );

  return {
    profile: mapProfileFromRow(profileRow as DbProfileRow | null),
    bills,
    quotations,
  };
}

export async function saveProfile(profile: Profile): Promise<Profile> {
  await requireNoError(
    supabase.from('app_settings').upsert(mapProfileToRow(profile), {
      onConflict: 'id',
    })
  );
  return profile;
}

export async function createBillInDb(bill: Bill): Promise<void> {
  await requireNoError(supabase.from('bills').insert(toBillRow(bill)));
  if (bill.items.length > 0) {
    await requireNoError(supabase.from('bill_items').insert(toBillItemRows(bill)));
  }
}

export async function updateBillInDb(bill: Bill): Promise<void> {
  await requireNoError(
    supabase.from('bills').update(toBillRow(bill)).eq('id', bill.id)
  );
  await requireNoError(supabase.from('bill_items').delete().eq('bill_id', bill.id));
  if (bill.items.length > 0) {
    await requireNoError(supabase.from('bill_items').insert(toBillItemRows(bill)));
  }
}

export async function deleteBillInDb(id: string): Promise<void> {
  await requireNoError(supabase.from('bill_items').delete().eq('bill_id', id));
  await requireNoError(supabase.from('bills').delete().eq('id', id));
}

export async function createQuotationInDb(quotation: Quotation): Promise<void> {
  await requireNoError(supabase.from('quotations').insert(toQuotationRow(quotation)));
  if (quotation.items.length > 0) {
    await requireNoError(
      supabase.from('quotation_items').insert(toQuotationItemRows(quotation))
    );
  }
}

export async function updateQuotationInDb(quotation: Quotation): Promise<void> {
  await requireNoError(
    supabase.from('quotations').update(toQuotationRow(quotation)).eq('id', quotation.id)
  );
  await requireNoError(
    supabase.from('quotation_items').delete().eq('quotation_id', quotation.id)
  );
  if (quotation.items.length > 0) {
    await requireNoError(
      supabase.from('quotation_items').insert(toQuotationItemRows(quotation))
    );
  }
}

export async function deleteQuotationInDb(id: string): Promise<void> {
  await requireNoError(
    supabase.from('quotation_items').delete().eq('quotation_id', id)
  );
  await requireNoError(supabase.from('quotations').delete().eq('id', id));
}

export async function replaceAllAppData(data: AppData): Promise<void> {
  await requireNoError(supabase.from('bill_items').delete().neq('id', ''));
  await requireNoError(supabase.from('quotation_items').delete().neq('id', ''));
  await requireNoError(supabase.from('bills').delete().neq('id', ''));
  await requireNoError(supabase.from('quotations').delete().neq('id', ''));
  await saveProfile(data.profile);

  if (data.bills.length > 0) {
    await requireNoError(supabase.from('bills').insert(data.bills.map(toBillRow)));
    const billItems = data.bills.flatMap((bill) => toBillItemRows(bill));
    if (billItems.length > 0) {
      await requireNoError(supabase.from('bill_items').insert(billItems));
    }
  }

  if (data.quotations.length > 0) {
    await requireNoError(
      supabase.from('quotations').insert(data.quotations.map(toQuotationRow))
    );
    const quotationItems = data.quotations.flatMap((quotation) =>
      toQuotationItemRows(quotation)
    );
    if (quotationItems.length > 0) {
      await requireNoError(supabase.from('quotation_items').insert(quotationItems));
    }
  }
}

export async function clearAllAppData(): Promise<void> {
  await replaceAllAppData({
    profile: DEFAULT_PROFILE,
    bills: [],
    quotations: [],
  });
}
