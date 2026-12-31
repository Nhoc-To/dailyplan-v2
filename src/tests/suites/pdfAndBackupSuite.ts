import { exportRows } from '../../utils/exportRows.js';
import { formatTasksToCsv } from '../../utils/csvExport.js';
import { DEFAULT_SCHEDULES } from '../../utils/defaults.js';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { GridTask } from '../../types/domain.js';
import { getPdfPageDimensionsMm, resolveEffectivePrintScale } from '../../utils/pdfUtils.js';
import { crc32, buildZipStore, escapeXml, buildTasksWorksheetXml, exportTasksToXlsxBytes, uint8ArrayToBase64 } from '../../utils/xlsxExport.js';
import { escapeIcsText, foldIcsLine, exportTasksToIcs } from '../../utils/icsExport.js';
import { test, readDirSources } from '../testHarness.js';


export async function runPdfAndBackupSuite(): Promise<void> {
  console.log('\n[25] Stage 6 Tests (Zero-Dependency OpenXML .xlsx & RFC 5545 .ics):');
  await test('T10 spreadsheet cells, date ranges, midnight and per-event alarms', () => {
    const task: GridTask = { id: 'late', dayType: 'thu', weekNumber: 53, year: 2026, rowIndex: 0,
      title: '=1+2', categoryId: '', startTime: '23:30', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' };
    const single = { ...DEFAULT_SCHEDULES[0], startDate: '2026-12-28', endDate: '2027-01-03', endWeek: 53 };
    const plan = { schedules: [single], tasks: [task], areas: [], categories: [] };
    const rows = exportRows(plan);
    assert.equal(rows.length, 1 + single.subjects.length);
    assert.throws(() => exportRows({ ...plan, schedules: DEFAULT_SCHEDULES }));
    assert.equal(exportRows({ ...plan, schedules: DEFAULT_SCHEDULES }, undefined,
      { start: '2026-01-05', end: '2026-01-11' }).length, rows.length);
    assert.ok(formatTasksToCsv(rows).includes("'=1+2"));
    assert.ok(formatTasksToCsv(rows).includes("2026-12-31"));
    assert.ok(!buildTasksWorksheetXml(rows).includes('<f>'));
    const silent = exportTasksToIcs([{ ...task, customLeadMinutes: 0 }]);
    assert.ok(silent.includes('DTEND:20270101T003000'));
    assert.ok(!silent.includes('VALARM'));
    const custom = exportTasksToIcs([{ ...task, endTime: '24:00', customLeadMinutes: 10 }]);
    assert.ok(custom.includes('DTEND:20270101T000000'));
    assert.ok(custom.includes('TRIGGER:-PT10M'));
    assert.ok(exportTasksToIcs([{ ...task, endTime: '01:20' }]).includes('DTEND:20270101T012000'));
  });
  await test('crc32 produces standard IEEE 802.3 checksum', () => {
    const bytes = new TextEncoder().encode('123456789');
    assert.strictEqual(crc32(bytes), 0xcbf43926);
  });
  await test('buildZipStore emits valid PKZIP signature and UTF-8 flag', () => {
    const zip = buildZipStore([{ name: 'hello.txt', data: new TextEncoder().encode('Xin chào') }]);
    assert.strictEqual(zip[0], 0x50); // P
    assert.strictEqual(zip[1], 0x4b); // K
    assert.strictEqual(zip[2], 0x03);
    assert.strictEqual(zip[3], 0x04);
    assert.strictEqual(zip[6], 0x00);
    assert.strictEqual(zip[7], 0x08); // UTF-8 bit 11
  });
  await test('escapeXml strips illegal control chars and escapes XML entities', () => {
    assert.strictEqual(escapeXml('A & B <C> "D" \'E\'\x00\x07'), 'A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos;');
  });
  await test('buildTasksWorksheetXml assigns header/completed/schedule styles and preserves Vietnamese', () => {
    const tasks: GridTask[] = [
      { id: 'x1', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Hoàn thành Tiếng Việt & <test>', categoryId: 'c1', startTime: '08:00', endTime: '09:00', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: 'x2', dayType: 'tue', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Giải tích 1', categoryId: 'cat-schedule', startTime: '07:00', endTime: '09:15', isCompleted: false, orderIndex: 0, createdAt: '', isFromSchedule: true, subjectRoom: 'B1-302' },
    ];
    const xml = buildTasksWorksheetXml(tasks);
    assert.ok(xml.includes('s="1"'), 'Header style s="1" missing');
    assert.ok(xml.includes('s="2"'), 'Completed style s="2" missing');
    assert.ok(xml.includes('s="3"'), 'Schedule style s="3" missing');
    assert.ok(xml.includes('Hoàn thành Tiếng Việt &amp; &lt;test&gt;'));
  });
  await test('exportTasksToXlsxBytes bundles all 6 ECMA-376 OpenXML parts and base64 converts cleanly', () => {
    const bytes = exportTasksToXlsxBytes([]);
    const text = new TextDecoder('latin1').decode(bytes);
    for (const part of [
      '[Content_Types].xml',
      '_rels/.rels',
      'xl/workbook.xml',
      'xl/_rels/workbook.xml.rels',
      'xl/styles.xml',
      'xl/worksheets/sheet1.xml',
    ]) {
      assert.ok(text.includes(part), `Missing OpenXML part: ${part}`);
    }
    const b64 = uint8ArrayToBase64(bytes);
    assert.ok(b64.startsWith('UEsDB'), 'Valid ZIP base64 must start with UEsDB');
  });
  await test('escapeIcsText escapes backslash, semicolon, comma, and newlines', () => {
    assert.strictEqual(escapeIcsText('A; B, C\\D\nE'), 'A\\; B\\, C\\\\D\\nE');
  });
  await test('foldIcsLine wraps multi-byte UTF-8 lines at <= 75 octets per RFC 5545', () => {
    const longTitle = 'SUMMARY:Học lập trình TypeScript và thiết kế kiến trúc DailyPlan V2 đa nền tảng Windows và Ubuntu mỗi ngày';
    const folded = foldIcsLine(longTitle);
    const enc = new TextEncoder();
    const lines = folded.split('\r\n');
    assert.ok(lines.length >= 2, 'Long line must fold into multiple lines');
    for (const ln of lines) {
      assert.ok(enc.encode(ln).length <= 75, `Line exceeded 75 octets: ${enc.encode(ln).length}`);
    }
    assert.ok(lines[1].startsWith(' '), 'Continuation line must start with single space');
  });
  await test('exportTasksToIcs emits VEVENT+VALARM for timed/schedule tasks and VTODO for untimed/urgent', () => {
    const tasks: GridTask[] = [
      { id: 'ic-ev', dayType: 'mon', dateStr: '2026-08-24', weekNumber: 35, year: 2026, rowIndex: 0, title: 'Lập trình Web', categoryId: 'cat-schedule', startTime: '07:00', endTime: '09:15', isCompleted: false, orderIndex: 0, createdAt: '', isFromSchedule: true, subjectRoom: 'A201', subjectOnlineUrl: 'https://meet.google.com/abc' },
      { id: 'ic-td', dayType: 'urgent', weekNumber: 35, year: 2026, rowIndex: 0, title: 'Mua sách mới', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' },
    ];
    const ics = exportTasksToIcs(tasks, { leadMinutes: 20, now: new Date('2026-08-24T00:00:00Z') });
    assert.ok(ics.includes('BEGIN:VCALENDAR\r\n'));
    assert.ok(ics.includes('END:VCALENDAR\r\n'));
    assert.ok(ics.includes('BEGIN:VEVENT\r\n'));
    assert.ok(ics.includes('TRIGGER:-PT20M\r\n'));
    assert.ok(ics.includes('LOCATION:A201\r\n'));
    assert.ok(ics.includes('BEGIN:VTODO\r\n'));
    assert.ok(ics.includes('STATUS:NEEDS-ACTION\r\n'));
  });


  console.log('\n[26] Stage 7 Tests (PDF A3/A4, Smart Scaling, Bento BI Vector SVG & Zero New Deps):');
  await test('getPdfPageDimensionsMm returns accurate A4 and A3 dimensions in portrait and landscape', () => {
    const a4P = getPdfPageDimensionsMm('A4', 'portrait');
    const a4L = getPdfPageDimensionsMm('A4', 'landscape');
    const a3P = getPdfPageDimensionsMm('A3', 'portrait');
    const a3L = getPdfPageDimensionsMm('A3', 'landscape');
    assert.deepStrictEqual(a4P, { widthMm: 210, heightMm: 297 });
    assert.deepStrictEqual(a4L, { widthMm: 297, heightMm: 210 });
    assert.deepStrictEqual(a3P, { widthMm: 297, heightMm: 420 });
    assert.deepStrictEqual(a3L, { widthMm: 420, heightMm: 297 });
    const ratio = a3P.widthMm / a4P.widthMm;
    assert.ok(Math.abs(ratio - Math.SQRT2) < 0.01, `A3/A4 ratio should be ~sqrt(2), got ${ratio}`);
  });
  await test('resolveEffectivePrintScale computes smart scaling for custom, fit-columns, and fit-page', () => {
    assert.strictEqual(resolveEffectivePrintScale('custom', 90, 'A4', 'landscape'), 90);
    assert.strictEqual(resolveEffectivePrintScale('fit-columns', 100, 'A3', 'landscape'), 100);
    assert.strictEqual(resolveEffectivePrintScale('fit-page', 100, 'A3', 'landscape'), 94);
    assert.strictEqual(resolveEffectivePrintScale('fit-columns', 100, 'A4', 'landscape'), 92);
    assert.strictEqual(resolveEffectivePrintScale('fit-page', 100, 'A4', 'landscape'), 82);
    assert.strictEqual(resolveEffectivePrintScale('fit-columns', 100, 'A4', 'portrait'), 85);
    assert.strictEqual(resolveEffectivePrintScale('fit-page', 100, 'A4', 'portrait'), 78);
  });
  await test('PrintDocumentView renders 5th Bento BI Vector SVG page with ink-saver support', () => {
    const printSrc = readDirSources('src/components/excel');
    assert.ok(printSrc.includes('options.screens.analytics'));
    assert.ok(printSrc.includes('buildPeriodAnalyticsReport'));
    assert.ok(printSrc.includes('print-bi-page'));
    assert.ok(printSrc.includes('options.inkSaver'));
    assert.ok(printSrc.includes('<svg'));
  });
  await test('MultiScreenPdfModal exposes A3/A4 selector, smart scaling modes, and analytics screen toggle', () => {
    const modalSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/excel/MultiScreenPdfModal.tsx'), 'utf8');
    assert.ok(modalSrc.includes("'A3'"));
    assert.ok(modalSrc.includes("'fit-columns'"));
    assert.ok(modalSrc.includes("'fit-page'"));
    assert.ok(modalSrc.includes("key: 'analytics'"));
  });
  await test('electron/main.ts passes target A3/A4 pageSize to Chromium printToPDF', () => {
    const mainSrc = readDirSources('electron');
    assert.ok(mainSrc.includes("const targetPageSize = opts?.pageSize === 'A3' ? 'A3' : 'A4'"));
    assert.ok(mainSrc.includes('pageSize: targetPageSize'));
  });
  await test('package.json preserves zero new runtime dependencies (Ponytail constraint)', () => {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
    assert.deepStrictEqual(Object.keys(pkg.dependencies).sort(), ['lucide-react', 'react', 'react-dom']);
  });

}
