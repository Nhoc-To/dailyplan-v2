import fs from 'node:fs';
import path from 'node:path';

let passedTests = 0;
let totalTests = 0;

export function resetTestCounters(): void {
  passedTests = 0;
  totalTests = 0;
}

export async function test(name: string, fn: () => void | Promise<void>): Promise<void> {
  totalTests++;
  try {
    const res = fn();
    if (res instanceof Promise) {
      await res;
    }
    passedTests++;
    console.log(`  ✓ PASS: ${name}`);
  } catch (err: any) {
    console.error(`  ✗ FAIL: ${name}`);
    console.error(`    ${err?.stack || err?.message || err}`);
  }
}

export const asyncTest = test;

export function getTestSummary(): { passed: number; total: number } {
  return { passed: passedTests, total: totalTests };
}

/**
 * Recursively reads and concatenates all matching source files under relDir.
 */
export function readDirSources(
  relDir: string,
  extensions: string[] = ['.ts', '.tsx', '.js', '.mjs']
): string {
  const absDir = path.resolve(process.cwd(), relDir);
  if (!fs.existsSync(absDir)) return '';
  const chunks: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (extensions.some(ext => entry.name.endsWith(ext))) {
        chunks.push(fs.readFileSync(full, 'utf8'));
      }
    }
  };
  walk(absDir);
  return chunks.join('\n');
}

/**
 * Reads a CSS entry file and recursively expands relative @import './...' statements
 * so source-level assertions remain accurate after splitting large stylesheets into partials.
 */
export function readCssBundle(entryCssRelPath: string, visited = new Set<string>()): string {
  const absPath = path.resolve(process.cwd(), entryCssRelPath);
  if (visited.has(absPath) || !fs.existsSync(absPath)) return '';
  visited.add(absPath);
  const content = fs.readFileSync(absPath, 'utf8');
  const dir = path.dirname(absPath);
  return content.replace(/@import\s+['"](\.[^'"]+)['"]\s*;/g, (_match, relImport) => {
    const childRel = path.relative(process.cwd(), path.resolve(dir, relImport));
    return readCssBundle(childRel, visited);
  });
}
