import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { colorVars } from '../../domain/colors';
import { addDays, addMin, hm, sameDay } from '../../domain/dates';
import { countTasks, toggleTaskLine } from '../../domain/markdown/tasks';
import { parseRule } from '../../domain/recurrence';
import type { Task } from '../../domain/types';
import { fmtDate, fmtDuration, t } from '../../i18n';
import { planner, usePlanner } from '../../state/planner';
import { Dialog } from '../common/Dialog';
import { Icon } from '../common/Icon';
import { LabelTag } from '../common/LabelTag';
import { isTyping, shortcutKey } from '../common/keys';
import { deleteTask, repeats } from './recurring';
import { remindersText } from './reminderText';
import { describeRepeat } from './repeatText';
import { TagChip } from '../common/TagChip';
import { MarkdownView } from '../markdown/MarkdownView';

// CodeMirror loads with the first notes shown.
const MarkdownEditor = lazy(() => import('../markdown/MarkdownEditor'));

const DATE: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };

const duration = (t0: Date, t1: Date) => fmtDuration(Math.round((t1.getTime() - t0.getTime()) / 60000));

/** "Wednesday, October 21 · 09:30 – 11:00 · 1h 30m", or the all-day / multi-day equivalents. */
function whenText(task: Task): string {
  if (task.allDay) {
    const last = addDays(task.end, -1);
    const days = sameDay(task.start, last) ? fmtDate(task.start, DATE) : `${fmtDate(task.start, DATE)} – ${fmtDate(last, DATE)}`;
    return `${days} · ${t('modal.allDay')}`;
  }
  const len = duration(task.start, task.end);
  // An end at midnight still belongs to the start day.
  if (sameDay(task.start, addMin(task.end, -1))) return `${fmtDate(task.start, DATE)} · ${hm(task.start)} – ${hm(task.end)} · ${len}`;
  return `${fmtDate(task.start, DATE)} ${hm(task.start)} – ${fmtDate(task.end, DATE)} ${hm(task.end)} · ${len}`;
}

/** Notes typed in the view are saved this long after typing stops (or on leaving them), not per key. */
const SAVE_MS = 1500;

/**
 * The read view of a task: big title, when, label, checklist progress and its notes. The notes
 * are read-only (checkboxes still tick) until Edit, which makes them editable in place; "Edit
 * details" opens the full form (`onEdit`).
 */
export function TaskView({ id, onClose, onEdit }: { id: string; onClose: () => void; onEdit: () => void }) {
  usePlanner();
  const task = planner.find(id);
  const [editing, setEditing] = useState(false);

  // The notes as typed. A change from elsewhere (another device, a tick in the sidebar) is taken
  // in only while nothing typed here is waiting to be saved.
  const [draft, setDraft] = useState(task?.description ?? '');
  const [base, setBase] = useState(task?.description ?? '');
  if (task && task.description !== base) {
    if (draft === base) setDraft(task.description);
    setBase(task.description);
  }
  const pending = useRef<{ text: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const flush = useCallback(() => {
    const p = pending.current;
    if (!p) return;
    clearTimeout(p.timer);
    pending.current = null;
    const cur = planner.find(id);
    if (cur && cur.description !== p.text) void planner.patch(id, { description: p.text });
  }, [id]);
  // Closing the view saves what's waiting.
  useEffect(() => flush, [flush]);
  const onNotes = (text: string) => {
    setDraft(text);
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = { text, timer: setTimeout(flush, SAVE_MS) };
  };
  /** A tick in the read-only notes is saved at once. */
  const tick = (text: string) => {
    onNotes(text);
    flush();
  };
  const startEditing = () => setEditing(true);
  const stopEditing = () => {
    flush();
    setEditing(false);
  };

  useEffect(() => {
    if (!task) onClose();
  }, [task, onClose]);

  // "Weekly on Thursday": an occurrence doesn't carry its series' rule, so look it up.
  const [repeatText, setRepeatText] = useState<{ id: string; text: string } | null>(null);
  const seriesKey = task && repeats(task) ? (task.seriesId ?? task.id) : null;
  useEffect(() => {
    const cur = seriesKey ? planner.find(id) : undefined;
    if (!cur) return;
    let live = true;
    void planner.seriesOf(cur).then((s) => live && s && setRepeatText({ id, text: describeRepeat(parseRule(s.recurrence), s.start) }));
    return () => {
      live = false;
    };
  }, [id, seriesKey]);
  if (!task) return null;

  const { t: total, d: done } = countTasks(draft);
  const pct = total ? Math.round((done / total) * 100) : 0;

  const onKeyDown = (e: KeyboardEvent) => {
    if (isTyping(e.target) || (e.target as Element).closest('a') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (shortcutKey(e.nativeEvent) === 'e') {
      e.preventDefault();
      if (editing) onEdit();
      else startEditing();
    } else if (e.key === 'Delete') {
      e.preventDefault();
      // The view closes by itself once the task is gone (and stays if a repeat question is cancelled).
      void deleteTask(task.id);
    }
  };

  return (
    <Dialog label={task.title} onRequestClose={onClose} className="tview">
      <div className={'tv' + (task.done ? ' isdone' : '')} style={colorVars(task.colorId) as CSSProperties} onKeyDown={onKeyDown}>
        <header className="tv-head">
          <div className="tv-bar">
            {task.label && <LabelTag label={task.label} />}
            {task.tags?.map((tag) => <TagChip key={tag} tag={tag} />)}
            {task.done && (
              <span className="tv-donetag">
                <Icon name="check" size={13} />
                {t('modal.done')}
              </span>
            )}
            <span className="sp" />
            <button type="button" className="iconbtn" aria-label={t('tv.allDetails')} title={t('tv.allDetails')} onClick={onEdit}>
              <Icon name="edit" />
            </button>
            <button type="button" className="iconbtn tv-extra" aria-label={t('menu.duplicate')} title={t('menu.duplicate')} onClick={() => planner.duplicate(task.id)}>
              <Icon name="duplicate" />
            </button>
            <button type="button" className="iconbtn tv-extra" aria-label={t('menu.copy')} title={t('menu.copy')} onClick={() => planner.copy(task.id)}>
              <Icon name="copy" />
            </button>
            <button
              type="button"
              className="iconbtn danger"
              aria-label={t('menu.delete')}
              title={t('menu.delete')}
              onClick={() => void deleteTask(task.id)}
            >
              <Icon name="trash" />
            </button>
            <button type="button" className="iconbtn" aria-label={t('modal.close')} title={t('modal.close')} onClick={onClose}>
              <Icon name="x" />
            </button>
          </div>
          <h2 className="tv-title">{task.title}</h2>
          <p className="tv-when">
            <Icon name="clock" size={16} />
            {whenText(task)}
          </p>
          {repeatText?.id === id && (
            <p className="tv-when tv-repeat">
              <Icon name="repeat" size={16} />
              {repeatText.text}
            </p>
          )}
          {task.reminders && (
            <p className="tv-when tv-repeat">
              <Icon name="bell" size={16} />
              {remindersText(task.reminders, task.allDay)}
            </p>
          )}
        </header>

        <div className="tv-body">
          {total > 0 && (
            <div className="tv-progress">
              <div className="tv-progress-row">
                <span>{t('panel.steps', { done, total })}</span>
                <span>{pct}%</span>
              </div>
              <div className="pbar" role="progressbar" aria-label={t('panel.progressLabel')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
                <i style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}
          <div
            className={'tv-notes' + (editing ? ' editing' : '')}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) flush();
            }}
          >
            {editing ? (
              <Suspense fallback={<div className="mdedit" />}>
                <MarkdownEditor value={draft} onChange={onNotes} autoFocus />
              </Suspense>
            ) : draft.trim() ? (
              <MarkdownView source={draft} onToggle={(line) => tick(toggleTaskLine(draft, line))} onCheck={tick} />
            ) : (
              <button type="button" className="tv-nonotes" onClick={startEditing}>
                {t('tv.noNotes')}
              </button>
            )}
          </div>
        </div>

        <footer className="tv-foot">
          {editing ? (
            <>
              <button type="button" className="btn" onClick={stopEditing}>
                <Icon name="check" size={16} />
                {t('set.done')}
              </button>
              <button type="button" className="btn ghost" onClick={onEdit}>
                {t('tv.allDetails')}
              </button>
            </>
          ) : (
            <button type="button" className="btn ghost" title={`${t('menu.edit')} (E)`} onClick={startEditing}>
              <Icon name="edit" size={16} />
              {t('menu.edit')}
            </button>
          )}
          <span className="sp" />
          <button type="button" className={'btn' + (task.done ? '' : ' primary')} onClick={() => void planner.toggleDone(task.id)}>
            <Icon name={task.done ? 'x' : 'check'} size={16} />
            {t(task.done ? 'menu.markUndone' : 'panel.markDone')}
          </button>
        </footer>
      </div>
    </Dialog>
  );
}
