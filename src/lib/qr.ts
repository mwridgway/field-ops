import QRCode from 'qrcode';

// Generate QR code URL for a customer
export function generateQrCodeUrl(customerQrCode: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'http://localhost:3000';
  return `${appUrl}/scan?c=${customerQrCode}`;
}

// Generate QR code as PNG buffer
export async function generateQrCodeImage(customerQrCode: string): Promise<Buffer> {
  const url = generateQrCodeUrl(customerQrCode);

  const qrCodeDataUrl = await QRCode.toDataURL(url, {
    width: 400,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  });

  // Convert data URL to buffer
  const base64Data = qrCodeDataUrl.replace(/^data:image\/png;base64,/, '');
  return Buffer.from(base64Data, 'base64');
}

// Generate QR code as SVG string
export async function generateQrCodeSvg(customerQrCode: string): Promise<string> {
  const url = generateQrCodeUrl(customerQrCode);

  return await QRCode.toString(url, {
    type: 'svg',
    width: 400,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  });
}
