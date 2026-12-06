import { zipBuffer } from '@visin/backend-core';

/** One cell of an exported table: text, a number, or nothing. */
export type Cell = string | number | null | undefined;

export interface Table {
  columns: string[];
  rows: Cell[][];
}

/**
 * Text a spreadsheet would run as a formula. A run's name is whatever its author typed, and a
 * CSV opened in Excel executes a cell that starts with one of these, so it is made inert with a
 * leading apostrophe, which is how a spreadsheet shows a cell as plain text.
 */
const FORMULA_START = /^[=+\-@\t\r]/;

const safeText = (value: string): string => (FORMULA_START.test(value) ? `'${value}` : value);

const csvField = (cell: Cell): string => {
  if (cell === null || cell === undefined) return '';
  const text = typeof cell === 'number' ? (Number.isFinite(cell) ? String(cell) : '') : safeText(cell);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const BOM = String.fromCharCode(0xfeff);

/**
 * RFC 4180, with a byte-order mark so Excel reads the UTF-8 as UTF-8 instead of guessing a
 * code page and mangling every accented name. A number is written as itself, never quoted,
 * so a spreadsheet keeps it a number.
 */
export const toCsv = ({ columns, rows }: Table): string =>
  `${BOM}${[columns, ...rows].map((row) => row.map(csvField).join(',')).join('\r\n')}\r\n`;

/** XML 1.0 forbids these control characters, and a workbook with one will not open. */
// oxlint-disable-next-line no-control-regex
const XML_FORBIDDEN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g;

const xml = (text: string): string =>
  text
    .replace(XML_FORBIDDEN, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** `A`, `B`, … `Z`, `AA` — a spreadsheet's column letters. */
const columnName = (index: number): string => {
  let name = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
};

const sheetCell = (cell: Cell, row: number, column: number): string => {
  const ref = `${columnName(column)}${row}`;
  if (cell === null || cell === undefined || (typeof cell === 'number' && !Number.isFinite(cell))) return '';
  // Text is an inline string, which a spreadsheet never evaluates, so no formula guard is needed here.
  return typeof cell === 'number'
    ? `<c r="${ref}"><v>${cell}</v></c>`
    : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xml(cell)}</t></is></c>`;
};

const worksheet = ({ columns, rows }: Table): string => {
  const lines = [columns, ...rows].map(
    (row, r) => `<row r="${r + 1}">${row.map((cell, c) => sheetCell(cell, r + 1, c)).join('')}</row>`
  );
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    `<sheetData>${lines.join('')}</sheetData></worksheet>`
  );
};

/** A one-sheet workbook with a frozen header row; text stays text and numbers stay numbers. */
export function toXlsx(table: Table, sheetName = 'Comparison'): Buffer {
  const name =
    sheetName
      .replace(XML_FORBIDDEN, '')
      .replace(/[\\/?*[\]:]/g, ' ')
      .trim()
      .slice(0, 31)
      .replace(/^'+|'+$/g, '')
      .trim() || 'Comparison';
  const file = (name: string, data: string) => ({ name, data });
  const header = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipBuffer([
    file(
      '[Content_Types].xml',
      `${header}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'
    ),
    file(
      '_rels/.rels',
      `${header}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'
    ),
    file(
      'xl/workbook.xml',
      `${header}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
        `<sheets><sheet name="${xml(name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`
    ),
    file(
      'xl/_rels/workbook.xml.rels',
      `${header}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'
    ),
    file('xl/worksheets/sheet1.xml', worksheet(table))
  ]);
}
