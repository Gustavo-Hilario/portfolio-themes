<?php
/**
 * The About page and the CV. The saved text of About is shared with other themes,
 * so the words that belong to this one are put in as the page is shown.
 *
 * @package Stillwater
 */

defined( 'ABSPATH' ) || exit;

/**
 * Returns the About text with this theme's own words.
 *
 * @param string $content Rendered content.
 */
function stillwater_about_words( string $content ): string {
	$content = (string) preg_replace( '/The look comes from [^.<]*\./u', 'The look comes from my mornings: a river, a cup of coffee, a book and a guitar. The drawings start in pencil, and the paint soaks in when you stop moving.', $content, 1 );
	$content = strtr(
		$content,
		array(
			'drag over a poster'     => 'drag over a title',
			'the posters stay still' => 'the water stays still',
		)
	);
	$morning = '<p class="wp-block-paragraph">I start early, with prayer, meditation and a cup of coffee. Then I sit in silence outside before I read or build anything.</p>';
	$after   = strpos( $content, '</p>' );
	return false === $after ? $morning . $content : substr_replace( $content, '</p>' . "\n" . $morning, $after, 4 );
}

/**
 * Returns the About text without its part about the CV.
 *
 * @param string $content Rendered content.
 */
function stillwater_without_cv( string $content ): string {
	return (string) preg_replace( '~<h2\b[^>]*\bid=["\']cv["\'][^>]*>.*?(?=<h2\b|\z)~s', '', $content, 1 );
}

add_filter(
	'the_content',
	static function ( string $content ): string {
		$post = get_post();
		if ( ! $post instanceof WP_Post || 'page' !== $post->post_type || ! in_array( $post->post_name, array( 'about', 'cv' ), true ) ) {
			return $content;
		}
		if ( 'about' === $post->post_name ) {
			$content = stillwater_about_words( $content );
			$content = stillwater_offers_cv() ? $content : stillwater_without_cv( $content );
		}
		return stillwater_shows_gaps() ? $content : stillwater_fill_gaps( $content );
	},
	20
);
