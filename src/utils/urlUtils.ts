/**
 * urlUtils.ts - Utility for safely opening links in the user's default system browser.
 * In Electron, delegates to native shell.openExternal via window.api.openExternal.
 * In Web/Browser fallback, opens via window.open with security attributes.
 */

export function extractAndNormalizeUrl(text: string): string {
  if (!text) return '';
  const trimmed = text.trim();
  // 1. Direct match for http:// or https://
  const httpMatch = trimmed.match(/https?:\/\/[^\s<>"')]+/i);
  if (httpMatch) {
    return httpMatch[0];
  }
  // 2. Direct match for mailto:
  if (/^mailto:/i.test(trimmed)) {
    return trimmed;
  }
  // 3. Domain-like strings (e.g. meet.google.com/abc, zoom.us/j/123, teams.microsoft.com)
  const domainMatch = trimmed.match(/(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\/[^\s<>"')]+)?/);
  if (domainMatch) {
    return `https://${domainMatch[0]}`;
  }
  return `https://${trimmed}`;
}

export function classMeetingUrl(value: string): string | undefined {
  const input = value.trim();
  if (!input || /[\s\\<>"']/.test(input)) return;
  try {
    const url = new URL(/^[a-z][\w+.-]*:/i.test(input) ? input : 'https://' + input);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !url.hostname.includes('.')) return;
    return url.href;
  } catch {
    return;
  }
}

export function normalizeUrl(rawUrl: string): string {
  return extractAndNormalizeUrl(rawUrl);
}

export function openExternalUrl(rawUrl: string): void {
  const url = extractAndNormalizeUrl(rawUrl);
  if (!url) return;

  try {
    const api = typeof window !== 'undefined' ? (window as any).api : undefined;
    if (api && typeof api.openExternal === 'function') {
      api.openExternal(url).catch((err: any) => {
        console.warn('[openExternalUrl] shell.openExternal failed, falling back to window.open', err);
        window.open(url, '_blank', 'noopener,noreferrer');
      });
      return;
    }

    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  } catch (err) {
    console.error('[openExternalUrl] Error opening link:', err);
  }
}
