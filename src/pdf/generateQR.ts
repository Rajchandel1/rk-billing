import QRCode from 'qrcode';

export async function generateQRDataURL(upiId: string, name: string, amount: number): Promise<string> {
  const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`;
  try {
    const dataUrl = await QRCode.toDataURL(upiLink, {
      width: 300,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    });
    return dataUrl;
  } catch (error) {
    console.error('QR Code generation failed:', error);
    return '';
  }
}
