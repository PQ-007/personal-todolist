import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { applyDateHint, parseDateHint } from '../../domain/dateHint';
import { DEFAULT_MINUTES, LENGTHS } from '../../domain/stack';
import { isMultiDay, rangeFromForm, type WhenForm } from '../../domain/when';
import { t as tr } from '../../i18n';
import { planner, type Template } from '../../state/planner';
import { confirmDialog } from '../common/confirm';
import { Dialog } from '../common/Dialog';
import { isImeKey } from '../common/ime';
import { DateHintBar } from './DateHintBar';
import { initialDraft, withTemplate, type Draft, type ModalTarget } from './draft';
import { LabelPicker } from './LabelPicker';
import { NotesEditor } from './NotesEditor';
import { deleteTask } from './recurring';
import { RepeatDialog } from './RepeatDialog';
import { saveDraft } from './saveDraft';
import { TaskHead } from './TaskHead';
import { ReminderSelect, RepeatSelect, RepeatUntil, TodoLength } from './TaskOptions';
import { TemplateButton } from './TemplateButton';
import { TemplateChip, TemplateStep } from './TemplateStep';
import { useRepeat } from './useRepeat';
import { WhenRow } from './WhenRow';

export type { ModalTarget } from './draft';

/** The to-do length nearest to `min`. */
const nearestLength = (min: number) => LENGTHS.reduce((a, b) => (Math.abs(b - min) < Math.abs(a - min) ? b : a));

/**
 * Adding or editing a task (or adding a to-do). Holds the form; its parts are in this folder,
 * saving is `saveDraft`. Closing with unsaved changes asks first.
 */
export function TaskModal({ target, onClose }: { target: ModalTarget; onClose: () => void }) {
  const [{ task, draft: start }] = useState(() => initialDraft(target, planner.find, planner.categoryColor));
  const [draft, setDraft] = useState<Draft>(start);
  const [dirty, setDirty] = useState(false);
  const [showEnd, setShowEnd] = useState(() => isMultiDay(start.when));
  const titleRef = useRef<HTMLInputElement>(null);
  const isNew = !task;
  // A new entry is either a calendar task or a to-do for the stack; one dialog adds both.
  const [todo, setTodo] = useState(target.kind === 'new' && !!target.todo);
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES);
  const repeat = useRepeat(task);
  const [customOpen, setCustomOpen] = useState(false);
  // "Gym tomorrow 7pm": a date in a new task's title is offered until dismissed.
  const [hintsOff, setHintsOff] = useState(false);
  const hint = isNew && !todo && !hintsOff ? parseDateHint(draft.title, new Date()) : null;
  const hintForm = hint && applyDateHint(draft.when, hint);
  // A new task starts by picking a template (or "Blank"); then the form.
  const [picking, setPicking] = useState(isNew);
  const [template, setTemplate] = useState<Template | null>(null);

  useEffect(() => {
    if (isNew && !picking) titleRef.current?.focus();
  }, [isNew, picking]);

  /** Starts over from `tpl`, keeping the time chosen so far. */
  const pickTemplate = (tpl: Template) => {
    setDraft((d) => withTemplate({ ...start, when: d.when }, tpl));
    if (tpl.minutes) setMinutes(nearestLength(tpl.minutes));
    setTemplate(tpl);
    setPicking(false);
    setDirty(true);
  };

  const change = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setDirty(true);
  };
  const changeWhen = (fn: (w: WhenForm) => WhenForm) => {
    setDraft((d) => ({ ...d, when: fn(d.when) }));
    setDirty(true);
  };

  const requestClose = () => {
    if (!dirty) return onClose();
    void confirmDialog({
      title: tr('confirm.discardTitle'),
      message: tr('confirm.discardBody'),
      confirmLabel: tr('confirm.discard'),
      cancelLabel: tr('confirm.keepEditing'),
      danger: true,
    }).then((ok) => ok && onClose());
  };

  const save = () =>
    saveDraft(
      // A date hint still showing is taken as meant.
      { task, draft: hint ? { ...draft, title: hint.title, when: applyDateHint(draft.when, hint) } : draft, todo, minutes, repeat },
      onClose,
      () => titleRef.current?.focus(),
    );

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !isImeKey(e) && !picking) {
      e.preventDefault();
      void save();
    }
  };

  const startAt = rangeFromForm(draft.when).start;
  const repeatFrom = Number.isNaN(startAt.getTime()) ? new Date() : startAt;

  return (
    <>
      {customOpen && (
        <RepeatDialog
          start={repeatFrom}
          initial={repeat.repeat}
          onDone={(r) => {
            repeat.setRepeat(r);
            setDirty(true);
            setCustomOpen(false);
          }}
          onCancel={() => setCustomOpen(false)}
        />
      )}
      {/* Picking a template keeps the usual size; the form itself gets the room of a big editor. */}
      <Dialog label={tr(isNew ? 'modal.new' : 'modal.details')} onRequestClose={requestClose} className={picking ? undefined : 'taskdlg'}>
        <div className="mwrap" onKeyDown={onKeyDown}>
          <TaskHead
            isNew={isNew}
            todo={todo}
            onTodo={setTodo}
            colorId={draft.colorId}
            onColor={(colorId) => change({ colorId })}
            done={draft.done}
            onDone={(done) => change({ done })}
            onClose={requestClose}
          />

          {picking ? (
            <TemplateStep onPick={pickTemplate} onBlank={() => setPicking(false)} />
          ) : (
            <>
              {/* Wide screens: title and notes on the left, the details in a column on the right. */}
              <div className="mbody">
                <div className="mtitlebox">
                  <input
                    ref={titleRef}
                    className="mtitle"
                    placeholder={tr('modal.titlePlaceholder')}
                    aria-label={tr('modal.title')}
                    value={draft.title}
                    autoComplete="off"
                    onChange={(e) => change({ title: e.target.value })}
                    onKeyDown={(e) => {
                      // Enter saves straight from the title (Ctrl/⌘+Enter is handled for the whole dialog).
                      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !isImeKey(e)) {
                        e.preventDefault();
                        void save();
                      }
                    }}
                  />

                  {isNew && <TemplateChip template={template} onChange={() => setPicking(true)} />}

                  {hint && hintForm && (
                    <DateHintBar
                      form={hintForm}
                      timed={!!hint.start}
                      onUse={() => {
                        change({ title: hint.title, when: hintForm });
                        titleRef.current?.focus();
                      }}
                      onIgnore={() => setHintsOff(true)}
                    />
                  )}
                </div>

                <aside className="mside">
                  {todo ? (
                    <TodoLength
                      minutes={minutes}
                      onChange={(m) => {
                        setMinutes(m);
                        setDirty(true);
                      }}
                    />
                  ) : (
                    <>
                      <section className="mfield">
                        <h3 className="mfield-label">{tr('modal.date')}</h3>
                        <WhenRow when={draft.when} onChange={changeWhen} showEnd={showEnd} onShowEnd={setShowEnd} />
                      </section>
                      <section className="mfield">
                        <h3 className="mfield-label">{tr('rep.label')}</h3>
                        <div className="mopts">
                          <RepeatSelect
                            repeat={repeat.repeat}
                            from={repeatFrom}
                            disabled={!repeat.ready}
                            onChange={(r) => {
                              repeat.setRepeat(r);
                              setDirty(true);
                            }}
                            onCustom={() => setCustomOpen(true)}
                          />
                          {repeat.ready && (
                            <RepeatUntil
                              repeat={repeat.repeat}
                              from={repeatFrom}
                              onChange={(r) => {
                                repeat.setRepeat(r);
                                setDirty(true);
                              }}
                            />
                          )}
                        </div>
                      </section>
                      <section className="mfield">
                        <h3 className="mfield-label">{tr('rem.label')}</h3>
                        <div className="mopts">
                          <ReminderSelect reminders={draft.reminders} allDay={draft.when.allDay} onChange={(reminders) => change({ reminders })} />
                        </div>
                      </section>
                    </>
                  )}

                  <section className="mfield">
                    <h3 className="mfield-label">{tr('label.field')}</h3>
                    {/* A category brings its color; the color can still be changed afterwards. */}
                    <LabelPicker value={draft.label} onChange={(label) => change({ label, colorId: planner.categoryColor(label) ?? draft.colorId })} />
                  </section>

                  <label className="mtags mfield">
                    <span className="mfield-label">{tr('tags.label')}</span>
                    <input
                      type="text"
                      value={draft.tagsText}
                      placeholder={tr('tags.placeholder')}
                      autoComplete="off"
                      spellCheck={false}
                      onChange={(e) => change({ tagsText: e.target.value })}
                    />
                  </label>
                </aside>

                <div className="mnotes">
                  <NotesEditor value={draft.description} onChange={(description) => change({ description })} />
                </div>
              </div>

              <div className="mfoot">
                <TemplateButton
                  draft={draft}
                  onApply={(tpl) => {
                    setDraft((d) => withTemplate(d, tpl));
                    if (tpl.minutes) setMinutes(nearestLength(tpl.minutes));
                    if (isNew) setTemplate(tpl);
                    setDirty(true);
                  }}
                />
                {task && (
                  <button type="button" className="btn danger ghost" onClick={() => void deleteTask(task.id, onClose)}>
                    {tr('modal.delete')}
                  </button>
                )}
                <span className="hint">{tr('modal.saveHint')}</span>
                <button type="button" className="btn" onClick={requestClose}>
                  {tr('modal.cancel')}
                </button>
                <button type="button" className="btn primary" onClick={() => void save()}>
                  {tr('modal.save')}
                </button>
              </div>
            </>
          )}
        </div>
      </Dialog>
    </>
  );
}
