/**
 * colorUtils.ts - Smart Harmonic Palette Engine for DailyPlan V2
 * 
 * Provides pure mathematical color transformations:
 * - Hex <-> HSL conversions
 * - 1-Click "Seed Color to Palette" generation (7 harmonic area/category tones)
 * - Batch hex code parser for strings from Coolors, ColorHunt, etc.
 * - Color warmth/temperature shifting
 */

export interface HSL {
  h: number; // 0..360
  s: number; // 0..100 (%)
  l: number; // 0..100 (%)
}

export interface HarmonicPalette {
  seedColor: string;
  // 7 distinct harmonious colors for the 7 Areas & Categories
  areaColors: string[];
  // Background & surface tints
  appBgTint: string;
  cardBgTint: string;
  borderColor: string;
  accentColor: string;
  complementaryColor: string;
}

/**
 * Normalizes hex string (supports #abc, abc, #aabbcc, aabbcc)
 */
export function normalizeHex(input: string): string | null {
  if (!input || typeof input !== 'string') return null;
  let hex = input.trim().replace(/^#/, '');
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
    return null;
  }
  return '#' + hex.toLowerCase();
}

/**
 * Converts Hex string to HSL
 */
export function hexToHsl(hexStr: string): HSL {
  const norm = normalizeHex(hexStr) || '#38bdf8';
  const r = parseInt(norm.slice(1, 3), 16) / 255;
  const g = parseInt(norm.slice(3, 5), 16) / 255;
  const b = parseInt(norm.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h = Math.round(h * 60);
  }

  return {
    h: (h + 360) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Converts HSL to Hex string
 */
export function hslToHex({ h, s, l }: HSL): string {
  const hNorm = ((h % 360) + 360) % 360;
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((hNorm / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (0 <= hNorm && hNorm < 60) {
    r = c; g = x; b = 0;
  } else if (60 <= hNorm && hNorm < 120) {
    r = x; g = c; b = 0;
  } else if (120 <= hNorm && hNorm < 180) {
    r = 0; g = c; b = x;
  } else if (180 <= hNorm && hNorm < 240) {
    r = 0; g = x; b = c;
  } else if (240 <= hNorm && hNorm < 300) {
    r = x; g = 0; b = c;
  } else if (300 <= hNorm && hNorm < 360) {
    r = c; g = 0; b = x;
  }

  const toHex = (n: number) => {
    const val = Math.round((n + m) * 255);
    return Math.max(0, Math.min(255, val)).toString(16).padStart(2, '0');
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Generates 7 harmonious pastel/vibrant area colors and ui tints from 1 seed color
 */
export function generateHarmonicPaletteFromSeed(seedHex: string): HarmonicPalette {
  const normSeed = normalizeHex(seedHex) || '#38bdf8';
  const baseHsl = hexToHsl(normSeed);

  // 7 Hue rotations spread harmoniously around the color wheel
  // H+0, H+35, H+75, H+135, H+190, H+255, H+310
  const hueOffsets = [0, 35, 75, 135, 190, 255, 310];

  const areaColors = hueOffsets.map(offset => {
    return hslToHex({
      h: (baseHsl.h + offset) % 360,
      s: Math.max(68, Math.min(85, baseHsl.s)), // Balanced saturation for crispness
      l: 62, // Pastel-yet-readable lightness
    });
  });

  // Complementary color (180 deg opposite)
  const compHsl: HSL = {
    h: (baseHsl.h + 180) % 360,
    s: baseHsl.s,
    l: baseHsl.l,
  };

  // Subtle app background tint (extremely light L=98%)
  const appBgTint = hslToHex({
    h: baseHsl.h,
    s: 25,
    l: 98,
  });

  // Soft card background (L=100% pure or slight tint)
  const cardBgTint = '#ffffff';

  // Harmonious subtle border
  const borderColor = hslToHex({
    h: baseHsl.h,
    s: 22,
    l: 90,
  });

  return {
    seedColor: normSeed,
    areaColors,
    appBgTint,
    cardBgTint,
    borderColor,
    accentColor: normSeed,
    complementaryColor: hslToHex(compHsl),
  };
}

/**
 * Parses batch color input from raw text (supports commas, spaces, quotes, newlines)
 * e.g. "#38bdf8, #c084fc #34d399,#fb923c" or "38bdf8 818cf8 c084fc"
 */
export function parseBatchColors(rawInput: string): string[] {
  if (!rawInput || typeof rawInput !== 'string') return [];
  // Match any 3 or 6 digit hex pattern
  const matches = rawInput.match(/#?([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g);
  if (!matches) return [];

  const validHexList: string[] = [];
  for (const m of matches) {
    const norm = normalizeHex(m);
    if (norm && !validHexList.includes(norm)) {
      validHexList.push(norm);
    }
  }
  return validHexList;
}

/**
 * Adjusts color temperature / hue shift by delta degrees (-60 to +60)
 */
export function shiftColorHue(hexStr: string, deltaHue: number): string {
  const hsl = hexToHsl(hexStr);
  return hslToHex({
    h: (hsl.h + deltaHue + 360) % 360,
    s: hsl.s,
    l: hsl.l,
  });
}

/**
 * Computes WCAG 2.1 relative luminance for a hex color (0..1)
 */
export function getRelativeLuminance(hexStr: string): number {
  const norm = normalizeHex(hexStr) || '#ffffff';
  const channels = [1, 3, 5].map(idx => {
    const c = parseInt(norm.slice(idx, idx + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/**
 * Computes WCAG 2.1 contrast ratio between two hex colors (1..21)
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Returns the highest-contrast readable text color (#0f172a or #f8fafc) for a given background hex
 */
export function getAccessibleTextColor(bgHex: string): '#0f172a' | '#f8fafc' {
  const darkRatio = getContrastRatio(bgHex, '#0f172a');
  const lightRatio = getContrastRatio(bgHex, '#f8fafc');
  return darkRatio >= lightRatio ? '#0f172a' : '#f8fafc';
}

export interface HSV {
  h: number; // 0..360
  s: number; // 0..100
  v: number; // 0..100
}

export interface RGB {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
}

export function hexToRgb(hexStr: string): RGB {
  const norm = normalizeHex(hexStr) || '#ffffff';
  return {
    r: parseInt(norm.slice(1, 3), 16),
    g: parseInt(norm.slice(3, 5), 16),
    b: parseInt(norm.slice(5, 7), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clampByte = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${clampByte(r)}${clampByte(g)}${clampByte(b)}`;
}

export function hexToHsv(hexStr: string): HSV {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hexStr);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return {
    h: Math.round(h + 360) % 360,
    s: Math.round(s),
    v: Math.round(v),
  };
}

export function hsvToHex({ h, s, v }: HSV): string {
  const hNorm = ((h % 360) + 360) % 360;
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const vNorm = Math.max(0, Math.min(100, v)) / 100;
  const c = vNorm * sNorm;
  const x = c * (1 - Math.abs(((hNorm / 60) % 2) - 1));
  const m = vNorm - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hNorm < 60) {
    r = c; g = x;
  } else if (hNorm < 120) {
    r = x; g = c;
  } else if (hNorm < 180) {
    g = c; b = x;
  } else if (hNorm < 240) {
    g = x; b = c;
  } else if (hNorm < 300) {
    r = x; b = c;
  } else {
    r = c; b = x;
  }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function hslToHsv({ h, s, l }: HSL): HSV {
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;
  const v = lNorm + sNorm * Math.min(lNorm, 1 - lNorm);
  const sOut = v === 0 ? 0 : 2 * (1 - lNorm / v);
  return {
    h: ((Math.round(h) % 360) + 360) % 360,
    s: Math.round(sOut * 100),
    v: Math.round(v * 100),
  };
}

export function hsvToHsl({ h, s, v }: HSV): HSL {
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const vNorm = Math.max(0, Math.min(100, v)) / 100;
  const l = vNorm * (1 - sNorm / 2);
  const sOut = l === 0 || l === 1 ? 0 : (vNorm - l) / Math.min(l, 1 - l);
  return {
    h: ((Math.round(h) % 360) + 360) % 360,
    s: Math.round(sOut * 100),
    l: Math.round(l * 100),
  };
}

