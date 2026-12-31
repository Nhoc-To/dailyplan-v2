export type PdfMarginMode = 'narrow' | 'normal' | 'wide';
export type PdfScalePercent = 100 | 90 | 80;
export type PdfPageSize = 'A4' | 'A3';
export type PdfScalingMode = 'fit-columns' | 'fit-page' | 'custom';

const MARGIN_MM_MAP: Record<PdfMarginMode, number> = {
  narrow: 6,
  normal: 12,
  wide: 20,
};

const PAGE_DIMS_PORTRAIT_MM: Record<PdfPageSize, { widthMm: number; heightMm: number }> = {
  A4: { widthMm: 210, heightMm: 297 },
  A3: { widthMm: 297, heightMm: 420 },
};

/**
 * Returns page margin in millimeters for PDF print/preview rendering.
 */
export function getPdfPageMarginMm(mode: PdfMarginMode = 'normal'): number {
  return MARGIN_MM_MAP[mode] ?? 12;
}

/**
 * Converts PDF margin mode to inches for Electron Chromium printToPDF.
 */
export function getPdfMarginInches(mode: PdfMarginMode = 'normal'): number {
  return Number((getPdfPageMarginMm(mode) / 25.4).toFixed(3));
}

/**
 * Returns physical page dimensions (mm) for A4 or A3 in portrait/landscape orientation (FR-06).
 */
export function getPdfPageDimensionsMm(
  pageSize: PdfPageSize = 'A4',
  orientation: 'landscape' | 'portrait' = 'landscape'
): { widthMm: number; heightMm: number } {
  const base = PAGE_DIMS_PORTRAIT_MM[pageSize] || PAGE_DIMS_PORTRAIT_MM.A4;
  return orientation === 'landscape'
    ? { widthMm: base.heightMm, heightMm: base.widthMm }
    : { widthMm: base.widthMm, heightMm: base.heightMm };
}

/**
 * Resolves smart print scale percentage from scalingMode, pageSize, and orientation (FR-06).
 */
export function resolveEffectivePrintScale(
  scalingMode: PdfScalingMode = 'custom',
  printScale: PdfScalePercent = 100,
  pageSize: PdfPageSize = 'A4',
  orientation: 'landscape' | 'portrait' = 'landscape'
): number {
  if (scalingMode === 'custom') return printScale;
  if (pageSize === 'A3') {
    return scalingMode === 'fit-columns' ? 100 : 94;
  }
  if (orientation === 'portrait') {
    return scalingMode === 'fit-columns' ? 85 : 78;
  }
  return scalingMode === 'fit-columns' ? 92 : 82;
}

export function applyPrintDynamicStyle(options: {
  pageSize?: string;
  orientation?: string;
  marginMode?: PdfMarginMode;
  inkSaver?: boolean;
}): { el: HTMLStyleElement; pageSize: PdfPageSize; pageOrientation: 'portrait' | 'landscape' } {
  let el = document.getElementById('dailyplan-dynamic-print-style') as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = 'dailyplan-dynamic-print-style';
    document.head.appendChild(el);
  }
  const pageSize: PdfPageSize = options.pageSize === 'A3' ? 'A3' : 'A4';
  const pageOrientation: 'portrait' | 'landscape' = options.orientation === 'portrait' ? 'portrait' : 'landscape';
  const marginMm = getPdfPageMarginMm(options.marginMode);
  el.textContent = `@media print { @page { background: white; size: ${pageSize} ${pageOrientation} !important; margin: ${marginMm}mm ${marginMm}mm !important; } }`;
  document.body.classList.toggle('print-orientation-portrait', options.orientation === 'portrait');
  document.body.classList.toggle('print-ink-saver', Boolean(options.inkSaver));
  return { el, pageSize, pageOrientation };
}

export function cleanupPrintStyle(el: HTMLStyleElement): void {
  document.body.classList.remove('print-orientation-portrait');
  document.body.classList.remove('print-ink-saver');
  el.parentNode?.removeChild(el);
}
