import { lazy, Suspense } from 'react';
import { countTasks } from '../../domain/markdown/tasks';
import { t as tr } from '../../i18n';

// CodeMirror is only needed once notes are shown.
const MarkdownEditor = lazy(() => import('../markdown/MarkdownEditor'));

/**
 * A task's notes, written in one place with Obsidian-style live preview: markdown shows
 * formatted as you type (headings, checklists you can tick, tables…), and its markup only
 * appears where the cursor is. Shows the checklist's progress.
 */
export function NotesEditor({ value, onChange, bare }: { value: string; onChange: (value: string) => void; bare?: boolean }) {
  const { t, d } = countTasks(value);
  return (
    <div className={'notes' + (bare ? ' bare' : '')}>
      <div className="notes-head">
        <span className="notes-title">{tr('notes.title')}</span>
        {t > 0 && (
          <div className="prog" aria-label={tr('modal.checklistProgress', { done: d, total: t })}>
            <span>
              <i style={{ width: `${Math.round((d / t) * 100)}%` }} />
            </span>
            {tr('modal.doneCount', { done: d, total: t })}
          </div>
        )}
      </div>
      <Suspense fallback={<div className="mdedit" />}>
        <MarkdownEditor value={value} onChange={onChange} />
      </Suspense>
    </div>
  );
}
