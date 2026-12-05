<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\AdminFeedbackDetailQuery;
use Vifee\Application\AdminSettingsService;
use Vifee\Application\BootstrapService;
use Vifee\Application\BulkFeedbackPurgeService;
use Vifee\Application\AttachmentService;
use Vifee\Application\ExportService;
use Vifee\Application\AttachmentContent;
use Vifee\Application\AttachmentSources;
use Vifee\Application\ImageNormalizer;
use Vifee\Application\FeedbackAuthorization;
use Vifee\Application\FeedbackService;
use Vifee\Application\FreeFeaturePolicy;
use Vifee\Application\AdminFeedbackQuery;
use Vifee\Infrastructure\Local\MaintenanceService;
use Vifee\Delivery\Admin\AdminPage;
use Vifee\Delivery\Rest\AdminFeedbackController;
use Vifee\Delivery\Rest\AdminFeedbackDetailController;
use Vifee\Delivery\Rest\AdminExportController;
use Vifee\Delivery\Rest\AdminReviewLinkController;
use Vifee\Delivery\Rest\AdminAccessController;
use Vifee\Delivery\Rest\AdminSettingsController;
use Vifee\Delivery\Rest\AdminTourController;
use Vifee\Application\ReplyService;
use Vifee\Application\ReviewAccessService;
use Vifee\Application\TourService;
use Vifee\Delivery\Rest\BootstrapController;
use Vifee\Delivery\Rest\AttachmentController;
use Vifee\Delivery\Rest\AttachmentPresenter;
use Vifee\Delivery\Rest\FeedbackController;
use Vifee\Delivery\Rest\FeedbackPresenter;
use Vifee\Delivery\Rest\GuestAccessGuard;
use Vifee\Delivery\Rest\ReviewController;
use Vifee\Delivery\Rest\ReplyController;
use Vifee\Delivery\Rest\ReplyPresenter;
use Vifee\Delivery\Rest\RouteSchemas;
use Vifee\Delivery\Rest\UnsubscribeController;
use Vifee\Domain\Actor;
use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Domain\Uuid;
use Vifee\Domain\WorkflowKeys;
use Vifee\Infrastructure\Local\FixedWorkflowRepository;
use Vifee\Infrastructure\Local\LocalActivityWriter;
use Vifee\Infrastructure\Local\LocalAdminActivityQuery;
use Vifee\Infrastructure\Local\LocalAdminFeedbackQuery;
use Vifee\Infrastructure\Local\LocalFeedbackRepository;
use Vifee\Infrastructure\Local\LocalAttachmentRepository;
use Vifee\Infrastructure\Local\LazyBinaryStorage;
use Vifee\Infrastructure\Local\LocalStorageCleanupQueue;
use Vifee\Infrastructure\Local\LocalIdentityResolver;
use Vifee\Infrastructure\Local\LocalReplyRepository;
use Vifee\Infrastructure\Local\LocalReviewerRepository;
use Vifee\Infrastructure\Local\LocalReviewLinkRepository;
use Vifee\Infrastructure\Local\LocalSessionRepository;
use Vifee\Infrastructure\Local\PrivateBinaryStorage;
use Vifee\Infrastructure\Local\StorageRekeyMigration;
use Vifee\Infrastructure\Local\TableRegistry;
use Vifee\Infrastructure\Local\WpdbTransactionManager;

final class ServiceContainer {
	private ?array $controllers                              = null;
	private ?ReviewAccessService $review_access              = null;
	private ?RequestActorResolver $actor_resolver            = null;
	private ?FrontendLoader $frontend_loader                 = null;
	private ?AdminPage $admin_page                           = null;
	private ?WorkflowRepository $workflow                    = null;
	private ?NotificationDispatcher $notification_dispatcher = null;
	private ?LazyBinaryStorage $storage                      = null;
	private ?array $domain_services                          = null;

	public function register_admin_page(): void {
		$this->admin_page()->register_menu();
		$this->admin_page()->register_redirects();
	}

	public function enqueue_admin( string $hook_suffix ): void {
		$this->admin_page()->enqueue( $hook_suffix );
	}

	public function register_rest_routes(): void {
		foreach ( $this->controllers() as $controller ) {
			$controller->register(); }
	}

	public function enqueue_widget(): void {
		$this->frontend_loader()->enqueue();
	}

	public function print_widget_runtime(): void {
		$this->frontend_loader()->print_runtime();
	}

	public function send_widget_headers(): void {
		$this->frontend_loader()->send_headers();
	}

	/** Core sends no-cache headers only to logged-in users; a guest session's responses are just as personal. */
	public static function nocache_for_guests( bool $send ): bool {
		return $send || isset( $_COOKIE[ RequestActorResolver::cookie_name() ] );
	}

	/** Core ignores false on an absent option (it compares with get_option's own false), so a setting could never be turned off; 0 is always written. */
	public static function save_setting( string $name, $value ): void {
		update_option( $name, is_bool( $value ) ? (int) $value : $value, true );
	}

	/**
	 * Deleting a site on multisite drops the tables listed here; without
	 * Vifee's, a later site reusing the ID would inherit the old feedback.
	 *
	 * @param list<string> $tables
	 * @return list<string>
	 */
	public static function drop_site_tables( array $tables, int $site_id ): array {
		global $wpdb;
		$site_tables = ( new TableRegistry() )->all( $wpdb->get_blog_prefix( $site_id ) );
		if ( false !== get_blog_option( $site_id, 'vifee_db_version' ) ) {
			try {
				\Vifee\Infrastructure\Local\PrivateStoragePath::delete_files( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT storage_key FROM %i', $site_tables['attachments'] ) ) );
			} catch ( \Throwable $error ) {
				error_log( '[vifee] attachment files of deleted site ' . $site_id . ' could not be removed: ' . $error->getMessage() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- a site deletion must not stop on leftover files, and no screen would show them.
			}
		}
		return array_merge( $tables, array_values( $site_tables ) );
	}

	public function run_maintenance(): void {
		global $wpdb;
		( new MaintenanceService(
			$wpdb,
			( new TableRegistry() )->all( $wpdb->prefix ),
			$this->storage()
		) )->run();
		$this->rekey_storage();
	}

	/**
	 * Lets an add-on write to a feedback item's activity log as the current
	 * user. The admin drawer shows `payload.label` and `payload.detail` for
	 * event types it does not know itself.
	 *
	 * @param array<string, mixed> $payload
	 */
	public function record_activity( string $feedback_uuid, string $event_type, array $payload = array() ): void {
		global $wpdb;
		$user = wp_get_current_user();
		if ( ! $user->exists() ) {
			return;
		}
		$tables = ( new TableRegistry() )->all( $wpdb->prefix );
		$clock  = new WpClock();
		$uuids  = new WpUuidGenerator();
		try {
			( new LocalActivityWriter( $wpdb, $tables['activity'], $tables['feedback'], new LocalIdentityResolver( $wpdb, $tables['reviewers'], $uuids, $clock ), $uuids, $clock ) )->record(
				Uuid::from_string( $feedback_uuid ),
				Actor::for_wp_user( (int) $user->ID, (string) $user->display_name, user_can( $user, Capabilities::MANAGE_FEEDBACK ), user_can( $user, Capabilities::READ_FEEDBACK ) ),
				sanitize_key( $event_type ),
				$payload
			);
		} catch ( \Throwable $error ) {
			error_log( '[vifee] vifee_record_activity failed: ' . $error->getMessage() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- an add-on's log entry must never break its caller.
		}
	}

	public function rekey_storage(): void {
		global $wpdb;
		$tables = ( new TableRegistry() )->all( $wpdb->prefix );
		$rekey  = new StorageRekeyMigration( $wpdb, $tables['attachments'], $this->storage(), new WpUuidGenerator() );
		$done   = $rekey->run( time() + 20 );
		if ( 0 < $rekey->skipped() ) {
			error_log( '[vifee] storage rekey skipped ' . $rekey->skipped() . ' unreadable file(s); daily maintenance tries again.' ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- an unreadable attachment needs the site owner's attention and no screen shows it.
		}
		if ( ! $done && ! wp_next_scheduled( StorageRekeyMigration::HOOK ) ) {
			wp_schedule_single_event( time() + MINUTE_IN_SECONDS, StorageRekeyMigration::HOOK );
		}
	}

	/**
	 * Bulk-moves every feedback item from one status key to another. `$to` must be
	 * a status the current workflow allows or this is a no-op; `$from` need not be
	 * valid (it is usually a status being removed).
	 */
	public function reassign_feedback_status( string $from, string $to ): void {
		if ( '' === $to || ! WorkflowKeys::from( $this->workflow() )->allows_status( $to ) ) {
			return;
		}
		$this->notification_feedback_repository()->reassign_status( $from, $to );
		$this->forget_open_feedback_count();
	}

	public function reassign_feedback_issue_type( string $from, string $to ): void {
		if ( '' === $to || ! in_array( $to, $this->workflow()->issue_type_keys(), true ) ) {
			return;
		}
		$this->notification_feedback_repository()->reassign_issue_type( $from, $to );
	}

	/**
	 * Permanently deletes a caller-selected batch of feedback items. See
	 * {@see BulkFeedbackPurgeService} for the cascade and race-safety rules.
	 *
	 * @param list<string> $uuids Feedback UUIDs to purge.
	 */
	public function purge_feedback( array $uuids ): void {
		global $wpdb;
		$tables      = ( new TableRegistry() )->all( $wpdb->prefix );
		$clock       = new WpClock();
		$uuid_gen    = new WpUuidGenerator();
		$identities  = new LocalIdentityResolver( $wpdb, $tables['reviewers'], $uuid_gen, $clock );
		$feedback    = new LocalFeedbackRepository( $wpdb, $tables['feedback'], $identities, $uuid_gen, $clock );
		$replies     = new LocalReplyRepository( $wpdb, $tables['replies'], $tables['feedback'], $tables['reviewers'], $identities, $uuid_gen, $clock );
		$attachments = new LocalAttachmentRepository( $wpdb, $tables['attachments'], $tables['feedback'], $tables['replies'], $identities, $clock );
		$purged      = ( new BulkFeedbackPurgeService(
			$feedback,
			$replies,
			$attachments,
			new WpdbTransactionManager( $wpdb ),
			new LocalStorageCleanupQueue( $wpdb, $this->storage() ),
			new LocalActivityWriter( $wpdb, $tables['activity'], $tables['feedback'], $identities, $uuid_gen, $clock )
		) )->purge( $uuids );
		$this->forget_open_feedback_count();
		foreach ( $purged as $uuid ) {
			/** This action is documented in src/delivery/rest/class-feedbackcontroller.php */
			do_action( 'vifee_feedback_deleted', $uuid );
		}
	}

	private function controllers(): array {
		if ( null !== $this->controllers ) {
			return $this->controllers; }
		global $wpdb;
		$tables = ( new TableRegistry() )->all( $wpdb->prefix );
		$clock  = new WpClock();
		$uuids  = new WpUuidGenerator();
		$review = $this->review_access();
		/**
		 * Filters the feature policy deciding which capabilities are available.
		 *
		 * A paid add-on returns a policy built from its licence so the whole
		 * plugin — bootstrap payload and every server-side gate — widens at once.
		 *
		 * @param FeaturePolicy $policy Default free policy.
		 */
		$features              = apply_filters( 'vifee_feature_policy', new FreeFeaturePolicy() );
		$schemas               = new RouteSchemas( $this->workflow() );
		$actors                = $this->actor_resolver();
		$domain                = $this->domain_services();
		$attachment_repository = $domain['attachment_repository'];
		$feedback_repository   = $domain['feedback_repository'];
		$reply_repository      = $domain['reply_repository'];
		$feedback              = $domain['feedback'];
		$replies               = $domain['replies'];
		/**
		 * Filters attachment sources added by add-ons, next to the built-in
		 * viewport, region and file. Each entry is
		 * `source => array( 'capability' => string, 'content' => AttachmentContent )`;
		 * the capability gates the upload like the built-in ones do.
		 *
		 * @param array<string, array{capability: string, content: AttachmentContent}> $sources
		 */
		$attachment_sources = AttachmentSources::from_filter( apply_filters( 'vifee_attachment_sources', array() ) );
		$attachment_service = new AttachmentService(
			$attachment_repository,
			$this->storage(),
			new ImageNormalizer(),
			$uuids,
			new WpRateLimiter(),
			$features,
			$attachment_sources,
			/**
			 * Filters the ceiling for all stored attachments, in bytes (1 GiB by default).
			 *
			 * @param int $bytes Storage quota.
			 */
			(int) apply_filters( 'vifee_attachment_storage_quota', AttachmentService::DEFAULT_STORAGE_QUOTA ),
			new LocalStorageCleanupQueue( $wpdb, $this->storage() )
		);
		$guests      = new GuestAccessGuard( $review, new WpRateLimiter() );
		$controllers = array(
			new ReviewController( $review, $schemas ),
			new AttachmentController( $attachment_service, $actors, new AttachmentPresenter(), $guests, $feedback, $attachment_sources->capabilities() ),
			new FeedbackController( $feedback, $actors, new FeedbackPresenter( $attachment_repository, new AttachmentPresenter(), $reply_repository, $guests ), $schemas, $guests ),
			new ReplyController( $replies, $actors, new ReplyPresenter( $attachment_repository, new AttachmentPresenter() ), $schemas, $feedback, $guests ),
			new BootstrapController( new BootstrapService( $features, $this->workflow() ), $actors, $review ),
			new AdminFeedbackController(
				new AdminFeedbackQuery(
					new LocalAdminFeedbackQuery(
						$wpdb,
						$tables['feedback'],
						$tables['reviewers'],
						$tables['replies'],
						$tables['attachments'],
						$this->workflow()
					)
				),
				$schemas
			),
			new AdminFeedbackDetailController(
				new AdminFeedbackDetailQuery(
					$feedback_repository,
					$reply_repository,
					$attachment_repository,
					new LocalAdminActivityQuery( $wpdb, $tables['activity'], $tables['feedback'] )
				),
				new FeedbackPresenter( $attachment_repository, new AttachmentPresenter(), $reply_repository ),
				new ReplyPresenter( $attachment_repository, new AttachmentPresenter() ),
				new AttachmentPresenter()
			),
			new UnsubscribeController(
				new LocalReviewerRepository( $wpdb, $tables['reviewers'], new WpPrivateDataCipher(), $clock, PersistentKey::bytes( LocalReviewerRepository::EMAIL_HASH_KEY_OPTION ) ),
				$this->notification_dispatcher()->notification_service()
			),
			new AdminReviewLinkController(
				$review,
				new LocalReviewLinkRepository( $wpdb, $tables['review_links'], $tables['sessions'] ),
				$clock
			),
			new AdminSettingsController(
				new AdminSettingsService(
					fn ( string $name, $fallback = false ) => get_option( $name, $fallback ),
					static fn ( string $name, $value ) => self::save_setting( $name, $value ),
					static fn ( string $value ): string => sanitize_textarea_field( $value )
				)
			),
			new AdminExportController( $this->export_service(), $schemas ),
			new AdminAccessController( new AccessSettings() ),
			new AdminTourController( new TourService( new WpUserTourProgressStore() ) ),
		);

		/**
		 * Filters the REST controllers the plugin registers.
		 *
		 * Every entry must expose `register(): void`. Add-ons append their own
		 * controllers here instead of hooking `rest_api_init` separately, so the
		 * plugin's REST surface stays visible in one place.
		 *
		 * @param object[] $controllers Controller instances.
		 */
		$this->controllers = apply_filters( 'vifee_rest_controllers', $controllers );
		return $this->controllers;
	}

	public function add_admin_bar_node( \WP_Admin_Bar $bar ): void {
		( new AdminBarIndicator( fn (): int => $this->open_feedback_count()->get() ) )->add_node( $bar );
	}

	/** Hooked to every feedback change so the admin-bar count never lags. */
	public function forget_open_feedback_count(): void {
		$this->open_feedback_count()->forget();
	}

	private function open_feedback_count(): OpenFeedbackCount {
		return new OpenFeedbackCount(
			static function (): int {
				global $wpdb;
				$tables = ( new TableRegistry() )->all( $wpdb->prefix );
				return (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM %i WHERE status <> %s', $tables['feedback'], WorkflowRepository::ARCHIVED_STATUS ) );
			}
		);
	}

	/** Hooked to `vifee_guest_actions`; see {@see GuestActions}. */
	public function guest_actions(): GuestActions {
		$domain = $this->domain_services();
		return new GuestActions(
			$domain['feedback'],
			$domain['replies'],
			$this->notification_reviewer_repository(),
			$domain['attachment_repository'],
			$this->storage(),
			WorkflowKeys::from( $this->workflow() ),
			fn ( string $identity, string $title, array $lines ): int => $this->notification_dispatcher()->send_guest_message( $identity, $title, $lines ),
			$domain['transactions']
		);
	}

	/**
	 * Repositories and use-case services shared by the REST controllers and
	 * the add-on API ({@see GuestActions}), built once per request.
	 *
	 * @return array{transactions:WpdbTransactionManager,attachment_repository:LocalAttachmentRepository,feedback_repository:LocalFeedbackRepository,reply_repository:LocalReplyRepository,feedback:FeedbackService,replies:ReplyService}
	 */
	private function domain_services(): array {
		if ( null !== $this->domain_services ) {
			return $this->domain_services;
		}
		global $wpdb;
		$tables                = ( new TableRegistry() )->all( $wpdb->prefix );
		$clock                 = new WpClock();
		$uuids                 = new WpUuidGenerator();
		$secrets               = new WpSecretService();
		$transactions          = new WpdbTransactionManager( $wpdb );
		$identities            = new LocalIdentityResolver( $wpdb, $tables['reviewers'], $uuids, $clock );
		$attachment_repository = new LocalAttachmentRepository( $wpdb, $tables['attachments'], $tables['feedback'], $tables['replies'], $identities, $clock );
		$feedback_repository   = new LocalFeedbackRepository( $wpdb, $tables['feedback'], $identities, $uuids, $clock );
		$reply_repository      = new LocalReplyRepository( $wpdb, $tables['replies'], $tables['feedback'], $tables['reviewers'], $identities, $uuids, $clock );
		$activity_writer       = new LocalActivityWriter( $wpdb, $tables['activity'], $tables['feedback'], $identities, $uuids, $clock );
		$feedback              = new FeedbackService(
			$feedback_repository,
			$transactions,
			new FeedbackAuthorization(),
			$secrets,
			$attachment_repository,
			$activity_writer,
			$reply_repository,
			new LocalStorageCleanupQueue( $wpdb, $this->storage() )
		);
		$replies               = new ReplyService(
			$reply_repository,
			$feedback_repository,
			$transactions,
			$secrets,
			$attachment_repository,
			$activity_writer,
			new LocalStorageCleanupQueue( $wpdb, $this->storage() ),
			/**
			 * Filters which mentioned WordPress user ids a reply may keep; the rest
			 * become plain text. Nobody is mentionable without an add-on.
			 *
			 * @param list<string> $ids    Ids found in `@[Label](mention:ID)` tokens.
			 * @param Actor        $author Author of the reply.
			 */
			static fn ( array $ids, Actor $author ): array => (array) apply_filters( 'vifee_allowed_mentions', array(), $ids, $author )
		);

		$this->domain_services = array(
			'transactions'          => $transactions,
			'attachment_repository' => $attachment_repository,
			'feedback_repository'   => $feedback_repository,
			'reply_repository'      => $reply_repository,
			'feedback'              => $feedback,
			'replies'               => $replies,
		);
		return $this->domain_services;
	}

	/**
	 * The workflow every layer reads statuses and priorities from. Resolved
	 * once per request so the bootstrap payload and the REST validation
	 * schemas can never disagree about which values are legal.
	 */
	private function workflow(): WorkflowRepository {
		if ( null === $this->workflow ) {
			/**
			 * Filters the workflow supplying statuses and priorities.
			 *
			 * Returning a different repository changes the bootstrap payload and
			 * REST validation together, which is why neither reads a literal list.
			 *
			 * @param WorkflowRepository $workflow Default fixed free workflow.
			 */
			$workflow = apply_filters( 'vifee_workflow_repository', new FixedWorkflowRepository() );

			if ( ! $workflow instanceof WorkflowRepository || ! self::keeps_reserved_statuses( $workflow ) ) {
				_doing_it_wrong(
					__METHOD__,
					esc_html__( 'vifee_workflow_repository must return a WorkflowRepository that includes every RESERVED_STATUS_KEYS entry.', 'vifee-visual-feedback' ),
					'1.0.0'
				);
				$workflow = new FixedWorkflowRepository();
			}

			$this->workflow = $workflow;
		}
		return $this->workflow;
	}

	/**
	 * A custom workflow may relabel or recolour the reserved statuses but must
	 * keep every RESERVED_STATUS_KEYS entry present, and must be able to list
	 * its keys without throwing — the admin board wires its Archive action to
	 * `archived` by literal string. A repo that fails either test is rejected.
	 */
	private static function keeps_reserved_statuses( WorkflowRepository $workflow ): bool {
		try {
			return array() === array_diff( WorkflowRepository::RESERVED_STATUS_KEYS, $workflow->status_keys() );
		} catch ( \Throwable ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement.DetectedCatch -- a repository that throws while advertising its keys is treated as broken and rejected by the caller.
			return false;
		}
	}

	private function admin_page(): AdminPage {
		if ( null === $this->admin_page ) {
			// The same RouteSchemas the REST controllers validate with: the
			// export screen's filter checkboxes and the API can never disagree
			// about which workflow keys are legal.
			$this->admin_page = new AdminPage( new RouteSchemas( $this->workflow() ) );
		}
		return $this->admin_page;
	}

	/**
	 * `admin-post.php?action=vifee_attachment&uuid=…`: the address an export
	 * gives every attachment. The REST route does the work and the checks; a
	 * link opened in a browser cannot send the nonce REST asks of a cookie.
	 */
	public function download_attachment(): void {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a read of the user's own attachment, checked by the route's permissions; nothing changes.
		$uuid = isset( $_GET['uuid'] ) ? sanitize_text_field( wp_unslash( $_GET['uuid'] ) ) : '';
		if ( 1 === preg_match( '/^[0-9a-f-]{36}$/i', $uuid ) ) {
			// Streams the file and exits when the user may read it.
			rest_do_request( new \WP_REST_Request( 'GET', '/vifee/v1/attachments/' . $uuid . '/content' ) );
		}
		wp_die( esc_html__( 'This attachment does not exist or you may not open it.', 'vifee-visual-feedback' ), '', array( 'response' => 404 ) );
	}

	private function export_service(): ExportService {
		global $wpdb;
		$tables     = ( new TableRegistry() )->all( $wpdb->prefix );
		$clock      = new WpClock();
		$uuids      = new WpUuidGenerator();
		$identities = new LocalIdentityResolver( $wpdb, $tables['reviewers'], $uuids, $clock );
		return new ExportService(
			new LocalAdminFeedbackQuery( $wpdb, $tables['feedback'], $tables['reviewers'], $tables['replies'], $tables['attachments'], $this->workflow() ),
			new LocalAttachmentRepository( $wpdb, $tables['attachments'], $tables['feedback'], $tables['replies'], $identities, $clock ),
			static fn ( string $attachment_uuid ): string => admin_url( 'admin-post.php?action=vifee_attachment&uuid=' . $attachment_uuid )
		);
	}

	private function frontend_loader(): FrontendLoader {
		if ( null === $this->frontend_loader ) {
			$this->frontend_loader = new FrontendLoader( $this->review_access(), $this->actor_resolver() );
		}
		return $this->frontend_loader;
	}

	private function actor_resolver(): RequestActorResolver {
		if ( null === $this->actor_resolver ) {
			$this->actor_resolver = new RequestActorResolver( $this->review_access() );
		}
		return $this->actor_resolver;
	}

	private function review_access(): ReviewAccessService {
		if ( null !== $this->review_access ) {
			return $this->review_access;
		}
		global $wpdb;
		$tables              = ( new TableRegistry() )->all( $wpdb->prefix );
		$clock               = new WpClock();
		$links               = new LocalReviewLinkRepository( $wpdb, $tables['review_links'], $tables['sessions'] );
		$reviewers           = new LocalReviewerRepository( $wpdb, $tables['reviewers'], new WpPrivateDataCipher(), $clock, PersistentKey::bytes( LocalReviewerRepository::EMAIL_HASH_KEY_OPTION ) );
		$sessions            = new LocalSessionRepository( $wpdb, $tables['sessions'], $tables['review_links'], $tables['reviewers'], $links, $reviewers, $clock );
		$this->review_access = new ReviewAccessService(
			$links,
			$reviewers,
			$sessions,
			new WpdbTransactionManager( $wpdb ),
			new WpSecretService(),
			new WpUuidGenerator(),
			new WpRateLimiter(),
			$clock
		);
		return $this->review_access;
	}

	/**
	 * `Plugin::boot()` calls this before WordPress has loaded pluggable.php,
	 * so the repositories are handed over as factories, evaluated the first
	 * time an actual notification fires, long after boot.
	 */
	public function notification_dispatcher(): NotificationDispatcher {
		if ( null === $this->notification_dispatcher ) {
			$this->notification_dispatcher = new NotificationDispatcher(
				fn () => $this->notification_feedback_repository(),
				fn () => $this->notification_reviewer_repository(),
				fn ( Uuid $reviewer, string $page_key ): bool => $this->notification_session_repository()->reviewer_has_access( $reviewer, $page_key )
			);
		}
		return $this->notification_dispatcher;
	}

	private function notification_feedback_repository(): LocalFeedbackRepository {
		global $wpdb;
		$tables     = ( new TableRegistry() )->all( $wpdb->prefix );
		$clock      = new WpClock();
		$uuids      = new WpUuidGenerator();
		$identities = new LocalIdentityResolver( $wpdb, $tables['reviewers'], $uuids, $clock );
		return new LocalFeedbackRepository( $wpdb, $tables['feedback'], $identities, $uuids, $clock );
	}

	private function notification_reviewer_repository(): LocalReviewerRepository {
		global $wpdb;
		$tables = ( new TableRegistry() )->all( $wpdb->prefix );
		return new LocalReviewerRepository( $wpdb, $tables['reviewers'], new WpPrivateDataCipher(), new WpClock(), PersistentKey::bytes( LocalReviewerRepository::EMAIL_HASH_KEY_OPTION ) );
	}

	private function notification_session_repository(): LocalSessionRepository {
		global $wpdb;
		$tables = ( new TableRegistry() )->all( $wpdb->prefix );
		$links  = new LocalReviewLinkRepository( $wpdb, $tables['review_links'], $tables['sessions'] );
		return new LocalSessionRepository( $wpdb, $tables['sessions'], $tables['review_links'], $tables['reviewers'], $links, $this->notification_reviewer_repository(), new WpClock() );
	}

	private function storage(): LazyBinaryStorage {
		return $this->storage ??= new LazyBinaryStorage( PrivateBinaryStorage::open( ... ) );
	}
}
