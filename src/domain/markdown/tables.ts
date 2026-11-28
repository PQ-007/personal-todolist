import type { Edit } from '../editing';
import { splitLines, splitRow } from './parse';

/** A cell as the user typed it, made safe for a row: pipes escaped, kept on one line. */
export const escapeCell = (text: string) => text.replace(/\r?\n/g, ' ').replace(/(^|[^\\])\|/g, '$1\\|').trim();

/** A table row from cells as written (pipes already escaped). */
export const formatRow = (raw: string[]) => `| ${raw.join(' | ')} |`;

/** Sets the cell in column `col` of the table row on line `line` to `text` (as typed). */
export function setTableCell(md: string, line: number, col: number, text: string): string {
  const lines = splitLines(md);
  const ln = lines[line];
  if (ln == null || !ln.includes('|')) return md;
  const raw = splitRow(ln);
  while (raw.length <= col) raw.push('');
  raw[col] = escapeCell(text);
  lines[line] = formatRow(raw);
  return lines.join('\n');
}

/** Moves the row on line `from` before or after the row on line `to` (rows of one table). */
export function moveTableRow(md: string, from: number, to: number, place: 'before' | 'after'): string {
  const lines = splitLines(md);
  if (from === to || lines[from] == null || lines[to] == null) return md;
  const [row] = lines.splice(from, 1);
  let at = place === 'before' ? to : to + 1;
  if (at > from) at--;
  lines.splice(at, 0, row!);
  return lines.join('\n');
}

/** Adds an empty row of `cols` cells after line `after` (the separator line adds a first row). */
export function addTableRow(md: string, after: number, cols: number): string {
  const lines = splitLines(md);
  lines.splice(after + 1, 0, formatRow(Array.from({ length: cols }, () => '')));
  return lines.join('\n');
}

export function deleteTableRow(md: string, line: number): string {
  const lines = splitLines(md);
  if (lines[line] == null) return md;
  lines.splice(line, 1);
  return lines.join('\n');
}

/** A starter table with two named columns and two empty rows. */
export const starterTable = (col1: string, col2: string) => [formatRow([col1, col2]), '| --- | --- |', formatRow(['', '']), formatRow(['', ''])].join('\n');

/**
 * Inserts a starter table as its own block after the line at `pos` (blank lines around it as
 * needed), with the caret in its first empty cell.
 */
export function insertTable(doc: string, pos: number, col1: string, col2: string): Edit {
  const end = doc.indexOf('\n', pos) === -1 ? doc.length : doc.indexOf('\n', pos);
  const start = doc.lastIndexOf('\n', pos - 1) + 1;
  const lineEmpty = !doc.slice(start, end).trim();
  const before = lineEmpty ? (start > 0 && doc.slice(0, start).trim() && !doc.slice(0, start).endsWith('\n\n') ? '\n' : '') : '\n\n';
  const table = starterTable(col1, col2);
  const after = doc.slice(end).startsWith('\n\n') || end === doc.length ? '' : '\n';
  const text = before + table + after;
  const firstCell = before.length + table.indexOf('\n', table.indexOf('\n') + 1) + 3;
  return { from: end, to: end, text, caret: end + firstCell };
}
