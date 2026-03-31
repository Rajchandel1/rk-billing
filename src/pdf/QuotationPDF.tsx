import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
  Link,
} from '@react-pdf/renderer';
import type { Quotation, Profile } from '../types';
import './registerFonts'; // Register fonts before rendering

// ── Helpers ──────────────────────────────────────────────────────────
function formatAmount(amount: number): string {
  return (
    '₹' +
    amount.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// ── Props ────────────────────────────────────────────────────────────
interface QuotationPDFProps {
  quotation: Quotation;
  profile: Profile;
  upiPaymentLink: string;
}

// ── Styles ───────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 11,
    color: '#1E293B',
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  logo: {
    width: 60,
    height: 60,
    marginRight: 14,
  },
  headerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  businessName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  businessAddress: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 1,
  },
  businessPhone: {
    fontSize: 12,
    color: '#64748B',
  },
  separator: {
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginVertical: 10,
  },
  quotationTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    color: '#1E293B',
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  metaLabel: {
    fontSize: 10,
    color: '#64748B',
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
  },
  quotationForSection: {
    marginBottom: 8,
  },
  quotationForLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F59E0B',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  customerName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 1,
  },
  customerDetail: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 8,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  tableHeaderText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E293B',
    textTransform: 'uppercase',
  },
  tableHeaderGujarati: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: 'NotoSans',
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 6,
    paddingVertical: 7,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F0',
  },
  tableRowAlt: {
    backgroundColor: '#F8FAFC',
  },
  tableCell: {
    fontSize: 11,
    color: '#1E293B',
  },
  tableCellRight: {
    fontSize: 11,
    color: '#1E293B',
    textAlign: 'right',
  },
  tableCellGujarati: {
    fontSize: 11,
    color: '#1E293B',
    fontFamily: 'NotoSans',
  },
  colSr: { flex: 0.5 },
  colDesc: { flex: 3.5 },
  colQty: { flex: 0.8, textAlign: 'right' },
  colPrice: { flex: 1.2, textAlign: 'right' },
  colTotal: { flex: 1.2, textAlign: 'right' },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 6,
  },
  grandTotalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    marginRight: 12,
  },
  grandTotalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  payLink: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
    textAlign: 'center',
    marginTop: 12,
  },
  disclaimer: {
    fontSize: 9,
    color: '#94A3B8',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 8,
  },
  footerSignature: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
    textAlign: 'center',
    marginTop: 16,
  },
});

// ── Component ────────────────────────────────────────────────────────
export default function QuotationPDFDocument({
  quotation,
  profile,
  upiPaymentLink,
}: QuotationPDFProps) {
  const visibleItems = quotation.items.filter(
    (item) => item.quantity > 0 && item.price > 0,
  );

  return (
    <Document>
      <Page size="A4" orientation="portrait" style={styles.page}>
        {/* ── Header ─────────────────────────────────────────── */}
        <View style={styles.header}>
          {profile.logo ? (
            <Image source={{ uri: profile.logo }} style={styles.logo} />
          ) : null}
          <View style={styles.headerInfo}>
            <Text style={styles.businessName}>{profile.name}</Text>
            <Text style={styles.businessAddress}>{profile.address}</Text>
            <Text style={styles.businessPhone}>
              <Link src={`tel:${profile.phone}`}>{profile.phone}</Link>
            </Text>
          </View>
        </View>

        <View style={styles.separator} />

        <Text style={styles.quotationTitle}>QUOTATION</Text>

        <View style={styles.metaRow}>
          <View>
            <Text style={styles.metaLabel}>Quote No</Text>
            <Text style={styles.metaValue}>{quotation.quoteNumber}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.metaLabel}>Date</Text>
            <Text style={styles.metaValue}>{formatDate(quotation.date)}</Text>
          </View>
        </View>

        <View style={styles.quotationForSection}>
          <Text style={styles.quotationForLabel}>Quotation For:</Text>
          <Text style={styles.customerName}>{quotation.customer.name}</Text>
          <Text style={styles.customerDetail}>
            {quotation.customer.address}
          </Text>
          <Text style={styles.customerDetail}>
            <Link src={`tel:${quotation.customer.phone}`}>
              {quotation.customer.phone}
            </Link>
          </Text>
        </View>

        <View style={styles.separator} />

        {/* ── Items Table ────────────────────────────────────── */}
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, styles.colSr]}>#</Text>
          <Text style={[styles.tableHeaderGujarati, styles.colDesc]}>
            {'\u0AB5\u0AB0\u0ACD\u0A95 \u0AA1\u0ABF\u0AB8\u0ACD\u0A95\u0ACD\u0AB0\u0ABF\u0AAA\u0ACD\u0AB6\u0AA8'}
          </Text>
          <Text style={[styles.tableHeaderGujarati, styles.colQty]}>
            {'\u0A95\u0ACD\u0AB5\u0ABE\u0AA8\u0ACD\u0A9F\u0ABF\u0A9F\u0AC0'}
          </Text>
          <Text style={[styles.tableHeaderGujarati, styles.colPrice]}>
            {'\u0AAD\u0ABE\u0AB5'}
          </Text>
          <Text style={[styles.tableHeaderGujarati, styles.colTotal]}>
            {'\u0A95\u0AC1\u0AB2'}
          </Text>
        </View>

        {visibleItems.map((item, index) => (
          <View
            key={item.id}
            style={[
              styles.tableRow,
              index % 2 !== 0 ? styles.tableRowAlt : {},
            ]}
          >
            <Text style={[styles.tableCell, styles.colSr]}>{index + 1}</Text>
            <Text style={[styles.tableCellGujarati, styles.colDesc]}>
              {item.descriptionGujarati}
            </Text>
            <Text style={[styles.tableCellRight, styles.colQty]}>
              {item.quantity}
            </Text>
            <Text style={[styles.tableCellRight, styles.colPrice]}>
              {formatAmount(item.price)}
            </Text>
            <Text style={[styles.tableCellRight, styles.colTotal]}>
              {formatAmount(item.total)}
            </Text>
          </View>
        ))}

        <View style={styles.separator} />

        {/* ── Grand Total ────────────────────────────────────── */}
        <View style={styles.grandTotalRow}>
          <Text style={styles.grandTotalLabel}>Grand Total:</Text>
          <Text style={styles.grandTotalValue}>
            {formatAmount(quotation.subtotal)}
          </Text>
        </View>

        {/* {upiPaymentLink ? (
          <Link src={upiPaymentLink} style={styles.payLink}>
            Pay this amount via UPI
          </Link>
        ) : null} */}

        <Text style={styles.disclaimer}>
          Note: This is a quotation. Prices may vary based on final work scope.
        </Text>

        <Text style={styles.footerSignature}>— {profile.name}</Text>
      </Page>
    </Document>
  );
}
