<?php
/**
 * The words and picture that search engines and shared links show.
 *
 * Yoast SEO and Jetpack print these tags when they are active. The theme then
 * only fills in what they have nothing for, so no tag appears twice.
 *
 * @package Stillwater
 */

defined( 'ABSPATH' ) || exit;

/**
 * Returns the home page's description: the lead line and the range line.
 */
function stillwater_home_description(): string {
	return STILLWATER_LEAD . ' ' . STILLWATER_RANGE;
}

/**
 * Returns the picture for shared links.
 */
function stillwater_share_picture(): string {
	return stillwater_picture( 'assets/share.jpg' );
}

/**
 * Says what the picture for shared links shows.
 */
function stillwater_share_picture_alt(): string {
	return __( 'Watercolor of a misty river with a kingfisher and a mockingbird, and the words: I build small tools that remove daily annoyances.', 'stillwater' );
}

/**
 * Says whether a plugin prints the tags for shared links on this page.
 *
 * Yoast can be active and still print nothing, so its head action is what counts. It runs before the theme's.
 */
function stillwater_seo_is_covered(): bool {
	return did_action( 'wpseo_head' ) || apply_filters( 'jetpack_enable_open_graph', false );
}

// Yoast SEO: fill the description and the picture only when nobody has set one.
foreach ( array( 'wpseo_metadesc', 'wpseo_opengraph_desc' ) as $stillwater_filter ) {
	add_filter(
		$stillwater_filter,
		static fn( $words ) => '' === trim( (string) $words ) && is_front_page() ? stillwater_home_description() : $words
	);
}
unset( $stillwater_filter );

add_action(
	'wpseo_add_opengraph_additional_images',
	static function ( $images ): void {
		// Yoast adds its default picture after this, and only when there is none yet.
		$default = class_exists( 'WPSEO_Options' ) && ( WPSEO_Options::get( 'og_default_image_id' ) || WPSEO_Options::get( 'og_default_image' ) );
		if ( ! $default && is_object( $images ) && method_exists( $images, 'has_images' ) && ! $images->has_images() && ! has_post_thumbnail( get_queried_object_id() ) ) {
			$images->add_image(
				array(
					'url'    => stillwater_share_picture(),
					'width'  => 1200,
					'height' => 630,
					'type'   => 'image/jpeg',
					'alt'    => stillwater_share_picture_alt(),
				)
			);
		}
	}
);

// Yoast calls the home page "Home - Site name". The site's name alone says more, so that title is replaced and one written by hand stays.
foreach ( array( 'wpseo_title', 'wpseo_opengraph_title' ) as $stillwater_filter ) {
	add_filter(
		$stillwater_filter,
		static function ( $title ) {
			if ( ! is_front_page() || is_home() ) {
				return $title;
			}
			$page = preg_quote( get_the_title( (int) get_option( 'page_on_front' ) ), '/' );
			$site = get_bloginfo( 'name' );
			return preg_match( '/^' . $page . '\W+' . preg_quote( $site, '/' ) . '$/u', (string) $title ) ? $site : $title;
		}
	);
}

// The list of projects is called Work everywhere else on the site.
foreach ( array( 'wpseo_title', 'wpseo_opengraph_title' ) as $stillwater_filter ) {
	add_filter(
		$stillwater_filter,
		static fn( $title ) => is_post_type_archive( 'project' ) ? str_replace( array( 'Projects Archive', 'Projects' ), __( 'Work', 'stillwater' ), (string) $title ) : $title
	);
}
unset( $stillwater_filter );
add_filter(
	'document_title_parts',
	static function ( array $parts ): array {
		if ( is_post_type_archive( 'project' ) ) {
			$parts['title'] = __( 'Work', 'stillwater' );
		}
		return $parts;
	}
);

// Jetpack: the same two, on the home page.
add_filter(
	'jetpack_open_graph_tags',
	static function ( $tags ) {
		if ( is_array( $tags ) && is_front_page() ) {
			$tags['og:description']  = stillwater_home_description();
			$tags['og:image']        = stillwater_share_picture();
			$tags['og:image:width']  = 1200;
			$tags['og:image:height'] = 630;
			$tags['og:image:alt']    = stillwater_share_picture_alt();
		}
		return $tags;
	}
);

// Neither of them: print the basics.
add_action(
	'wp_head',
	static function (): void {
		if ( did_action( 'wpseo_head' ) ) {
			return;
		}
		$about = is_front_page() ? stillwater_home_description() : '';
		if ( ! $about && is_singular() ) {
			$about = stillwater_plain( get_the_excerpt( get_queried_object_id() ) );
			$about = is_page( 'about' ) ? '' : $about;
		}
		if ( $about && is_front_page() ) {
			printf( '<meta name="description" content="%s">' . "\n", esc_attr( $about ) );
		}
		if ( stillwater_seo_is_covered() ) {
			return;
		}
		$tags = array_filter(
			array(
				'og:title'        => wp_get_document_title(),
				'og:description'  => $about,
				'og:type'         => is_singular( 'post' ) ? 'article' : 'website',
				'og:site_name'    => get_bloginfo( 'name' ),
				'og:image'        => stillwater_share_picture(),
				'og:image:width'  => '1200',
				'og:image:height' => '630',
				'og:image:alt'    => stillwater_share_picture_alt(),
				'twitter:card'    => 'summary_large_image',
			)
		);
		foreach ( $tags as $name => $content ) {
			printf( '<meta property="%s" content="%s">' . "\n", esc_attr( $name ), esc_attr( $content ) );
		}
	},
	5
);
