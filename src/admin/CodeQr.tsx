import { ActionBar, Button, exportPng, exportSvg, Modal } from '@maximemarc/design-system';
import { QRCodeSVG } from 'qrcode.react';
import { useRef, useState } from 'react';

export function CodeQr({
  adresse,
  ouvert,
  onClose,
}: {
  adresse: string;
  ouvert: boolean;
  onClose: () => void;
}) {
  const code = useRef<SVGSVGElement>(null);
  const [panne, setPanne] = useState(false);
  const enPng = () => {
    if (!code.current) return;
    exportPng(code.current, 'code-qr.png', 4).then(
      () => setPanne(false),
      () => setPanne(true),
    );
  };
  const enSvg = () => {
    if (code.current) exportSvg(code.current, 'code-qr.svg');
  };
  return (
    <Modal open={ouvert} onClose={onClose} title="Code QR">
      <div className="grid justify-items-center gap-21 pt-21">
        {/* Noir sur blanc dans les deux thèmes : un lecteur de codes en a besoin. */}
        <QRCodeSVG
          ref={code}
          value={adresse}
          size={233}
          level="M"
          marginSize={4}
          title={`Code QR vers ${adresse}`}
          className="h-auto max-w-full rounded-(--radius)"
        />
        <p className="max-w-full break-all">{adresse}</p>
      </div>
      <div className="pt-21">
        <ActionBar
          hint={panne ? 'L’image n’a pas pu être créée. Essayez le format SVG.' : undefined}
          primary={<Button onClick={enPng}>Télécharger l’image</Button>}
          secondary={
            <Button variant="ghost" onClick={enSvg}>
              Format SVG
            </Button>
          }
        />
      </div>
    </Modal>
  );
}
