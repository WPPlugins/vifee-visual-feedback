<?php
declare(strict_types=1);
namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\BinaryStorage;
final class PrivateBinaryStorage implements BinaryStorage {
	public function __construct( private readonly \WP_Filesystem_Base $filesystem, private readonly string $root ) {}

	/**
	 * Always direct: the files live in uploads/, which PHP writes itself, while
	 * WP_Filesystem() on a host set up for FTP fails without its credentials.
	 */
	public static function open(): self {
		require_once ABSPATH . 'wp-admin/includes/class-wp-filesystem-base.php';
		require_once ABSPATH . 'wp-admin/includes/class-wp-filesystem-direct.php';
		if ( ! defined( 'FS_CHMOD_DIR' ) ) {
			define( 'FS_CHMOD_DIR', fileperms( ABSPATH ) & 0777 | 0755 );
		}
		if ( ! defined( 'FS_CHMOD_FILE' ) ) {
			define( 'FS_CHMOD_FILE', fileperms( ABSPATH . 'index.php' ) & 0777 | 0644 );
		}
		return new self( new \WP_Filesystem_Direct( null ), PrivateStoragePath::resolve() );
	}
	public function put( string $storage_key, string $bytes ): void {
		$this->ensure_root();
		if ( ! $this->filesystem->put_contents( $this->path( $storage_key ), $bytes, FS_CHMOD_FILE ) ) {
			throw new RuntimeException( 'Private attachment could not be stored.' );
		} }
	public function read( string $storage_key ): string {
		$bytes = $this->filesystem->get_contents( $this->path( $storage_key ) );
		if ( ! is_string( $bytes ) ) {
			throw new RuntimeException( 'Private attachment could not be read.' );
		} return $bytes; }
	public function exists( string $storage_key ): bool {
		return $this->filesystem->exists( $this->path( $storage_key ) ); }
	public function delete( string $storage_key ): void {
		$path = $this->path( $storage_key );
		if ( $this->filesystem->exists( $path ) && ! $this->filesystem->delete( $path, false, 'f' ) ) {
			throw new RuntimeException( 'Private attachment could not be deleted.' );
		} }
	private function ensure_root(): void {
		if ( ! $this->filesystem->is_dir( $this->root ) && ! wp_mkdir_p( $this->root ) ) {
			throw new RuntimeException( 'Private attachment directory could not be created.' );
		} $guards = array(
			'index.php'  => "<?php\n// Silence is golden.\n",
			'.htaccess'  => "<IfModule mod_authz_core.c>\n\tRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n\tOrder allow,deny\n\tDeny from all\n</IfModule>\n",
			'web.config' => '<configuration><system.webServer><authorization><deny users="*" /></authorization></system.webServer></configuration>',
		);
		foreach ( $guards as $name => $contents ) {
			$path = rtrim( $this->root, '/\\' ) . '/' . $name;
			if ( ! $this->filesystem->exists( $path ) ) {
				$this->filesystem->put_contents( $path, $contents, FS_CHMOD_FILE );
			}
		} }
	private function path( string $storage_key ): string {
		if ( 1 !== preg_match( '/^[0-9a-f-]{36}$/', $storage_key ) ) {
			throw new RuntimeException( 'Invalid private storage key.' );
		} return rtrim( $this->root, '/\\' ) . '/' . $storage_key; }
}
