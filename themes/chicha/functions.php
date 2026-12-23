<?php
/**
 * Chicha theme setup.
 *
 * @package Chicha
 */

defined( 'ABSPATH' ) || exit;

require __DIR__ . '/inc/demos.php';
require __DIR__ . '/inc/blocks.php';

add_action(
	'after_setup_theme',
	static function (): void {
		add_theme_support( 'editor-styles' );
		add_editor_style( 'assets/css/chicha.css' );
	}
);

/**
 * Returns a cache-busting version that changes when any of the files does.
 *
 * @param string ...$paths Paths relative to the theme root.
 */
function chicha_version( string ...$paths ): string {
	return (string) max( array_map( static fn( string $path ): int => (int) filemtime( get_theme_file_path( $path ) ), $paths ) );
}

add_action(
	'wp_enqueue_scripts',
	static function (): void {
		wp_enqueue_style(
			'chicha',
			get_theme_file_uri( 'assets/css/chicha.css' ),
			array(),
			chicha_version( 'assets/css/chicha.css' )
		);

		// The tools load only when someone uses them.
		$lazy = array();
		foreach ( array( 'emoji', 'switcher', 'capture', 'voice', 'demos', 'listbox' ) as $name ) {
			$file = "assets/js/$name.js";
			// emoji.js passes its own version on to the catalogue it fetches.
			$version = 'emoji' === $name ? chicha_version( $file, 'assets/data/emoji.json' ) : chicha_version( $file );
			wp_register_script_module( "chicha/$name", get_theme_file_uri( $file ), array(), $version );
			$lazy[] = array(
				'id'     => "chicha/$name",
				'import' => 'dynamic',
			);
		}
		wp_enqueue_script_module(
			'chicha/main',
			get_theme_file_uri( 'assets/js/main.js' ),
			$lazy,
			chicha_version( 'assets/js/main.js' )
		);
	}
);

add_action(
	'wp_head',
	static function (): void {
		// Runs before first paint so posters are laid out for scrolling from the start.
		echo "<script>(function(d){d.classList.add('js');try{if(!sessionStorage.chichaPrinted&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('is-printing');sessionStorage.chichaPrinted='1'}}catch(e){}})(document.documentElement)</script>\n";
	},
	1
);

/**
 * Sends visitors to a project's poster until its case study is written.
 */
add_action(
	'template_redirect',
	static function (): void {
		$project = is_singular( 'project' ) ? get_queried_object() : null;
		if ( $project instanceof WP_Post && ! is_preview() && ! chicha_has_case_study( $project ) ) {
			wp_safe_redirect( home_url( '/#project-' . $project->post_name ) );
			exit;
		}
	}
);

/**
 * Turns a title or excerpt into plain text for scripts.
 *
 * @param string $html Text that may hold tags and entities.
 */
function chicha_plain( string $html ): string {
	return html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' );
}

/**
 * Lists every place the switcher can jump to.
 *
 * @return array<int, array{name: string, url: string, tags: string[], hint: string}>
 */
function chicha_destinations(): array {
	$home  = home_url( '/' );
	$items = array(
		array(
			'name' => 'Home',
			'url'  => $home,
			'tags' => array( 'site' ),
			'hint' => 'The poster with my name on it',
		),
	);

	$items[] = array(
		'name' => 'Work',
		'url'  => $home . 'work/',
		'tags' => array( 'site' ),
		'hint' => 'All my projects on one page',
	);

	foreach ( chicha_projects() as $project ) {
		$items[] = array(
			'name' => chicha_plain( get_the_title( $project ) ),
			'url'  => chicha_has_case_study( $project ) ? get_permalink( $project ) : $home . '#project-' . $project->post_name,
			'tags' => chicha_project_tags( $project ),
			'hint' => chicha_plain( get_the_excerpt( $project ) ),
		);
	}

	$items[] = array(
		'name' => 'Writing',
		'url'  => $home . 'writing/',
		'tags' => array( 'site' ),
		'hint' => 'Blog posts',
	);
	$items[] = array(
		'name' => 'About and contact',
		'url'  => $home . 'about/',
		'tags' => array( 'site' ),
		'hint' => 'Who I am, my CV and how to reach me',
	);
	$items[] = array(
		'name' => 'GitHub',
		'url'  => 'https://github.com/Gustavo-Hilario',
		'tags' => array( 'code' ),
		'hint' => 'My public repositories',
	);

	return $items;
}

add_action(
	'wp_footer',
	static function (): void {
		?>
		<div class="tabs" role="group" aria-label="<?php esc_attr_e( 'Try my tools on this page', 'chicha' ); ?>">
			<button type="button" class="tabs__tab" data-tool="emoji"><span class="tabs__key" aria-hidden="true">:</span> Emoji</button>
			<button type="button" class="tabs__tab" data-tool="switcher"><span class="tabs__key" aria-hidden="true">⌘K</span> Jump to</button>
			<button type="button" class="tabs__tab" data-tool="capture"><span class="tabs__key" aria-hidden="true">[ ]</span> Copy text</button>
			<button type="button" class="tabs__tab" data-tool="voice" aria-pressed="false"><span class="tabs__key" aria-hidden="true">“”</span> Robot voice</button>
		</div>
		<div class="toast" role="status" aria-live="polite"></div>
		<div class="screen-reader-text" role="status" aria-live="polite" data-say></div>
		<script type="application/json" id="chicha-destinations"><?php echo wp_json_encode( chicha_destinations(), JSON_HEX_TAG | JSON_UNESCAPED_SLASHES ); ?></script>
		<?php
	}
);

// Jetpack's share buttons belong on posts, not on projects or pages.
add_filter(
	'sharing_show',
	static fn( $show, $post = null ) => $show && 'post' === get_post_type( $post ),
	10,
	2
);
