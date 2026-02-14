'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface QrScannerProps {
  onScan: (decodedText: string) => void;
  onError?: (error: string) => void;
}

export default function QrScanner({ onScan, onError }: QrScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const elementId = 'qr-reader';

  useEffect(() => {
    const startScanner = async () => {
      try {
        // Initialize scanner
        const scanner = new Html5Qrcode(elementId);
        scannerRef.current = scanner;

        // Start scanning
        await scanner.start(
          { facingMode: 'environment' }, // Use rear camera
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            // Success callback
            onScan(decodedText);
          },
          (errorMessage) => {
            // Error callback (fires continuously, so we don't show these)
            // Only show if it's a permission error
            if (errorMessage.includes('Permission')) {
              setError('Camera permission denied');
              if (onError) onError(errorMessage);
            }
          }
        );

        setIsScanning(true);
        setError(null);
      } catch (err: any) {
        console.error('Error starting scanner:', err);
        setError(err.message || 'Failed to start camera');
        if (onError) onError(err.message);
      }
    };

    startScanner();

    // Cleanup
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current
          .stop()
          .then(() => {
            scannerRef.current?.clear();
          })
          .catch((err) => console.error('Error stopping scanner:', err));
      }
    };
  }, [onScan, onError]);

  return (
    <div className="relative w-full">
      {error && (
        <div className="absolute top-0 left-0 right-0 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded z-10">
          <p className="text-sm">{error}</p>
          <p className="text-xs mt-1">
            Please enable camera access in your browser settings.
          </p>
        </div>
      )}

      <div
        id={elementId}
        className="w-full rounded-lg overflow-hidden"
        style={{ minHeight: '300px' }}
      />

      {isScanning && !error && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Position the QR code within the frame
          </p>
        </div>
      )}
    </div>
  );
}
