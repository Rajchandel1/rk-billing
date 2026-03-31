export async function sendViaWhatsApp(
  pdfBlob: Blob,
  customerPhone: string,
  customerName: string,
  electricianName: string,
  fileName: string
): Promise<void> {
  // Clean phone number
  let cleanPhone = customerPhone.replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('0')) {
    cleanPhone = cleanPhone.substring(1);
  }
  if (!cleanPhone.startsWith('91') && cleanPhone.length === 10) {
    cleanPhone = '91' + cleanPhone;
  }

  const message = `નમસ્તે ${customerName}, તમારો દસ્તાવેજ તૈયાર છે. જોડેલ PDF ચેક કરો. — ${electricianName}`;

  // Best effort: use Web Share API with file attachment (works on most mobile browsers including WhatsApp)
  if (
    typeof navigator !== 'undefined' &&
    (navigator as any).canShare &&
    (navigator as any).canShare({ files: [new File([pdfBlob], fileName, { type: 'application/pdf' })] })
  ) {
    try {
      const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
      await (navigator as any).share({
        files: [file],
        text: message,
        title: fileName,
      });
      return;
    } catch (err) {
      // fall through to fallback
      console.warn('Web Share with file failed, falling back to WhatsApp link', err);
    }
  }

  // Fallback: download PDF locally, then open WhatsApp chat with message
  const url = URL.createObjectURL(pdfBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  const fallbackUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  window.open(fallbackUrl, '_blank');
}
