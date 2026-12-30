<?php
/**
 * The painted scenes.
 *
 * @package Stillwater
 */

defined( 'ABSPATH' ) || exit;

/**
 * Returns the width and height of a scene's finished picture.
 *
 * @param string $name Scene name.
 * @return array{int, int}
 */
function stillwater_scene_size( string $name ): array {
	return array(
		'hero'   => array( 1440, 900 ),
		'coffee' => array( 1000, 733 ),
		'walk'   => array( 1200, 1600 ),
		'brook'  => array( 1600, 346 ),
	)[ $name ] ?? array( 1440, 866 );
}

/**
 * Returns the scene that belongs to a project. A project without its own gets the bend of the river.
 *
 * @param string $slug Project slug.
 */
function stillwater_project_scene( string $slug ): string {
	return array(
		'llamemojis'         => 'meadow',
		'textcap'            => 'bend',
		'devproj'            => 'pool',
		'ghostwriter'        => 'bough',
		// No animal of their own: they borrow a drawing, never the one just above them on the home page.
		'rats-finance'       => 'pool',
		'life-dashboard'     => 'meadow',
		'wedding-invitation' => 'bough',
	)[ $slug ] ?? 'bend';
}

/**
 * Returns the projects that have an animal, in the order they stand on the Work page.
 *
 * @return string[]
 */
function stillwater_animals(): array {
	return array( 'llamemojis', 'textcap', 'devproj', 'ghostwriter' );
}

/**
 * Returns the newest file time among the pictures, so every address changes with them.
 */
function stillwater_pictures_version(): string {
	static $version = null;
	if ( null === $version ) {
		$files   = array_merge(
			(array) glob( get_theme_file_path( 'assets/scenes/*.{webp,png}' ), GLOB_BRACE ),
			(array) glob( get_theme_file_path( 'assets/animals/*.webp' ) )
		);
		$version = (string) max( array( 1, ...array_map( 'filemtime', array_filter( $files, 'is_file' ) ) ) );
	}
	return $version;
}

/**
 * Returns the address of a picture, with its version.
 *
 * @param string $path Path relative to the theme root.
 */
function stillwater_picture( string $path ): string {
	return get_theme_file_uri( $path ) . '?ver=' . stillwater_pictures_version();
}

/**
 * Returns a scene: the canvas for the wet paint, the finished picture for browsers
 * that can't run it, and a place for the animal.
 *
 * @param string $name   Scene name.
 * @param string $animal Slug of the project whose animal lives here. The walk holds all four.
 * @param string $extra  Extra class.
 */
function stillwater_scene( string $name, string $animal = '', string $extra = '' ): string {
	static $first = true;
	$loading = $first ? 'eager' : 'lazy';
	$first   = false;

	$animals = 'walk' === $name ? stillwater_animals() : array_intersect( array( $animal ), stillwater_animals() );
	$places  = '';
	foreach ( $animals as $slug ) {
		$places .= sprintf( '<div class="animal" data-animal="%s" aria-hidden="true"></div>', esc_attr( $slug ) );
	}

	list( $width, $height ) = stillwater_scene_size( $name );

	// The live painting's pictures are larger, and rounding gives them a slightly different shape. The scripts place everything by that shape.
	$art   = wp_getimagesize( get_theme_file_path( "assets/scenes/$name-1.webp" ) );
	$ratio = $art ? $art[0] / $art[1] : $width / $height;
	return sprintf(
		'<div class="%1$s" data-scene="%2$s" data-ratio="%9$s"%3$s><canvas class="water" aria-hidden="true"></canvas><img class="plain" src="%4$s" alt="" width="%5$d" height="%6$d" loading="%7$s" decoding="async">%8$s</div>',
		esc_attr( trim( "scene scene--$name $extra" ) ),
		esc_attr( $name ),
		1 === count( $animals ) ? sprintf( ' data-animal="%s"', esc_attr( (string) reset( $animals ) ) ) : '',
		esc_url( stillwater_picture( "assets/scenes/$name-plain.webp" ) ),
		$width,
		$height,
		$loading,
		$places,
		esc_attr( (string) $ratio )
	);
}
