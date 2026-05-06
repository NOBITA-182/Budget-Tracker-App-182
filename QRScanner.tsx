import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (error: string) => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScanSuccess, onScanError }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // delay to ensure the container is rendered
    const timeout = setTimeout(() => {
      scannerRef.current = new Html5QrcodeScanner(
        "qr-reader",
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          showTorchButtonIfSupported: true,
        },
        /* verbose= */ false
      );

      scannerRef.current.render(
        (decodedText) => {
          onScanSuccess(decodedText);
          if (scannerRef.current) {
            scannerRef.current.clear();
          }
        },
        (error) => {
          if (onScanError) onScanError(error);
        }
      );
    }, 100);

    return () => {
      clearTimeout(timeout);
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
      }
    };
  }, [onScanSuccess, onScanError]);

  return (
    <div className="w-full max-w-sm mx-auto overflow-hidden rounded-[2.5rem] bg-gray-900 border border-white/10">
      <div id="qr-reader" className="w-full" />
      <style>{`
        #qr-reader {
          border: none !important;
        }
        #qr-reader__dashboard {
          padding: 20px !important;
          background: #111827 !important;
          color: white !important;
        }
        #qr-reader__status_span {
          display: none !important;
        }
        #qr-reader button {
          background: #2546e5 !important;
          color: white !important;
          border: none !important;
          padding: 10px 20px !important;
          border-radius: 12px !important;
          font-weight: bold !important;
          cursor: pointer !important;
          margin-top: 10px !important;
        }
        #qr-reader__camera_selection {
          background: #1f2937 !important;
          color: white !important;
          border: 1px solid #374151 !important;
          border-radius: 8px !important;
          padding: 5px !important;
        }
      `}</style>
    </div>
  );
};
