import { __, sprintf } from '@wordpress/i18n';
import type { AdminFeedback, FeedbackStatus } from '../../api/admin-gateway';
import { isConflict, updateAssignment, updateFeedbackStatus } from '../../api/admin-gateway';
import { apiErrorMessage, statusLabel } from '../../lib/labels';
import { useToast } from '../../components/ui/toast';

export interface UseFeedbackMutationsArgs {
  items: AdminFeedback[];
  statusCounts: Record<string, number>;
  filters: { status: string };
  defaultStatus: string;
  setItems: (updater: AdminFeedback[] | ((current: AdminFeedback[]) => AdminFeedback[])) => void;
  setStatusCounts: (updater: Record<string, number> | ((current: Record<string, number>) => Record<string, number>)) => void;
  setTotal: (updater: number | ((current: number) => number)) => void;
  setError: (value: string) => void;
  setSelected: (updater: AdminFeedback | null | ((current: AdminFeedback | null) => AdminFeedback | null)) => void;
  setRefresh: (updater: number | ((current: number) => number)) => void;
  requestToken: { current: number };
}

/** Owns move()/changeAssignment()/restore(). */
export function useFeedbackMutations(args: UseFeedbackMutationsArgs) {
  const { useState } = window.wp.element;
  const { notify } = useToast();
  const [pendingUuid, setPendingUuid] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const { items, statusCounts, filters, defaultStatus, setItems, setStatusCounts, setTotal, setError, setSelected, setRefresh, requestToken } = args;

  const move = async (item: AdminFeedback, status: FeedbackStatus) => {
    if (pendingUuid || item.status === status) return;
    const token = requestToken.current;
    const previous = items;
    const previousCounts = statusCounts;
    setPendingUuid(item.uuid);
    setError('');
    setItems(
      status === 'archived'
        ? items.filter((entry) => entry.uuid !== item.uuid)
        : items.map((entry) => (entry.uuid === item.uuid ? { ...entry, status } : entry))
    );
    setStatusCounts((current) => ({
      ...current,
      [item.status]: Math.max(0, (current[item.status] ?? 0) - 1),
      [status]: (current[status] ?? 0) + 1,
    }));
    if (status === 'archived') setTotal((value) => Math.max(0, value - 1));
    try {
      const updated = await updateFeedbackStatus(item, status);
      if (status !== 'archived') {
        setItems((current) => current.map((entry) => (entry.uuid === updated.uuid ? updated : entry)));
      }
      setSelected((current) => (current?.uuid === updated.uuid ? updated : current));
      setAnnouncement(
        status === 'archived'
          ? __('Feedback moved to the archive.', 'vifee-visual-feedback')
          : sprintf(__('Status changed to: %s.', 'vifee-visual-feedback'), statusLabel(status))
      );
    } catch (reason) {
      if (requestToken.current === token) {
        setItems(previous);
        setStatusCounts(previousCounts);
        if (status === 'archived') setTotal((value) => value + 1);
      }
      setError(
        isConflict(reason)
          ? __('The feedback was changed by someone else. The list has been refreshed.', 'vifee-visual-feedback')
          : apiErrorMessage(reason, __('Failed to change the status.', 'vifee-visual-feedback'))
      );
      setAnnouncement(__('Failed to change the status.', 'vifee-visual-feedback'));
      if (isConflict(reason)) setRefresh((value) => value + 1);
    } finally {
      setPendingUuid('');
    }
  };

  const changeAssignment = async (
    item: AdminFeedback,
    changes: { assignee?: number | null; dueDate?: string | null }
  ): Promise<void> => {
    if (pendingUuid) return;
    const token = requestToken.current;
    const previous = items;
    setPendingUuid(item.uuid);
    try {
      const updated = await updateAssignment(item, changes);
      if (requestToken.current === token) {
        setItems((current) => current.map((entry) => (entry.uuid === updated.uuid ? updated : entry)));
      }
      setSelected((current) => (current?.uuid === updated.uuid ? updated : current));
      setAnnouncement(__('Assignment updated.', 'vifee-visual-feedback'));
    } catch (reason) {
      if (requestToken.current === token) {
        setItems(previous);
      }
      setSelected((current) => (current?.uuid === item.uuid ? (previous.find((entry) => entry.uuid === item.uuid) ?? null) : current));
      setError(isConflict(reason)
        ? __('The feedback was changed by someone else. The list has been refreshed.', 'vifee-visual-feedback')
        : apiErrorMessage(reason, __('Failed to update assignment.', 'vifee-visual-feedback')));
      if (isConflict(reason)) setRefresh((value) => value + 1);
    } finally {
      setPendingUuid('');
    }
  };

  // Restore is the inverse of archiving: PATCH back to the open status through
  // the same gateway (If-Match guarded), then let the item rejoin the board.
  // Under an archived-only filter the row leaves the visible window (mirroring
  // how move() drops archived rows), otherwise it flips to its new badge.
  const restore = async (item: AdminFeedback): Promise<void> => {
    if (pendingUuid) return;
    if (!item || item.status !== 'archived') return;
    const token = requestToken.current;
    const previous = items;
    const previousCounts = statusCounts;
    const leavesFilter = filters.status === 'archived';
    setPendingUuid(item.uuid);
    setError('');
    setItems(
      leavesFilter
        ? items.filter((entry) => entry.uuid !== item.uuid)
        : items.map((entry) => (entry.uuid === item.uuid ? { ...entry, status: defaultStatus } : entry))
    );
    setStatusCounts((current) => ({
      ...current,
      [item.status]: Math.max(0, (current[item.status] ?? 0) - 1),
      [defaultStatus]: (current[defaultStatus] ?? 0) + 1,
    }));
    if (leavesFilter) setTotal((value) => Math.max(0, value - 1));
    try {
      const updated = await updateFeedbackStatus(item, defaultStatus);
      if (!leavesFilter) {
        setItems((current) => current.map((entry) => (entry.uuid === updated.uuid ? updated : entry)));
      }
      setSelected((current) => (current?.uuid === updated.uuid ? updated : current));
      setAnnouncement(__('Feedback restored.', 'vifee-visual-feedback'));
      notify(__('Feedback restored.', 'vifee-visual-feedback'), 'success');
      // Existing refresh mechanism re-syncs counts/board totals after the
      // restored item left the archived window.
      if (leavesFilter) setRefresh((value) => value + 1);
    } catch (reason) {
      if (requestToken.current === token) {
        setItems(previous);
        setStatusCounts(previousCounts);
        if (leavesFilter) setTotal((value) => value + 1);
      }
      const message = isConflict(reason)
        ? __('The feedback was changed by someone else. The list has been refreshed.', 'vifee-visual-feedback')
        : apiErrorMessage(reason, __('Failed to change the status.', 'vifee-visual-feedback'));
      setError(message);
      setAnnouncement(__('Failed to change the status.', 'vifee-visual-feedback'));
      notify(message, 'error');
      if (isConflict(reason)) setRefresh((value) => value + 1);
    } finally {
      setPendingUuid('');
    }
  };

  return { move, changeAssignment, restore, pendingUuid, announcement };
}
