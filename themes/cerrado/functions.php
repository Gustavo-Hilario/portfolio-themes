<?php
/**
 * Cerrado theme setup.
 *
 * @package Cerrado
 */

defined( 'ABSPATH' ) || exit;

require __DIR__ . '/inc/lettering.php';
require __DIR__ . '/inc/scene.php';
require __DIR__ . '/inc/demos.php';
require __DIR__ . '/inc/blocks.php';

add_action(
	'after_setup_theme',
	static function (): void {
		add_theme_support( 'editor-styles' );
		add_editor_style( array( 'assets/css/scene.css', 'assets/css/cerrado.css' ) );
	}
);

/**
 * Returns a cache-busting version that changes when any of the files does.
 *
 * @param string ...$paths Paths relative to the theme root.
 */
function cerrado_version( string ...$paths ): string {
	return (string) max( array_map( static fn( string $path ): int => (int) filemtime( get_theme_file_path( $path ) ), $paths ) );
}

add_action(
	'wp_enqueue_scripts',
	static function (): void {
		foreach ( array( 'scene', 'cerrado' ) as $name ) {
			wp_enqueue_style( "cerrado-$name", get_theme_file_uri( "assets/css/$name.css" ), array(), cerrado_version( "assets/css/$name.css" ) );
		}

		// The tools load only when someone uses them.
		$lazy = array();
		foreach ( array( 'emoji', 'switcher', 'capture', 'voice', 'demos', 'listbox' ) as $name ) {
			$file = "assets/js/$name.js";
			// emoji.js passes its own version on to the catalogue it fetches.
			$version = 'emoji' === $name ? cerrado_version( $file, 'assets/data/emoji.json' ) : cerrado_version( $file );
			wp_register_script_module( "cerrado/$name", get_theme_file_uri( $file ), array(), $version );
			$lazy[] = array(
				'id'     => "cerrado/$name",
				'import' => 'dynamic',
			);
		}
		wp_enqueue_script_module( 'cerrado/scene', get_theme_file_uri( 'assets/js/scene.js' ), array(), cerrado_version( 'assets/js/scene.js' ) );
		wp_enqueue_script_module( 'cerrado/main', get_theme_file_uri( 'assets/js/main.js' ), $lazy, cerrado_version( 'assets/js/main.js' ) );
	}
);

add_action(
	'wp_head',
	static function (): void {
		// Page transitions are decided before first paint, so this script cannot wait for a file.
		$travel = (string) file_get_contents( get_theme_file_path( 'assets/js/travel.js' ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme file.
		wp_print_inline_script_tag( $travel, array( 'data-home' => (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ) ) );
		// The page that rises has to be there when it starts to move.
		echo '<link rel="expect" href="#page" blocking="render">' . "\n";
	},
	1
);

/**
 * Loads a page as soon as someone points at its link, so the strings move at once.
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
		$project = is_singular( 'project' ) ? get_queried_object() : null;
		if ( $project instanceof WP_Post && ! is_preview() && ! cerrado_has_case_study( $project ) ) {
			wp_safe_redirect( home_url( '/#project-' . $project->post_name ) );
			exit;
		}
	}
);

// Each project's page has its own ground color.
add_filter(
	'body_class',
	static function ( array $classes ): array {
		$project = is_singular( 'project' ) ? get_queried_object() : null;
		if ( $project instanceof WP_Post ) {
			$classes[] = 'ground--' . $project->post_name;
		}
		return $classes;
	}
);

/**
 * Turns a title or excerpt into plain text for scripts.
 *
 * @param string $html Text that may hold tags and entities.
 */
function cerrado_plain( string $html ): string {
	return html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' );
}

/**
 * About is shared with the first theme, so its words on how the site looks are
 * swapped as the page is shown. The saved text stays as it is.
 */
add_filter(
	'the_content',
	static function ( string $content ): string {
		if ( ! is_page( 'about' ) ) {
			return $content;
		}
		return strtr(
			$content,
			array(
				'The look comes from chicha posters, the neon ones that announce cumbia concerts on the walls of Lima.' => 'The look comes from Goiás. The tree is an ipê, which flowers in the dry season, after its leaves have dropped. The strings belong to a viola caipira, the ten-string guitar of sertanejo music. The letters follow the Art Deco signs of Goiânia.',
				'use Copy text to drag over a poster and read its letters' => 'use Copy text to drag over a title and read its letters',
				'If your system asks for less motion, the posters stay still.' => 'If your system asks for less motion, the tree and the strings stay still.',
			)
		);
	},
	20
);

/**
 * Lists every place the switcher can jump to.
 *
 * @return array<int, array{name: string, url: string, tags: string[], hint: string}>
 */
function cerrado_destinations(): array {
	$home  = home_url( '/' );
	$place = static fn( string $name, string $url, string $tag, string $hint ): array => array(
		'name' => $name,
		'url'  => $url,
		'tags' => array( $tag ),
		'hint' => $hint,
	);
	$items = array(
		$place( 'Home', $home, 'site', 'The ipê at dusk, with my name beside it' ),
		$place( 'Work', $home . 'work/', 'site', 'All my projects on one page' ),
	);
	foreach ( cerrado_projects() as $project ) {
		$items[] = array(
			'name' => cerrado_plain( get_the_title( $project ) ),
			'url'  => cerrado_project_url( $project ),
			'tags' => cerrado_project_tags( $project ),
			'hint' => cerrado_plain( get_the_excerpt( $project ) ),
		);
	}
	$items[] = $place( 'Writing', $home . 'writing/', 'site', 'Blog posts' );
	$items[] = $place( 'About and contact', $home . 'about/', 'site', 'Who I am, my CV and how to reach me' );
	$items[] = $place( 'GitHub', 'https://github.com/Gustavo-Hilario', 'code', 'My public repositories' );
	return $items;
}

add_action(
	'wp_footer',
	static function (): void {
		?>
		<div class="tabs" role="group" aria-label="<?php esc_attr_e( 'Try my tools on this page', 'cerrado' ); ?>">
			<button type="button" class="tabs__tab" data-tool="emoji"><span class="tabs__key" aria-hidden="true">:</span> Emoji</button>
			<button type="button" class="tabs__tab" data-tool="switcher"><span class="tabs__key" aria-hidden="true">⌘K</span> Jump to</button>
			<button type="button" class="tabs__tab" data-tool="capture"><span class="tabs__key" aria-hidden="true">[ ]</span> Copy text</button>
			<button type="button" class="tabs__tab" data-tool="voice" aria-pressed="false"><span class="tabs__key" aria-hidden="true">“”</span> Robot voice</button>
		</div>
		<div class="toast" role="status" aria-live="polite"></div>
		<div class="screen-reader-text" role="status" aria-live="polite" data-say></div>
		<script type="application/json" id="cerrado-destinations"><?php echo wp_json_encode( cerrado_destinations(), JSON_HEX_TAG | JSON_UNESCAPED_SLASHES ); ?></script>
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
