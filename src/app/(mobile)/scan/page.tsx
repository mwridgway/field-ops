'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import QrScanner from '@/components/mobile/qr-scanner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

export default function ScanPage() {
  const router = useRouter();
  const [lastScan, setLastScan] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScan = async (decodedText: string) => {
    if (isProcessing) return;

    setIsProcessing(true);
    setLastScan(decodedText);

    try {
      // Extract customer QR code from URL
      const url = new URL(decodedText);
      const customerQrCode = url.searchParams.get('c');

      if (!customerQrCode) {
        throw new Error('Invalid QR code format');
      }

      // Verify customer exists
      const response = await fetch(`/api/customers?search=${customerQrCode}`);
      const data = await response.json();

      if (!data.customers || data.customers.length === 0) {
        throw new Error('Customer not found');
      }

      const customer = data.customers.find((c: { qrCode: string; name: string }) => c.qrCode === customerQrCode);

      if (!customer) {
        throw new Error('Customer not found');
      }

      // Redirect to activity selection with customer info
      router.push(`/activity?c=${customerQrCode}&name=${encodeURIComponent(customer.name)}`);
    } catch (error: any) {
      console.error('Scan error:', error);
      alert(error.message || 'Invalid QR code. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-4" data-testid="scan-page">
      <Card>
        <CardHeader>
          <CardTitle className="text-center" data-testid="scan-title">Scan Customer QR Code</CardTitle>
        </CardHeader>
        <CardContent>
          {isProcessing ? (
            <div className="text-center py-20" data-testid="scan-processing">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4 animate-pulse" />
              <p className="text-lg font-medium">QR Code Scanned!</p>
              <p className="text-sm text-gray-600 mt-2">Redirecting...</p>
            </div>
          ) : (
            <div data-testid="qr-scanner-container">
              <QrScanner onScan={handleScan} />
            </div>
          )}

          {lastScan && !isProcessing && (
            <div className="mt-4 p-3 bg-gray-100 rounded text-xs text-gray-600" data-testid="last-scan-display">
              Last scan: {lastScan.substring(0, 50)}...
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4" data-testid="scan-instructions">
        <h3 className="font-medium text-blue-900 mb-2">Instructions</h3>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Position the customer's QR code within the camera frame</li>
          <li>Hold steady until the code is automatically scanned</li>
          <li>Select the activity type on the next screen</li>
        </ol>
      </div>
    </div>
  );
}
