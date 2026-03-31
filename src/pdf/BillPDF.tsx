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
import type { Bill, Profile } from '../types';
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
interface BillPDFProps {
  bill: Bill;
  profile: Profile;
  qrDataUrl: string;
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
  invoiceTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    color: '#1E293B',
    marginBottom: 10,
  },
  billMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  billMetaLabel: {
    fontSize: 10,
    color: '#64748B',
  },
  billMetaValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
  },
  billToSection: {
    marginBottom: 8,
  },
  billToLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F59E0B',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  billToName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 1,
  },
  billToDetail: {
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
  colSr: { flex: 0.5 },
  colDesc: { flex: 3 },
  colQty: { flex: 0.7, textAlign: 'right' },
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
  qrSection: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignSelf: 'center',
  },
  qrImage: {
    width: 120,
    height: 120,
    marginBottom: 8,
  },
  qrLabel: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 2,
  },
  qrUpi: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  payLink: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
  footerThankYou: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 28,
    marginBottom: 4,
  },
  footerSignature: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
    textAlign: 'center',
  },
});

// ── Component ────────────────────────────────────────────────────────
export default function BillPDFDocument({
  bill,
  profile,
  qrDataUrl,
  upiPaymentLink,
}: BillPDFProps) {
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

        {/* ── Separator ──────────────────────────────────────── */}
        <View style={styles.separator} />

        {/* ── Title ──────────────────────────────────────────── */}
        <Text style={styles.invoiceTitle}>INVOICE</Text>

        {/* ── Bill meta ──────────────────────────────────────── */}
        <View style={styles.billMetaRow}>
          <View>
            <Text style={styles.billMetaLabel}>Bill No</Text>
            <Text style={styles.billMetaValue}>{bill.billNumber}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.billMetaLabel}>Date</Text>
            <Text style={styles.billMetaValue}>{formatDate(bill.date)}</Text>
          </View>
        </View>

        {/* ── Bill To ────────────────────────────────────────── */}
        <View style={styles.billToSection}>
          <Text style={styles.billToLabel}>Bill To:</Text>
          <Text style={styles.billToName}>{bill.customer.name}</Text>
          <Text style={styles.billToDetail}>{bill.customer.address}</Text>
          <Text style={styles.billToDetail}>
            <Link src={`tel:${bill.customer.phone}`}>{bill.customer.phone}</Link>
          </Text>
        </View>

        {/* ── Separator ──────────────────────────────────────── */}
        <View style={styles.separator} />

        {/* ── Items Table ────────────────────────────────────── */}
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, styles.colSr]}>#</Text>
          <Text style={[styles.tableHeaderText, styles.colDesc]}>Description</Text>
          <Text style={[styles.tableHeaderText, styles.colQty]}>Qty</Text>
          <Text style={[styles.tableHeaderText, styles.colPrice]}>Price</Text>
          <Text style={[styles.tableHeaderText, styles.colTotal]}>Total</Text>
        </View>

        {bill.items.map((item, index) => (
          <View
            key={item.id}
            style={[
              styles.tableRow,
              index % 2 !== 0 ? styles.tableRowAlt : {},
            ]}
          >
            <Text style={[styles.tableCell, styles.colSr]}>{index + 1}</Text>
            <Text style={[styles.tableCell, styles.colDesc]}>
              {item.description}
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

        {/* ── Separator ──────────────────────────────────────── */}
        <View style={styles.separator} />

        {/* ── Grand Total ────────────────────────────────────── */}
        <View style={styles.grandTotalRow}>
          <Text style={styles.grandTotalLabel}>Grand Total:</Text>
          <Text style={styles.grandTotalValue}>
            {formatAmount(bill.subtotal)}
          </Text>
        </View>

        {/* ── QR Code Section ────────────────────────────────── */}
        {qrDataUrl ? (
          <View style={styles.qrSection}>
            <Image source={{ uri: qrDataUrl }} style={styles.qrImage} />
            <Text style={styles.qrLabel}>Scan to Pay via UPI</Text>
            <Text style={styles.qrUpi}>{profile.upiId}</Text>
            {upiPaymentLink ? (
              <Link src={upiPaymentLink} style={styles.payLink}>
                Tap here to pay now
              </Link>
            ) : null}
          </View>
        ) : null}

        {/* ── Footer ─────────────────────────────────────────── */}
        <Text style={styles.footerThankYou}>
          Thank you for your business!
        </Text>
        <Text style={styles.footerSignature}>— {profile.name}</Text>
      </Page>
    </Document>
  );
}
