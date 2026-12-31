import { normalizeHex } from '../../utils/colorUtils';

export const CUSTOM_SWATCHES_KEY = 'dailyplan_v2_custom_swatches';
export const SWATCHES_EVENT = 'dailyplan:swatches-updated';
const MAX_SAVED_SWATCHES = 24;

export function loadSavedSwatches(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_SWATCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const item of parsed) {
      const norm = normalizeHex(typeof item === 'string' ? item : '');
      if (norm && !seen.has(norm)) {
        seen.add(norm);
        result.push(norm);
      }
    }
    return result.slice(0, MAX_SAVED_SWATCHES);
  } catch {
    return [];
  }
}

function persistSavedSwatches(next: string[]): void {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(CUSTOM_SWATCHES_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SWATCHES_EVENT, { detail: next }));
  }
}

export function addSavedSwatch(hex: string): string[] {
  const norm = normalizeHex(hex);
  const current = loadSavedSwatches();
  if (!norm) return current;
  const next = [norm, ...current.filter(c => c !== norm)].slice(0, MAX_SAVED_SWATCHES);
  persistSavedSwatches(next);
  return next;
}

export function removeSavedSwatch(hex: string): string[] {
  const norm = normalizeHex(hex);
  const current = loadSavedSwatches();
  if (!norm) return current;
  const next = current.filter(c => c !== norm);
  persistSavedSwatches(next);
  return next;
}

export const CURATED_SWATCH_PALETTE: string[] = [
  '#ffffff', '#fbf9f5', '#f8fafc', '#f0f9ff', '#f0fdf4', '#fef7e5', '#fdf6e3', '#fdf2f8',
  '#ede8de', '#cbd5e1', '#94a3b8', '#64748b', '#334155', '#1e293b', '#111a2e', '#080c14',
  '#ef4444', '#f97316', '#f59e0b', '#22c55e', '#14b8a6', '#06b6d4', '#38bdf8', '#3b82f6',
  '#6366f1', '#8b5cf6', '#c084fc', '#ec4899', '#f43f5e', '#1e1e2e', '#252538', '#0f172a',
];
