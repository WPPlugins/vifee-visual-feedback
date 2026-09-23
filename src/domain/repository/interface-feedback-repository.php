<?php
declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\Feedback;
use Vifee\Domain\FeedbackDraft;
use Vifee\Domain\FeedbackQuery;
use Vifee\Domain\Uuid;

interface FeedbackRepository {
	public function create( FeedbackDraft $draft, Actor $actor, string $idempotency_hash ): Feedback;
	public function find( Uuid $uuid ): ?Feedback;
	public function find_by_idempotency( Actor $actor, string $idempotency_hash ): ?Feedback;
	public function search( FeedbackQuery $query ): array;
}
