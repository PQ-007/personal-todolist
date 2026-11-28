import { describe, expect, it } from 'vitest';
import { parseMarkdown, splitRow } from '../src/domain/markdown/parse';
import { addTableColumn, addTableRow, deleteTableColumn, deleteTableRow, insertTable, moveTableRow, setTableCell } from '../src/domain/markdown/tables';

const md = ['Before', '', '| Item | Qty | ✓ |', '| --- | :-: | :-: |', '| Rice | 1 | [ ] |', '| Eggs | 10 | [x] |', '| Tea |  | [ ] |', '', '- [ ] after'].join('\n');

describe('markdown tables', () => {
  it('parses header, alignment and rows with their lines', () => {
    const table = parseMarkdown(md).find((b) => b.t === 'table');
    expect(table).toBeDefined();
    if (table?.t !== 'table') return;
    expect(table.head.raw).toEqual(['Item', 'Qty', '✓']);
    expect(table.align).toEqual([null, 'center', 'center']);
    expect(table.rows.map((r) => [r.line, r.raw])).toEqual([
      [4, ['Rice', '1', '[ ]']],
      [5, ['Eggs', '10', '[x]']],
      [6, ['Tea', '', '[ ]']],
    ]);
    // The list after the table is still a list.
    expect(parseMarkdown(md).at(-1)?.t).toBe('list');
  });

  it('keeps escaped pipes inside a cell', () => {
    expect(splitRow('| a \\| b | c |')).toEqual(['a \\| b', 'c']);
  });

  it('does not take a horizontal rule for a table', () => {
    expect(parseMarkdown('a | b\n---').some((b) => b.t === 'table')).toBe(false);
  });

  it('moves rows before and after others', () => {
    const lines = (s: string) => s.split('\n').slice(4, 7);
    expect(lines(moveTableRow(md, 6, 4, 'before'))).toEqual(['| Tea |  | [ ] |', '| Rice | 1 | [ ] |', '| Eggs | 10 | [x] |']);
    expect(lines(moveTableRow(md, 4, 6, 'after'))).toEqual(['| Eggs | 10 | [x] |', '| Tea |  | [ ] |', '| Rice | 1 | [ ] |']);
  });

  it('edits a cell, escaping pipes', () => {
    expect(setTableCell(md, 6, 1, '2 | packs').split('\n')[6]).toBe('| Tea | 2 \\| packs | [ ] |');
    expect(setTableCell(md, 5, 2, '[ ]').split('\n')[5]).toBe('| Eggs | 10 | [ ] |');
  });

  it('adds and deletes rows', () => {
    const added = addTableRow(md, 6, 3);
    expect(added.split('\n')[7]).toBe('|  |  |  |');
    expect(deleteTableRow(added, 7)).toBe(md);
  });

  it('inserts a starter table as its own block with the caret in the first cell', () => {
    const doc = 'Notes';
    const e = insertTable(doc, 2, 'Item', 'Notes');
    const out = doc.slice(0, e.from) + e.text + doc.slice(e.to);
    expect(out).toBe('Notes\n\n| Item | Notes |\n| --- | --- |\n|  |  |\n|  |  |\n\n');
    expect(out.slice(e.caret - 2, e.caret)).toBe('| ');
    expect(parseMarkdown(out).some((b) => b.t === 'table')).toBe(true);
  });

  it('adds and deletes columns, keeping at least one', () => {
    const table = '| A | B |\n| --- | :-: |\n| 1 | 2 |';
    const wider = addTableColumn(table, 'C');
    expect(wider).toBe('| A | B | C |\n| --- | :-: | --- |\n| 1 | 2 |  |');
    expect(deleteTableColumn(wider, 0)).toBe('| B | C |\n| :-: | --- |\n| 2 |  |');
    expect(deleteTableColumn('| A |\n| --- |\n| 1 |', 0)).toBe('| A |\n| --- |\n| 1 |');
  });
});
