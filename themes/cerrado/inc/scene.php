<?php
/**
 * The drawn parts: animals, viola strings and the ipê.
 *
 * @package Cerrado
 */

defined( 'ABSPATH' ) || exit;

/**
 * Returns the address of a theme file, with its version.
 *
 * @param string $path Path relative to the theme root.
 */
function cerrado_file( string $path ): string {
	return get_theme_file_uri( $path ) . '?ver=' . cerrado_version( $path );
}

/**
 * Returns a drawing as inline SVG, or nothing when there is none.
 *
 * @param string $name File name without extension.
 */
function cerrado_drawing( string $name ): string {
	static $drawings = array();
	if ( ! isset( $drawings[ $name ] ) ) {
		$path              = get_theme_file_path( 'assets/animals/' . sanitize_file_name( $name ) . '.svg' );
		$svg               = is_readable( $path ) ? trim( (string) file_get_contents( $path ) ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme file.
		$drawings[ $name ] = str_replace( '<svg ', '<svg aria-hidden="true" focusable="false" ', $svg );
	}
	return $drawings[ $name ];
}

/**
 * Returns a project's animal, standing on a string.
 *
 * @param string $slug Project slug.
 * @param string $link Address it leads to. The project's name carries the real link, so this one stays out of the tab order.
 */
function cerrado_animal( string $slug, string $link = '' ): string {
	$drawing = cerrado_drawing( $slug );
	if ( ! $drawing ) {
		return '';
	}
	$tag = $link ? sprintf( 'a href="%s" tabindex="-1" aria-hidden="true"', esc_url( $link ) ) : 'div aria-hidden="true"';
	return sprintf( '<%1$s class="perch perch--%2$s" data-animal="%2$s">%3$s</%4$s>', $tag, esc_attr( $slug ), $drawing, $link ? 'a' : 'div' );
}

/**
 * Returns a run of viola strings. Each pair has a thick and a thin string.
 *
 * They are plain lines until something plucks them (scene.js).
 *
 * @param int    $pairs How many pairs.
 * @param string $class Extra class.
 */
function cerrado_strip( int $pairs = 5, string $class = '' ): string {
	$lines = '';
	for ( $pair = 0; $pair < $pairs; $pair++ ) {
		$top    = $pairs > 1 ? 4 + 82 * pow( $pair / ( $pairs - 1 ), 1.15 ) : 30;
		$lines .= sprintf( '<i style="top:%1$.2f%%"></i><i style="top:calc(%1$.2f%% + var(--apart, 5px) + %2$.1fpx)"></i>', $top, $pair * 0.8 );
	}
	return sprintf( '<div class="strip %s" data-strip aria-hidden="true">%s</div>', esc_attr( $class ), $lines );
}

/**
 * Returns the ipê: trunk, and blossoms in pieces that sway on their own.
 *
 * @param string $guest Markup placed on a branch.
 */
function cerrado_tree( string $guest = '' ): string {
	$path = get_theme_file_path( 'assets/scene/tree.json' );
	$tree = json_decode( is_readable( $path ) ? (string) file_get_contents( $path ) : '', true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme file.
	if ( ! is_array( $tree ) ) {
		return '';
	}

	$layers = array(
		'back'  => '',
		'front' => '',
	);
	foreach ( $tree['pieces'] as $i => $piece ) {
		$layers[ $piece['layer'] ] .= sprintf(
			'<img class="tree__bloom" style="left:%s%%;top:%s%%;width:%s%%;--i:%d" src="%s" width="%d" height="%d" alt="" decoding="async">',
			$piece['left'],
			$piece['top'],
			$piece['width'],
			$i,
			esc_url( cerrado_file( 'assets/scene/' . $piece['file'] ) ),
			$piece['w'],
			$piece['h']
		);
	}

	return sprintf(
		'<div class="tree" style="--ratio:%s;--foot:%s%%">%s<img class="tree__wood" src="%s" alt="" decoding="async">%s%s</div>',
		$tree['ratio'],
		$tree['foot'],
		$layers['back'],
		esc_url( cerrado_file( 'assets/scene/trunk.webp' ) ),
		$layers['front'],
		$guest
	);
}
