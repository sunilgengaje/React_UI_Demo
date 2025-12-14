
import React, { useRef, useEffect } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

interface BarcodeScannerProps {
  onDetected: (barcode: string) => void;
}

const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onDetected }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    codeReaderRef.current = new BrowserMultiFormatReader();
    const codeReader = codeReaderRef.current;
    let active = true;
    if (videoRef.current) {
      codeReader.decodeFromVideoDevice(undefined, videoRef.current, (result, err) => {
        if (result && active) {
          onDetected(result.getText());
          active = false;
          codeReader.reset();
        }
      });
    }
    return () => {
      active = false;
      codeReader.reset();
    };
  }, [onDetected]);

  return (
    <div style={{ border: '1px dashed #888', padding: 16, textAlign: 'center' }}>
      <video ref={videoRef} style={{ width: '100%', maxWidth: 320, borderRadius: 8 }} />
      <p style={{ marginTop: 8, color: '#666' }}>Point your camera at a barcode</p>
    </div>
  );
};

export default BarcodeScanner;
