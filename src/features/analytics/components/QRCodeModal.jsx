import { useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Modal } from '../../../shared/ui/Modal/Modal';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Modal avec QR Code
 */
export const QRCodeModal = ({ isOpen, onClose, url }) => {
  const fullUrl = useMemo(() => {
    if (typeof window === 'undefined') return url;
    return `${window.location.origin}${url}`;
  }, [url]);

  const handleDownload = () => {
    const svg = document.getElementById('qr-code');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = 'linktree-qr-code.png';
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <Modal.Header onClose={onClose}>
        📱 Partager avec QR Code
      </Modal.Header>
      
      <Modal.Body className="text-center">
        <div className="bg-white p-4 rounded-xl inline-block">
          <QRCodeSVG
            id="qr-code"
            value={fullUrl}
            size={200}
            level="H"
            includeMargin
            bgColor="#ffffff"
            fgColor="#000000"
          />
        </div>
        
        <p className="mt-4 text-sm text-[var(--color-text-muted)]">
          Scannez ce code pour accéder à votre page
        </p>
        
        <p className="mt-2 text-xs text-[var(--color-text-muted)] break-all">
          {fullUrl}
        </p>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="ghost" onClick={onClose}>
          Fermer
        </Button>
        <Button variant="primary" onClick={handleDownload}>
          📥 Télécharger
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
