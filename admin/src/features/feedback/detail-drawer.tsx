import { __, sprintf } from '@wordpress/i18n';
import type { AdminFeedback } from '../../api/admin-gateway';
import type { FeedbackDetail } from '../../api/detail-gateway';
import { createReply, fetchFeedbackDetail } from '../../api/detail-gateway';
import { Button } from '../../components/ui/button';
import { getDetailDrawerFields, getDetailDrawerSections, getMentionProvider } from './detail-drawer-extensions';
import { imageAttachments } from './image-attachments';
import { formatDue, issueTypeLabel, pageLabel, PRIORITY_LABELS, siteUrl, statusLabel, userName } from '../../lib/labels';
import { canTriage } from '../../lib/access';
import { useFocusTrap } from '../../lib/use-focus-trap';
import { renderMarkdown } from '../../lib/markdown/render';
import { insertMention, mentionAt, type MentionAt, type MentionCandidate } from '../../lib/mentions';
import './detail-drawer.scss';

export interface AssignmentChanges {
  assignee?: number | null;
  dueDate?: string | null;
}

export interface DetailDrawerProps {
  item: AdminFeedback;
  onClose: () => void;
  onChangeAssignment: (item: AdminFeedback, changes: AssignmentChanges) => Promise<void>;
  assignmentPending: boolean;
  /** Restore-to-workflow action (PATCH status→open); only wired when archived. */
  onRestore: (item: AdminFeedback) => void;
  restorePending: boolean;
  onReplied: () => void;
}

export function DetailDrawer({ item, onClose, onChangeAssignment, assignmentPending, onRestore, restorePending, onReplied }: DetailDrawerProps): JSX.Element {
  const { useEffect, useRef, useState } = window.wp.element;
  const triage = canTriage();
  const [detail, setDetail] = useState<FeedbackDetail | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const trapRef = useFocusTrap<HTMLElement>();
  // The parent passes a fresh arrow every render; read it through a ref so
  // the Escape listener is registered once, not on every render.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const controller = new AbortController();
    fetchFeedbackDetail(item.uuid, controller.signal)
      .then(setDetail)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : __('Failed to fetch details.', 'vifee-visual-feedback'));
        }
      });
    return () => controller.abort();
  }, [item.uuid, version]);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current();
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, []);

  return (
    <aside className="vifee-detail" role="dialog" aria-modal="true" aria-labelledby="vifee-detail-title">
      <div className="vifee-detail__backdrop" onClick={onClose} />
      <div className="vifee-detail__panel" ref={trapRef} tabIndex={-1}>
        <header>
          <span className="vifee-detail__eyebrow">{__('Feedback details', 'vifee-visual-feedback')}</span>
          <button type="button" onClick={onClose} aria-label={__('Close details', 'vifee-visual-feedback')}>
            ×
          </button>
        </header>

        {error && (
          <div className="notice notice-error inline" role="alert">
            <p>{error}</p>
          </div>
        )}

        {/* Single-column flow: original card → replies → images → key–value
        list → assignment → technical data → activity → full-width open-pin
        footer button. */}
        <div className="vifee-detail__original">
          <div className="vifee-detail__original-head">
            <h3 id="vifee-detail-title">{__('Original feedback', 'vifee-visual-feedback')}</h3>
            <div className="vifee-detail__original-author">
              <span className="vifee-detail__original-author-name">{item.author.displayName}</span>
              <time className="vifee-detail__original-author-date" dateTime={item.createdAt}>{date(item.createdAt)}</time>
            </div>
          </div>
          {/* Board items carry an excerpt; the full text arrives with the details. */}
          <div className="vifee-md" dangerouslySetInnerHTML={{ __html: renderMarkdown(detail?.feedback.content ?? item.content) }} />
        </div>

        {!detail && !error && <p role="status">{__('Loading details…', 'vifee-visual-feedback')}</p>}

        {detail && (
          <>
            <section className="vifee-detail__section">
              <h3>{detail.replies.length > 0 ? sprintf(__('Replies (%d)', 'vifee-visual-feedback'), detail.replies.length) : __('Replies', 'vifee-visual-feedback')}</h3>
              {detail.replies.length > 0 && (
                <ol className="vifee-detail__replies">
                  {detail.replies.map((reply) => (
                    <li key={reply.uuid} className="vifee-detail__reply">
                      <div className="vifee-detail__reply-head">
                        <strong>{reply.author.displayName}</strong>
                        <time dateTime={reply.createdAt}>{date(reply.createdAt)}</time>
                      </div>
                      <div className="vifee-detail__reply-body">
                        <div className="vifee-md" dangerouslySetInnerHTML={{ __html: renderMarkdown(reply.content) }} />
                        <AttachmentGrid items={reply.attachments} />
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              <ReplyForm
                uuid={item.uuid}
                onPosted={() => {
                  setVersion((current) => current + 1);
                  onReplied();
                }}
              />
            </section>

            <section className="vifee-detail__section">
              <h3>{__('Images', 'vifee-visual-feedback')}</h3>
              <AttachmentGrid items={imageAttachments(detail.attachments)} empty={__('No images attached to this feedback.', 'vifee-visual-feedback')} />
            </section>

            {getDetailDrawerSections(item, detail).map((section) => (
              <section className="vifee-detail__section" key={section.key}>
                {section.render()}
              </section>
            ))}
          </>
        )}

        <dl className="vifee-detail__kv">
          <div>
            <dt>{__('Status', 'vifee-visual-feedback')}</dt>
            <dd>{statusLabel(item.status)}</dd>
          </div>
          <div>
            <dt>{__('Priority', 'vifee-visual-feedback')}</dt>
            <dd>{PRIORITY_LABELS[item.priority]}</dd>
          </div>
          <div>
            <dt>{__('Type', 'vifee-visual-feedback')}</dt>
            <dd>{item.issueType ? issueTypeLabel(item.issueType) : __('None', 'vifee-visual-feedback')}</dd>
          </div>
          {triage && (
            <>
              <div>
                <dt>{__('Assignee', 'vifee-visual-feedback')}</dt>
                <dd>{item.assigneeId !== null ? userName(item.assigneeId) : __('Unassigned', 'vifee-visual-feedback')}</dd>
              </div>
              <div>
                <dt>{__('Due', 'vifee-visual-feedback')}</dt>
                <dd>{item.dueDateLocalDay ? formatDue(item.dueDateLocalDay) : __('No due date', 'vifee-visual-feedback')}</dd>
              </div>
            </>
          )}
          <div>
            <dt>{__('Page', 'vifee-visual-feedback')}</dt>
            <dd>{pageLabel(item.page.canonicalUrl)}</dd>
          </div>
          {getDetailDrawerFields(item).map((field) => (
            <div key={field.key}>
              <dt>{field.label}</dt>
              <dd>{field.render()}</dd>
            </div>
          ))}
        </dl>

        {/* Restore rides on the list item's own status, so it renders even
            while the detail request is still in flight or failed — directly
            under the key–value list that shows its Archived status. */}
        {item.status === 'archived' && (
          <Button
            variant="primary"
            className="vifee-detail__restore"
            disabled={restorePending}
            onClick={() => onRestore(item)}
          >
            {__('Restore', 'vifee-visual-feedback')}
          </Button>
        )}

        {triage && (
        <section className="vifee-detail__section">
          <h3>{__('Assignment', 'vifee-visual-feedback')}</h3>
          <div className="vifee-detail__assignment">
            <label>
              <span>{__('Assignee', 'vifee-visual-feedback')}</span>
              {/* Mirrors the card/filters convention: a bare wrapping <label>
                  computes a polluted accessible name, so the select carries an
                  explicit aria-label. */}
              <select
                aria-label={__('Assignee', 'vifee-visual-feedback')}
                value={item.assigneeId ?? 0}
                disabled={assignmentPending}
                onChange={(event) =>
                  onChangeAssignment(item, { assignee: Number((event.currentTarget as HTMLSelectElement).value) })
                }
              >
                <option value={0}>{__('Unassigned', 'vifee-visual-feedback')}</option>
                {window.vifeeAdminConfig.users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{__('Due date', 'vifee-visual-feedback')}</span>
              <input
                type="date"
                aria-label={__('Due date', 'vifee-visual-feedback')}
                value={item.dueDateLocalDay ?? ''}
                disabled={assignmentPending}
                onChange={(event) => onChangeAssignment(item, { dueDate: (event.currentTarget as HTMLInputElement).value })}
              />
            </label>
          </div>
        </section>
        )}

        {detail && (
          <>
            <section className="vifee-detail__section">
              <h3>{__('Technical data', 'vifee-visual-feedback')}</h3>
              <dl>
                {Object.entries(detail.feedback.metadata ?? {}).map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="vifee-detail__section">
              <h3>{__('Activity', 'vifee-visual-feedback')}</h3>
              {detail.activity.length ? (
                <ol className="vifee-detail__activity">
                  {detail.activity.map((entry, idx) => {
                    const meta = activityMeta(entry);
                    return (
                      <li key={idx}>
                        <span className="vifee-detail__activity-label">
                          <strong>{activityLabel(entry.eventType, entry.payload)}</strong>
                          {meta && <span className="vifee-detail__activity-meta"> · {meta}</span>}
                        </span>
                        <time dateTime={entry.createdAt}>{date(entry.createdAt)}</time>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p>{__('No recorded activity.', 'vifee-visual-feedback')}</p>
              )}
            </section>

            {item.status !== 'archived' && siteUrl(detail.openUrl) && (
              <a className="button button-primary vifee-detail__open-btn" href={siteUrl(detail.openUrl)} target="_blank" rel="noreferrer">
                {__('Open pin on the page', 'vifee-visual-feedback')}
              </a>
            )}
          </>
        )}
      </div>
    </aside>
  );
}

function AttachmentGrid({
  items,
  empty = '',
}: {
  items: FeedbackDetail['attachments'];
  empty?: string;
}): JSX.Element {
  if (!items.length) return <>{empty && <p>{empty}</p>}</>;
  return (
    <ul className="vifee-detail__attachments">
      {items.map((attachment) => (
        <AttachmentThumb key={attachment.uuid} attachment={attachment} />
      ))}
    </ul>
  );
}

// The REST endpoint requires cookie-auth requests to carry a WP nonce (WordPress
// core enforces this for ANY method, not just mutations), which a plain <img src>
// or <a href> pointing straight at the REST URL cannot provide — that always came
// back as a 401 rest_forbidden / broken image. Fetching through window.wp.apiFetch
// (which attaches the nonce automatically) with `parse: false` returns the raw
// Response so the bytes can be read as a Blob and shown via an object URL instead.
function AttachmentThumb({ attachment }: { attachment: FeedbackDetail['attachments'][number] }): JSX.Element {
  const { useEffect, useState } = window.wp.element;
  const [source, setSource] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    window.wp
      .apiFetch<Response>({ url: attachment.downloadUrl, parse: false })
      .then((response) => response.blob())
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setSource(objectUrl);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attachment.downloadUrl]);

  return (
    <li>
      {failed ? (
        <span className="vifee-detail__attachment-loading">{__('Could not load the image.', 'vifee-visual-feedback')}</span>
      ) : source ? (
        <a href={source} target="_blank" rel="noreferrer">
          <img src={source} alt={__('Attached screenshot', 'vifee-visual-feedback')} loading="lazy" />
          <span>
            {attachment.width}×{attachment.height}
          </span>
        </a>
      ) : (
        <span className="vifee-detail__attachment-loading">{__('Loading image…', 'vifee-visual-feedback')}</span>
      )}
    </li>
  );
}

function date(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function activityLabel(value: string, payload?: Record<string, unknown>): string {
  return (
    ({
      created: __('Feedback created', 'vifee-visual-feedback'),
      content_updated: __('Comment edited', 'vifee-visual-feedback'),
      status_changed: __('Status changed', 'vifee-visual-feedback'),
      priority_changed: __('Priority changed', 'vifee-visual-feedback'),
      issue_type_changed: __('Issue type changed', 'vifee-visual-feedback'),
      assignee_changed: __('Assignee changed', 'vifee-visual-feedback'),
      due_date_changed: __('Due date changed', 'vifee-visual-feedback'),
      reply_created: __('Reply posted', 'vifee-visual-feedback'),
      reply_deleted: __('Reply deleted', 'vifee-visual-feedback'),
      attachment_added: __('Screenshot attached', 'vifee-visual-feedback'),
      deleted: __('Feedback deleted', 'vifee-visual-feedback'),
      archived: __('Archived', 'vifee-visual-feedback'),
    } as Record<string, string>)[value] ?? (typeof payload?.label === 'string' ? payload.label : value)
  );
}

// This activity-log entry only carries the raw UTC due-date stamp — no
// site-tz calendar day is available here (unlike FeedbackItem's
// dueDateLocalDay), and the browser has no way to derive one without
// knowing the site's timezone. Kept as its pre-existing UTC-instant
// interpretation rather than passed through formatDue() (which now
// expects a calendar-day string, not an instant) — fixing this properly
// needs a backend change to the activity payload, out of scope here.
function formatDueInstant(dueDateUtc: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(dueDateUtc));
}

// Assignment events carry their target in payload.to: a WP user id for
// assignee changes (null = cleared) and a UTC due-date stamp (null = cleared).
function activityMeta(entry: FeedbackDetail['activity'][number]): string {
  const to = entry.payload?.to;
  if (entry.eventType === 'assignee_changed') {
    return typeof to === 'number' ? userName(to) : __('Unassigned', 'vifee-visual-feedback');
  }
  if (entry.eventType === 'due_date_changed') {
    return typeof to === 'string' ? formatDueInstant(to) : __('No due date', 'vifee-visual-feedback');
  }
  return typeof entry.payload?.detail === 'string' ? entry.payload.detail : '';
}

function ReplyForm({ uuid, onPosted }: { uuid: string; onPosted: () => void }): JSX.Element {
  const { useEffect, useRef, useState } = window.wp.element;
  const [content, setContent] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const field = useRef<HTMLTextAreaElement | null>(null);
  const [mention, setMention] = useState<MentionAt | null>(null);
  const [people, setPeople] = useState<MentionCandidate[]>([]);
  const [active, setActive] = useState(0);
  const provider = getMentionProvider();
  const listId = `vifee-mentions-${uuid}`;
  const suggesting = mention !== null && people.length > 0;

  useEffect(() => {
    if (!provider || !mention) {
      setPeople([]);
      return;
    }
    let live = true;
    const timer = window.setTimeout(() => {
      provider(mention.query, { feedbackUuid: uuid })
        .then((found) => {
          if (!live) return;
          setPeople(found.slice(0, 8));
          setActive(0);
        })
        .catch(() => live && setPeople([]));
    }, 150);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [mention?.start, mention?.query, uuid]);

  const track = (target: HTMLTextAreaElement) => setMention(provider ? mentionAt(target.value, target.selectionStart) : null);

  const choose = (person: MentionCandidate) => {
    const textarea = field.current;
    if (!textarea || !mention) return;
    const next = insertMention(content, textarea.selectionStart, mention, person);
    setContent(next.text);
    setMention(null);
    window.requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(next.caret, next.caret);
    });
  };

  const submit = () => {
    const text = content.trim();
    if (text === '' || pending) return;
    setPending(true);
    setError('');
    createReply(uuid, text)
      .then(() => {
        setContent('');
        onPosted();
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : __('Failed to post the reply.', 'vifee-visual-feedback')))
      .finally(() => setPending(false));
  };

  return (
    <form
      className="vifee-detail__reply-form"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label className="screen-reader-text" htmlFor={`vifee-reply-${uuid}`}>
        {__('Reply', 'vifee-visual-feedback')}
      </label>
      <textarea
        ref={field}
        id={`vifee-reply-${uuid}`}
        rows={3}
        value={content}
        disabled={pending}
        placeholder={provider ? __('Write a reply… Markdown is supported, @ mentions a teammate.', 'vifee-visual-feedback') : __('Write a reply… Markdown is supported.', 'vifee-visual-feedback')}
        aria-autocomplete={provider ? 'list' : undefined}
        aria-controls={suggesting ? listId : undefined}
        aria-expanded={provider ? suggesting : undefined}
        aria-activedescendant={suggesting ? `${listId}-${active}` : undefined}
        onChange={(event) => {
          setContent(event.target.value);
          track(event.target);
        }}
        onSelect={(event) => track(event.currentTarget)}
        onBlur={() => setMention(null)}
        onKeyDown={(event) => {
          if (suggesting) {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              setActive((active + (event.key === 'ArrowDown' ? 1 : people.length - 1)) % people.length);
              return;
            }
            if (event.key === 'Enter' || event.key === 'Tab') {
              event.preventDefault();
              choose(people[active]);
              return;
            }
            if (event.key === 'Escape') {
              // Closes the list, not the drawer.
              event.preventDefault();
              event.stopPropagation();
              setMention(null);
              return;
            }
          }
          if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            submit();
          }
        }}
      />
      {suggesting && (
        <ul id={listId} className="vifee-detail__mentions" role="listbox" aria-label={__('People', 'vifee-visual-feedback')}>
          {people.map((person, index) => (
            <li
              key={person.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              className={index === active ? 'is-active' : undefined}
              onMouseDown={(event) => {
                // Keeps the focus (and the caret) in the field.
                event.preventDefault();
                choose(person);
              }}
            >
              {person.label}
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p className="vifee-detail__reply-error" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={pending || content.trim() === ''}>
        {pending ? __('Posting…', 'vifee-visual-feedback') : __('Reply', 'vifee-visual-feedback')}
      </Button>
    </form>
  );
}
