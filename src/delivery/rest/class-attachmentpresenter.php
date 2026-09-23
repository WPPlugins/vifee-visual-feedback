<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Attachment;

final class AttachmentPresenter {
	public function present( Attachment $attachment ): array {
		return array(
			'uuid'        => $attachment->uuid()->value(),
			'mimeType'    => $attachment->mime_type(),
			'byteSize'    => $attachment->byte_size(),
			'width'       => $attachment->width(),
			'height'      => $attachment->height(),
			'downloadUrl' => rest_url( 'vifee/v1/attachments/' . $attachment->uuid()->value() . '/content' ),
		);
	}
}
