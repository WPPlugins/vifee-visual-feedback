import { __ } from '@wordpress/i18n';
import type { CreatedReviewLink, LinkOptions, ReviewLink } from '../../api/review-links-gateway';
import { createReviewLink, deleteReviewLink, fetchReviewLinks, revokeReviewLink } from '../../api/review-links-gateway';
import { Skeleton } from '../../components/ui/skeleton';
import { apiErrorMessage } from '../../lib/labels';
import { LinkForm } from './link-form';
import { LinkList } from './link-list';
import './review-links.scss';

export function ReviewLinks(): JSX.Element {
  const { useEffect, useState } = window.wp.element;
  const [links, setLinks] = useState<ReviewLink[]>([]);
  const [created, setCreated] = useState<CreatedReviewLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [pendingUuid, setPendingUuid] = useState('');
  const [error, setError] = useState('');
  const fallback = __('The operation failed.', 'vifee-visual-feedback');

  useEffect(() => {
    fetchReviewLinks()
      .then(setLinks)
      .catch((reason: unknown) => setError(apiErrorMessage(reason, fallback)))
      .finally(() => setLoading(false));
  }, []);

  const create = async (expiresAt: string | null, recipientName: string, options: LinkOptions) => {
    setPending(true);
    setError('');
    try {
      const link = await createReviewLink(expiresAt, recipientName, options);
      setCreated(link);
      setLinks((current) => [link, ...current]);
    } catch (reason) {
      setError(apiErrorMessage(reason, fallback));
    } finally {
      setPending(false);
    }
  };

  const revoke = async (link: ReviewLink) => {
    if (!window.confirm(__('Revoke this link? Active reviewer sessions will lose access immediately.', 'vifee-visual-feedback'))) return;
    setPendingUuid(link.uuid);
    setError('');
    try {
      const updated = await revokeReviewLink(link.uuid);
      setLinks((current) => current.map((item) => (item.uuid === updated.uuid ? updated : item)));
    } catch (reason) {
      setError(apiErrorMessage(reason, fallback));
    } finally {
      setPendingUuid('');
    }
  };

  const remove = async (link: ReviewLink) => {
    if (!window.confirm(__('Delete this revoked link permanently? Feedback left through it stays.', 'vifee-visual-feedback'))) return;
    setPendingUuid(link.uuid);
    setError('');
    try {
      await deleteReviewLink(link.uuid);
      setLinks((current) => current.filter((item) => item.uuid !== link.uuid));
    } catch (reason) {
      setError(apiErrorMessage(reason, fallback));
    } finally {
      setPendingUuid('');
    }
  };

  return (
    <section className="vifee-links">
      <LinkForm pending={pending} created={created} onCreate={create} onDismiss={() => setCreated(null)} />
      {error && (
        <div className="notice notice-error inline" role="alert">
          <p>{error}</p>
        </div>
      )}
      <div data-vifee-tour="links.list">
        {loading ? (
          <div className="vifee-admin__loading-state" role="status">
            <span className="screen-reader-text">{__('Loading links…', 'vifee-visual-feedback')}</span>
            <Skeleton lines={3} height={44} />
          </div>
        ) : (
          <LinkList links={links} pendingUuid={pendingUuid} onRevoke={revoke} onDelete={remove} />
        )}
      </div>
    </section>
  );
}
