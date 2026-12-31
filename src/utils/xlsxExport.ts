import { Area, Category, GridTask } from '../types/domain';
import { taskHeaders as headers, taskValues } from './taskColumns';

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC32_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const UTF8 = new TextEncoder();

function writeU16(buf: Uint8Array, offset: number, val: number) {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
}

function writeU32(buf: Uint8Array, offset: number, val: number) {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
  buf[offset + 2] = (val >>> 16) & 0xff;
  buf[offset + 3] = (val >>> 24) & 0xff;
}

/**
 * Pure TypeScript PKZIP STORE (method 0, UTF-8 bit 11) archive builder — zero npm dependencies.
 */
export function buildZipStore(entries: Array<{ name: string; data: Uint8Array }>): Uint8Array {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = UTF8.encode(entry.name);
    const dataBytes = entry.data;
    const sum = crc32(dataBytes);
    const size = dataBytes.length;

    // Local File Header (30 bytes + name)
    const lfh = new Uint8Array(30 + nameBytes.length);
    writeU32(lfh, 0, 0x04034b50); // signature PK\x03\x04
    writeU16(lfh, 4, 20);         // version needed
    writeU16(lfh, 6, 0x0800);     // UTF-8 filename flag
    writeU16(lfh, 8, 0);          // compression STORE (0)
    writeU16(lfh, 10, 0);         // mod time
    writeU16(lfh, 12, 0x21);      // mod date (1980-01-01)
    writeU32(lfh, 14, sum);
    writeU32(lfh, 18, size);
    writeU32(lfh, 22, size);
    writeU16(lfh, 26, nameBytes.length);
    writeU16(lfh, 28, 0);
    lfh.set(nameBytes, 30);

    localParts.push(lfh, dataBytes);

    // Central Directory Header (46 bytes + name)
    const cdh = new Uint8Array(46 + nameBytes.length);
    writeU32(cdh, 0, 0x02014b50); // signature PK\x01\x02
    writeU16(cdh, 4, 20);         // version made by
    writeU16(cdh, 6, 20);         // version needed
    writeU16(cdh, 8, 0x0800);     // UTF-8 filename flag
    writeU16(cdh, 10, 0);         // compression STORE (0)
    writeU16(cdh, 12, 0);         // mod time
    writeU16(cdh, 14, 0x21);      // mod date
    writeU32(cdh, 16, sum);
    writeU32(cdh, 20, size);
    writeU32(cdh, 24, size);
    writeU16(cdh, 28, nameBytes.length);
    writeU16(cdh, 30, 0);
    writeU16(cdh, 32, 0);
    writeU16(cdh, 34, 0);
    writeU16(cdh, 36, 0);
    writeU32(cdh, 38, 0);
    writeU32(cdh, 42, offset);
    cdh.set(nameBytes, 46);

    centralParts.push(cdh);
    offset += lfh.length + size;
  }

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const eocd = new Uint8Array(22);
  writeU32(eocd, 0, 0x06054b50); // signature PK\x05\x06
  writeU16(eocd, 4, 0);
  writeU16(eocd, 6, 0);
  writeU16(eocd, 8, entries.length);
  writeU16(eocd, 10, entries.length);
  writeU32(eocd, 12, centralSize);
  writeU32(eocd, 16, offset);
  writeU16(eocd, 20, 0);

  const totalSize = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalSize);
  let cursor = 0;
  for (const part of localParts) {
    out.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    out.set(part, cursor);
    cursor += part.length;
  }
  out.set(eocd, cursor);
  return out;
}

export function escapeXml(val: string): string {
  return String(val || '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colIndexToLetter(index: number): string {
  let col = '';
  let n = index;
  while (n >= 0) {
    col = String.fromCharCode((n % 26) + 65) + col;
    n = Math.floor(n / 26) - 1;
  }
  return col;
}

const CONTENT_TYPES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

const RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

const WORKBOOK_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="DailyPlan V2" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

const WORKBOOK_RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

// Styles: 0=default bordered, 1=header (#0284C7 bold white), 2=completed (#DCFCE7), 3=schedule (#E0F2FE)
const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="5">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0284C7"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDCFCE7"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE0F2FE"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="4">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
  </cellXfs>
</styleSheet>`;

export function buildTasksWorksheetXml(
  tasks: GridTask[],
  categories: Category[] = [],
  areas: Area[] = []
): string {
  const toRow = taskValues(categories, areas);
  const validTasks = tasks.filter(t => t && typeof t.title === 'string' && t.title.trim().length > 0);
  const colWidths = headers.map(h => Math.max(10, h.length + 4));

  const rowsXml: string[] = [];
  // Header Row
  const headerCells = headers
    .map((h, ci) => `<c r="${colIndexToLetter(ci)}1" t="inlineStr" s="1"><is><t>${escapeXml(h)}</t></is></c>`)
    .join('');
  rowsXml.push(`<row r="1" ht="24" customHeight="1">${headerCells}</row>`);

  validTasks.forEach((task, rIdx) => {
    const rowNum = rIdx + 2;
    const values = toRow(task);
    const styleIdx = task.isCompleted ? 2 : task.isFromSchedule ? 3 : 0;
    const cellsXml = values
      .map((val, ci) => {
        const displayLen = val.length + 3;
        if (displayLen > colWidths[ci]) colWidths[ci] = Math.min(54, displayLen);
        return `<c r="${colIndexToLetter(ci)}${rowNum}" t="inlineStr" s="${styleIdx}"><is><t xml:space="preserve">${escapeXml(val)}</t></is></c>`;
      })
      .join('');
    rowsXml.push(`<row r="${rowNum}" ht="20" customHeight="1">${cellsXml}</row>`);
  });

  const colsXml = colWidths
    .map((w, ci) => `<col min="${ci + 1}" max="${ci + 1}" width="${w}" customWidth="1"/>`)
    .join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml.join('')}</sheetData>
</worksheet>`;
}

/**
 * Generates an OpenXML .xlsx spreadsheet binary (Uint8Array) directly in TypeScript.
 */
export function exportTasksToXlsxBytes(
  tasks: GridTask[],
  categories: Category[] = [],
  areas: Area[] = []
): Uint8Array {
  const sheetXml = buildTasksWorksheetXml(tasks, categories, areas);
  return buildZipStore([
    { name: '[Content_Types].xml', data: UTF8.encode(CONTENT_TYPES_XML) },
    { name: '_rels/.rels', data: UTF8.encode(RELS_XML) },
    { name: 'xl/workbook.xml', data: UTF8.encode(WORKBOOK_XML) },
    { name: 'xl/_rels/workbook.xml.rels', data: UTF8.encode(WORKBOOK_RELS_XML) },
    { name: 'xl/styles.xml', data: UTF8.encode(STYLES_XML) },
    { name: 'xl/worksheets/sheet1.xml', data: UTF8.encode(sheetXml) },
  ]);
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}
