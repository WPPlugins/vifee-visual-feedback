import { __ } from '@wordpress/i18n';
import type { ExportFilters, ExportFormat } from '../../api/export-gateway';
import { exportFeedback, isEmptyExport } from '../../api/export-gateway';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Checkbox } from '../../components/ui/checkbox';
import { EmptyState } from '../../components/ui/empty-state';
import { Input } from '../../components/ui/input';
import { useToast } from '../../components/ui/toast';
import { ISSUE_TYPE_OPTIONS, PRIORITY_LABELS, apiErrorMessage, issueTypeLabel, statusLabel } from '../../lib/labels';
import type { FeedbackIssueType, FeedbackPriority } from '../../api/admin-gateway';
import './export.scss';

interface SchemaLists {
  statuses: string[];
  priorities: string[];
  issueTypes: string[];
}

// Mirror of AdminPage's PHP-side fallback: reached only when the inline config
// predates this screen (e.g. a stale cached page), never in normal operation.
const FALLBACK_SCHEMAS: SchemaLists = {
  statuses: ['open', 'in_progress', 'verification', 'resolved', 'archived'],
  priorities: ['low', 'normal', 'high', 'urgent'],
  issueTypes: ISSUE_TYPE_OPTIONS.map((t) => t.value),
};

type SelectionGroup = 'status' | 'priority' | 'issueType';

const SELECTION_GROUPS: SelectionGroup[] = ['status', 'priority', 'issueType'];

type Selection = Record<SelectionGroup, string[]>;

function toggleValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];
}

/** Download path: object URL → temporary anchor click → revoke. */
function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/**
 * Export screen: filter checkboxes (workflow keys straight from the server
 * config), a date range and a format radio. Submitting streams the file via
 * the raw REST route; an empty result set is surfaced as state instead of a
 * confusing header-only download.
 */
export function ExportView(): JSX.Element {
  const { useState } = window.wp.element;
  const { notify } = useToast();
  const rawSchemas = window.vifeeAdminConfig.schemas;
  const schemas: SchemaLists = rawSchemas
    ? { statuses: rawSchemas.statuses.map((s) => s.key), priorities: rawSchemas.priorities, issueTypes: rawSchemas.issueTypes.map((t) => t.key) }
    : FALLBACK_SCHEMAS;
  // D5: sections start fully selected; the request always carries explicit
  // lists because an empty list server-side means "no filter".
  const [selection, setSelection] = useState<Selection>({
    status: [...schemas.statuses],
    priority: [...schemas.priorities],
    issueType: [...schemas.issueTypes],
  });
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [preparing, setPreparing] = useState(false);
  const [emptyResult, setEmptyResult] = useState(false);

  const toggleGroup = (group: SelectionGroup, value: string): void =>
    setSelection((current) => ({ ...current, [group]: toggleValue(current[group], value) }));

  // Tri-state select-all: all → none, none/partial → all. Indeterminate is a
  // displayed state only, never its own step in the cycle.
  const toggleAllGroup = (group: SelectionGroup): void =>
    setSelection((current) => {
      const schemaKey = { status: 'statuses', priority: 'priorities', issueType: 'issueTypes' } as const;
      const values = schemas[schemaKey[group]];
      return { ...current, [group]: current[group].length === values.length ? [] : [...values] };
    });

  // An empty section list would silently mean "no filter" on the server, so
  // the export stays blocked until every section keeps at least one option.
  const canExport = SELECTION_GROUPS.every((group) => selection[group].length > 0);

  const submit = async (): Promise<void> => {
    if (preparing || !canExport) return;
    setPreparing(true);
    setEmptyResult(false);
    try {
      const filters: ExportFilters = { ...selection, from, to, format };
      const { blob, filename } = await exportFeedback(filters);
      if (isEmptyExport(await blob.text(), format)) {
        setEmptyResult(true);
        notify(__('No feedback matches these filters.', 'vifee-visual-feedback'), 'info');
        return;
      }
      saveBlob(blob, filename);
    } catch (reason) {
      notify(apiErrorMessage(reason, __('The export could not be prepared.', 'vifee-visual-feedback')), 'error');
    } finally {
      setPreparing(false);
    }
  };

  return (
    <main className="vifee-export">
      <header className="vifee-export__bar">
        <div>
          <h1>{__('Export feedback', 'vifee-visual-feedback')}</h1>
          <p>
            {__(
              'Download everything matching the filters below. Attachments are included as links, not embedded files.',
              'vifee-visual-feedback',
            )}
          </p>
        </div>
      </header>

      <Card className="vifee-export__panel">
        {emptyResult ? (
          <EmptyState icon="download" title={__('Nothing to export', 'vifee-visual-feedback')}>
            <p>{__('No feedback matches these filters yet. Widen or clear them and try again.', 'vifee-visual-feedback')}</p>
          </EmptyState>
        ) : null}

        <form
          className="vifee-export__form"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <CheckboxGroup
            group="status"
            legend={__('Status', 'vifee-visual-feedback')}
            hint={__('Unchecked options are excluded from the export.', 'vifee-visual-feedback')}
            values={schemas.statuses}
            selected={selection.status}
            labelFor={(value) => statusLabel(value)}
            onToggle={(value) => toggleGroup('status', value)}
            onSelectAll={() => toggleAllGroup('status')}
          />
          <CheckboxGroup
            group="priority"
            legend={__('Priority', 'vifee-visual-feedback')}
            hint={__('Unchecked options are excluded from the export.', 'vifee-visual-feedback')}
            values={schemas.priorities}
            selected={selection.priority}
            labelFor={(value) => PRIORITY_LABELS[value as FeedbackPriority] ?? value}
            onToggle={(value) => toggleGroup('priority', value)}
            onSelectAll={() => toggleAllGroup('priority')}
          />
          <CheckboxGroup
            group="issueType"
            legend={__('Issue type', 'vifee-visual-feedback')}
            hint={__('Unchecked options are excluded from the export.', 'vifee-visual-feedback')}
            values={schemas.issueTypes}
            selected={selection.issueType}
            labelFor={(value) => issueTypeLabel(value)}
            onToggle={(value) => toggleGroup('issueType', value)}
            onSelectAll={() => toggleAllGroup('issueType')}
          />

          <fieldset className="vifee-export__field">
            <legend>{__('Date range', 'vifee-visual-feedback')}</legend>
            <div className="vifee-export__range">
              <Input type="date" aria-label={__('From date', 'vifee-visual-feedback')} value={from} onChange={(event) => setFrom(event.target.value)} />
              <span aria-hidden="true">&ndash;</span>
              <Input type="date" aria-label={__('To date', 'vifee-visual-feedback')} value={to} onChange={(event) => setTo(event.target.value)} />
            </div>
          </fieldset>

          <fieldset className="vifee-export__field">
            <legend>{__('Format', 'vifee-visual-feedback')}</legend>
            <div className="vifee-export__options">
              <label className="vifee-export__option">
                <input
                  type="radio"
                  name="vifee-export-format"
                  value="csv"
                  checked={format === 'csv'}
                  onChange={() => setFormat('csv')}
                />
                CSV
              </label>
              <label className="vifee-export__option">
                <input
                  type="radio"
                  name="vifee-export-format"
                  value="json"
                  checked={format === 'json'}
                  onChange={() => setFormat('json')}
                />
                JSON
              </label>
            </div>
          </fieldset>

          <div className="vifee-export__actions" aria-live="polite">
            {!canExport ? (
              <p className="vifee-export__hint">
                {__('Select at least one option in every section to enable the export.', 'vifee-visual-feedback')}
              </p>
            ) : null}
            <Button variant="primary" type="submit" disabled={preparing || !canExport}>
              {preparing ? __('Preparing export…', 'vifee-visual-feedback') : __('Download export', 'vifee-visual-feedback')}
            </Button>
          </div>
        </form>
      </Card>
    </main>
  );
}

function CheckboxGroup({
  group,
  legend,
  hint,
  values,
  selected,
  labelFor,
  onToggle,
  onSelectAll,
}: {
  group: SelectionGroup;
  legend: string;
  hint: string;
  values: string[];
  selected: string[];
  labelFor: (value: string) => string;
  onToggle: (value: string) => void;
  onSelectAll: () => void;
}): JSX.Element {
  const allSelected = selected.length === values.length;
  return (
    <fieldset className="vifee-export__field">
      <legend className="vifee-export__legend">
        <span>{legend}</span>
        {/* D5: tri-state header checkbox — indeterminate while the section is
        partially selected (display state only, never a cycle step). */}
        <Checkbox
          checked={allSelected}
          indeterminate={!allSelected && selected.length > 0}
          name={`vifee-select-all-${group}`}
          onChange={() => onSelectAll()}
          label={__('Select all', 'vifee-visual-feedback')}
        />
      </legend>
      <div className="vifee-export__options">
        {values.map((value) => (
          <label key={value} className="vifee-export__option">
            {/* Field options stay native checkboxes styled through
            .vifee-export__option; only the section's tri-state Select all
            uses the UI-kit Checkbox (D5, indeterminate via ref). */}
            <input type="checkbox" value={value} checked={selected.includes(value)} onChange={() => onToggle(value)} />
            {labelFor(value)}
          </label>
        ))}
      </div>
      <p className="vifee-export__hint">{hint}</p>
    </fieldset>
  );
}
