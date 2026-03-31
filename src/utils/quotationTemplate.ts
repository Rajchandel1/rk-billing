import type { QuotationItem } from '../types';

export const quotationTemplate: Omit<QuotationItem, 'id'>[] = [
  { srNo: 1, descriptionGujarati: 'પ્રાઇમરી અથવા સેકન્ડરી લાઇટ પોઇન્ટ (અપ ટુ 5 મીટર)', quantity: 1, price: 0, total: 0 },
  { srNo: 2, descriptionGujarati: 'ફેન પોઇન્ટ (અપ ટુ 5 મીટર)', quantity: 1, price: 0, total: 0 },
  { srNo: 3, descriptionGujarati: 'ટૂ વે પોઇન્ટ', quantity: 1, price: 0, total: 0 },
  { srNo: 4, descriptionGujarati: 'બેલ પોઇન્ટ', quantity: 1, price: 0, total: 0 },
  { srNo: 5, descriptionGujarati: '10 એ પાવર પોઇન્ટ', quantity: 1, price: 0, total: 0 },
  { srNo: 6, descriptionGujarati: '20 એ પાવર પોઇન્ટ', quantity: 1, price: 0, total: 0 },
  { srNo: 7, descriptionGujarati: 'ટેલિફોન પોઇન્ટ', quantity: 1, price: 0, total: 0 },
  { srNo: 8, descriptionGujarati: 'ટીવી પોઇન્ટ', quantity: 1, price: 0, total: 0 },
  { srNo: 9, descriptionGujarati: 'સ્પીકર પોઇન્ટ', quantity: 1, price: 0, total: 0 },
  { srNo: 10, descriptionGujarati: '1.5 સ્ક્વેર એમએમ સર્કિટ વાયર લેયિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 11, descriptionGujarati: '2.5 સ્ક્વેર એમએમ સર્કિટ વાયર લેયિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 12, descriptionGujarati: '4.0 સ્ક્વેર એમએમ સર્કિટ વાયર લેયિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 13, descriptionGujarati: '6.0 સ્ક્વેર એમએમ વાયર લેયિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 14, descriptionGujarati: 'ટેલે ઓર ડેટા ઓર સ્પીકર વાયર લેયિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 15, descriptionGujarati: 'ફાસ્ટનર ફિટિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 16, descriptionGujarati: 'સીલિંગ લાઇટ ફિટિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 17, descriptionGujarati: 'સીલિંગ ફેન ફિટિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 18, descriptionGujarati: 'ઇન્ડાયરેક્ટ લાઇટ ફિટિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 19, descriptionGujarati: 'ડોર બેલ ફિટિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 20, descriptionGujarati: 'ડેકોરેટિવ લાઇટ ફિટિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 21, descriptionGujarati: 'સિંગલ ફેઝ ડિસ્ટ્રિબ્યુશન બોર્ડ ફિટિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 22, descriptionGujarati: 'થ્રી ફેઝ ડિસ્ટ્રિબ્યુશન બોર્ડ ફિટિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 23, descriptionGujarati: 'ટાઈમર ફિટિંગ', quantity: 1, price: 0, total: 0 },
  { srNo: 24, descriptionGujarati: 'ફોર પોલ મેઇન સ્વિચ ફિટિંગ (નીયર મીટર)', quantity: 1, price: 0, total: 0 },
];

export function createDefaultQuotationItems(): QuotationItem[] {
  return quotationTemplate.map((item) => ({
    ...item,
    id: crypto.randomUUID(),
  }));
}
