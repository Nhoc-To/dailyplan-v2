import { useEffect, useState } from 'react';

export function useReportTargets(addToast: (text: string, type: 'info') => void) {
  const [reportTargets, setReportTargets] = useState<string[]>([]);
  useEffect(() => {
    if (!reportTargets.length) return;
    const targets = reportTargets.map(id => '[data-report-id="' + CSS.escape(id) + '"]');
    const reveal = () => {
      const nodes = targets.map(selector => document.querySelector<HTMLElement>(selector));
      if (!nodes.every(node => node !== null)) return false;
      nodes[0].scrollIntoView({ block: 'center' });
      nodes[0].focus({ preventScroll: true });
      nodes.forEach(node => node.animate([{ outline: '3px solid var(--accent-color)' }, { outline: '3px solid transparent' }], 3000));
      setReportTargets([]);
      return true;
    };
    if (reveal()) return;
    const observer = new MutationObserver(reveal);
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = window.setTimeout(() => {
      setReportTargets([]);
      addToast('Không tìm thấy mục trong chế độ xem này. Hãy kiểm tra bộ lọc hoặc lịch đang mở.', 'info');
    }, 4000);
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, [reportTargets, addToast]);

  return setReportTargets;
}
