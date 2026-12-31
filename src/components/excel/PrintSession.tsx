import { useState, type ComponentProps } from 'react';
import { flushSync } from 'react-dom';
import type { MultiScreenPdfOptions } from '../../types/domain';
import { applyPrintDynamicStyle, cleanupPrintStyle } from '../../utils/pdfUtils';
import { MultiScreenPdfModal } from './MultiScreenPdfModal';
import { PrintDocumentView } from './PrintDocumentView';

type Props = Omit<ComponentProps<typeof PrintDocumentView>, 'options'> & {
  onClose: () => void;
  addToast: (text: string, type: 'success' | 'error') => void;
};

export default function PrintSession({ onClose, addToast, ...current }: Props) {
  const [snapshot] = useState(current);
  const [options, setOptions] = useState<MultiScreenPdfOptions | null>(null);
  async function print(next: MultiScreenPdfOptions, vector = false) {
    const { el, pageSize, pageOrientation } = applyPrintDynamicStyle(next);
    try {
      flushSync(() => setOptions(next));
      const documentNode = document.getElementById('print-document-container');
      if (!documentNode?.querySelector('.print-page-sheet')) throw new Error('Chưa có trang in.');
      await document.fonts.ready;
      await Promise.all([...documentNode.querySelectorAll('img')].map(img => img.decode()));
      await new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
      if (!documentNode.isConnected) return;
      if (vector && window.api?.exportPdfVector) {
        const { weekNumber, year } = snapshot.weekInfo;
        const result = await window.api.exportPdfVector({ orientation: pageOrientation, pageSize,
          defaultFileName: 'DailyPlan_W' + weekNumber + '_' + year + '_' + pageSize + '.pdf', marginMode: next.marginMode });
        if (result.canceled) return;
        if (!result.success) throw new Error(result.error);
        addToast('Đã xuất PDF ' + result.filePath, 'success');
      } else window.print();
      onClose();
    } catch (error) {
      addToast('Không thể in. ' + String(error), 'error');
    } finally {
      cleanupPrintStyle(el);
      setOptions(null);
    }
  }
  return <>
    <MultiScreenPdfModal {...snapshot} isOpen onClose={() => { if (!options) onClose(); }}
      onExecuteExport={next => print(next)} onExecuteVectorPdf={next => print(next, true)} />
    {options && <PrintDocumentView {...snapshot} options={options} />}
  </>;
}
