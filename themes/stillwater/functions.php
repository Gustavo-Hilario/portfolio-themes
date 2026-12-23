<?php
/**
 * Stillwater theme setup.
 *
 * @package Stillwater
 */

defined( 'ABSPATH' ) || exit;

const STILLWATER_LEAD  = 'I build small tools that remove daily annoyances.';
const STILLWATER_RANGE = 'Mac apps, WordPress and AI tools.';

require __DIR__ . '/inc/scene.php';
require __DIR__ . '/inc/gaps.php';
require __DIR__ . '/inc/about.php';
require __DIR__ . '/inc/demos.php';
require __DIR__ . '/inc/blocks.php';
require __DIR__ . '/inc/seo.php';
require __DIR__ . '/inc/shop.php';

add_action(
	'after_setup_theme',
	static function (): void {
		add_theme_support( 'editor-styles' );
		add_editor_style( array( 'assets/css/scene.css', 'assets/css/animals.css', 'assets/css/stillwater.css' ) );
	}
);

/**
 * Returns a cache-busting version that changes when any of the files does.
 *
 * @param string ...$paths Paths relative to the theme root.
 */
function stillwater_version( string ...$paths ): string {
	$files = array_filter( array_map( 'get_theme_file_path', $paths ), 'is_file' );
	return (string) max( array( 0, ...array_map( 'filemtime', $files ) ) );
}

add_action(
	'wp_enqueue_scripts',
	static function (): void {
		foreach ( array( 'scene', 'animals', 'stillwater' ) as $name ) {
			$file = "assets/css/$name.css";
			if ( is_file( get_theme_file_path( $file ) ) ) {
				wp_enqueue_style( "stillwater-$name", get_theme_file_uri( $file ), array(), stillwater_version( $file ) );
			}
		}

		$needs = static fn( string $name, string $how ): array => array(
			'id'     => "stillwater/$name",
			'import' => $how,
		);

		// The river: the paint is needed at once, the sound and the animals later.
		$creatures = array_map(
			static fn( string $path ): string => 'assets/js/animals/' . basename( $path ),
			(array) glob( get_theme_file_path( 'assets/js/animals/*.js' ) )
		);
		$animals   = array();
		foreach ( $creatures as $file ) {
			// These are imported by their place in the folder, so the address is the name. It leads to the newest version.
			$id = get_theme_file_uri( $file );
			wp_register_script_module( $id, $id, array(), stillwater_version( $file ) );
			$animals[] = array(
				'id'     => $id,
				'import' => 'dynamic',
			);
		}
		wp_register_script_module( 'stillwater/animals', get_theme_file_uri( 'assets/js/animals.js' ), $animals, stillwater_version( 'assets/js/animals.js', ...$creatures ) );
		$river = array();
		foreach ( array(
			'water' => 'static',
			'flood' => 'static',
			'sound' => 'dynamic',
		) as $name => $how ) {
			$file = "assets/js/$name.js";
			wp_register_script_module( "stillwater/$name", get_theme_file_uri( $file ), array(), stillwater_version( $file ) );
			$river[] = $needs( $name, $how );
		}
		$river[] = $needs( 'animals', 'dynamic' );

		// The tools load only when someone uses them.
		$tools = array();
		foreach ( array( 'emoji', 'switcher', 'capture', 'voice', 'demos', 'listbox' ) as $name ) {
			$file = "assets/js/$name.js";
			// emoji.js passes its own version on to the catalogue it fetches.
			$version = 'emoji' === $name ? stillwater_version( $file, 'assets/data/emoji.json' ) : stillwater_version( $file );
			wp_register_script_module( "stillwater/$name", get_theme_file_uri( $file ), array(), $version );
			$tools[] = $needs( $name, 'dynamic' );
		}

		foreach ( array(
			'scene' => $river,
			'main'  => $tools,
		) as $name => $modules ) {
			$file = "assets/js/$name.js";
			if ( is_file( get_theme_file_path( $file ) ) ) {
				wp_enqueue_script_module( "stillwater/$name", get_theme_file_uri( $file ), $modules, stillwater_version( $file ) );
			}
		}
	}
);

add_action(
	'wp_head',
	static function (): void {
		// Page changes are decided before the first paint, so this script can't wait for a file.
		$travel = get_theme_file_path( 'assets/js/travel.js' );
		$script = is_file( $travel ) ? (string) file_get_contents( $travel ) : "document.documentElement.classList.add( 'has-scripts' );"; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme file.
		wp_print_inline_script_tag( $script, array( 'data-home' => (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ) ) );
		// The next page has to be there when the paint draws back.
		if ( str_contains( (string) ( $GLOBALS['_wp_current_template_content'] ?? '' ), 'id="page"' ) ) {
			echo '<link rel="expect" href="#page" blocking="render">' . "\n";
		}
		// The names are set in this font, on every page.
		printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( get_theme_file_uri( 'assets/fonts/ysabeau.woff2' ) ) );
	},
	1
);

/**
 * Loads a page as soon as someone points at its link, so it is there when the paint has spread.
 */
add_filter(
	'wp_speculation_rules_configuration',
	static fn( $config ) => is_array( $config ) ? array(
		'mode'      => 'prerender',
		'eagerness' => 'moderate',
	) : $config
);

/**
 * Sends visitors to a project's place on the home page until its case study is written.
 */
add_action(
	'template_redirect',
	static function (): void {
		$project = stillwater_current_project();
		if ( $project && ! is_preview() && ! stillwater_has_case_study( $project ) ) {
			wp_safe_redirect( home_url( '/#project-' . $project->post_name ) );
			exit;
		}
	}
);

/**
 * Says whether one of the site's main pages is there to visit.
 *
 * @param string $name work, writing or about.
 */
function stillwater_has_place( string $name ): bool {
	if ( 'work' === $name ) {
		return post_type_exists( 'project' );
	}
	$page = get_page_by_path( $name );
	return $page instanceof WP_Post && 'publish' === $page->post_status;
}

add_filter(
	'render_block_core/navigation-link',
	static function ( string $html, array $block ): string {
		$url = $block['attrs']['url'] ?? '';
		return preg_match( '~^/(work|writing|about)/$~', $url, $found ) && ! stillwater_has_place( $found[1] ) ? '' : $html;
	},
	10,
	2
);

/**
 * Lists every place the switcher can jump to.
 *
 * @return array<int, array{name: string, url: string, tags: string[], hint: string}>
 */
function stillwater_destinations(): array {
	$home  = home_url( '/' );
	$place = static fn( string $name, string $url, string $tag, string $hint ): array => array(
		'name' => $name,
		'url'  => $url,
		'tags' => array( $tag ),
		'hint' => $hint,
	);
	$items = array( $place( 'Home', $home, 'site', 'A quiet river, with my name beside it' ) );
	if ( stillwater_has_place( 'work' ) ) {
		$items[] = $place( 'Work', $home . 'work/', 'site', 'All my projects on one page' );
	}
	foreach ( stillwater_projects() as $project ) {
		$items[] = array(
			'name' => stillwater_project_title( $project ),
			'url'  => stillwater_project_url( $project ),
			'tags' => stillwater_project_tags( $project ),
			'hint' => stillwater_plain( get_the_excerpt( $project ) ),
		);
	}
	if ( stillwater_has_place( 'writing' ) ) {
		$items[] = $place( 'Writing', $home . 'writing/', 'site', 'Blog posts' );
	}
	if ( stillwater_has_place( 'about' ) ) {
		$items[] = $place( 'About and contact', $home . 'about/', 'site', 'Who I am and how to reach me' );
	}
	if ( stillwater_offers_cv() ) {
		$items[] = $place( 'CV', $home . 'cv/', 'site', 'My work history, ready to save as a PDF' );
	}
	$items[] = $place( 'GitHub', 'https://github.com/Gustavo-Hilario', 'code', 'My public repositories' );
	return $items;
}

/**
 * Prints data for a script.
 *
 * @param string $id   Element id.
 * @param mixed  $data Data.
 */
function stillwater_print_data( string $id, $data ): void {
	printf( '<script type="application/json" id="%s">%s</script>' . "\n", esc_attr( $id ), wp_json_encode( $data, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON with its tags escaped.
}

add_action(
	'wp_footer',
	static function (): void {
		?>
		<div class="tools" role="group" aria-label="<?php esc_attr_e( 'Try my tools on this page', 'stillwater' ); ?>">
			<button type="button" class="tools__open" data-tools aria-expanded="false" aria-controls="tools-row"><?php esc_html_e( 'Tools', 'stillwater' ); ?></button>
			<div class="tools__row" id="tools-row">
				<button type="button" data-tool="emoji"><kbd aria-hidden="true">:</kbd> <?php esc_html_e( 'Emoji', 'stillwater' ); ?></button>
				<button type="button" data-tool="switcher"><kbd aria-hidden="true">⌘K</kbd> <?php esc_html_e( 'Jump to', 'stillwater' ); ?></button>
				<button type="button" data-tool="capture"><?php esc_html_e( 'Copy text', 'stillwater' ); ?></button>
				<button type="button" data-tool="voice" aria-pressed="false"><?php esc_html_e( 'Robot voice', 'stillwater' ); ?></button>
			</div>
		</div>
		<div class="controls" role="group" aria-label="<?php esc_attr_e( 'Sound and movement', 'stillwater' ); ?>">
			<button type="button" data-listen><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg><span><?php esc_html_e( 'Listen', 'stillwater' ); ?></span></button>
			<button type="button" data-hold aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8c3-2.4 6 2.4 9 0s6-2.4 9 0M3 13c3-2.4 6 2.4 9 0s6-2.4 9 0M3 18h18"/></svg><span><?php esc_html_e( 'Hold the water still', 'stillwater' ); ?></span></button>
		</div>
		<canvas class="flood" aria-hidden="true" hidden></canvas>
		<div class="toast" role="status" aria-live="polite"></div>
		<div class="screen-reader-text" role="status" aria-live="polite" data-say></div>
		<?php
		stillwater_print_data( 'stillwater-destinations', stillwater_destinations() );
		stillwater_print_data(
			'stillwater-data',
			array(
				'scenes'  => get_theme_file_uri( 'assets/scenes/' ),
				'animals' => get_theme_file_uri( 'assets/animals/' ),
				'version' => stillwater_pictures_version(),
				'home'    => (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ),
				/**
				 * Filters the address of the guitar recording. Nothing is requested while it is empty.
				 */
				'guitar'  => (string) apply_filters( 'stillwater_guitar', '' ),
			)
		);
	}
);

// Jetpack's share buttons belong on posts, not on projects or pages.
add_filter(
	'sharing_show',
	static fn( $show, $post = null ) => $show && 'post' === get_post_type( $post ),
	10,
	2
);
