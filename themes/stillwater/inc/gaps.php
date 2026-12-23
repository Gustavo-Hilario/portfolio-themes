<?php
/**
 * Gaps: words in square brackets that wait for the site's owner, such as
 * "[Your job title]". Someone who can edit the site sees them. Visitors don't.
 *
 * Everything above the last part of this file is a pure function, so it can be
 * checked without a page. The callers limit it to the About page, the CV and this
 * theme's own blocks, because brackets anywhere else are the writer's own.
 *
 * @package Stillwater
 */

defined( 'ABSPATH' ) || exit;

/**
 * Says whether a text holds one placeholder and nothing else.
 *
 * @param string $html Text that may hold tags.
 */
function stillwater_is_gap( string $html ): bool {
	return 1 === preg_match( '/^\[[^\[\]]+\]\.?$/u', trim( wp_strip_all_tags( $html ) ) );
}

/**
 * Returns a paragraph without its gaps, or nothing when a gap was all it had.
 *
 * @param string $paragraph A whole paragraph element.
 */
function stillwater_fill_paragraph( string $paragraph ): string {
	if ( stillwater_is_gap( $paragraph ) ) {
		return '';
	}
	// A contact sentence that isn't written yet leaves "also" with nothing before it.
	$paragraph = (string) preg_replace( '/(<p\b[^>]*>)\s*\[[^\[\]]+\]\s+You can also find me on /u', '$1You can find me on ', $paragraph );
	// A gap that stands as its own sentence goes, and the sentences around it stay. Code keeps its brackets.
	return (string) preg_replace( '/(?<=[.!?]|[.!?]\s|>)\s*\[\p{Lu}[^\[\]<>]*\s[^\[\]<>]*\]\.?(?=\s|<\/p>)/u', '', $paragraph );
}

/**
 * Returns a table without the rows that are only gaps, or nothing when no row is left.
 *
 * @param string $table A whole table block.
 */
function stillwater_fill_table( string $table ): string {
	$rows  = 0;
	$table = (string) preg_replace_callback(
		'~<tr\b[^>]*>.*?</tr>~s',
		static function ( array $row ) use ( &$rows ): string {
			if ( ! str_contains( $row[0], '<td' ) ) {
				return $row[0];
			}
			$filled = false;
			$text   = (string) preg_replace_callback(
				'~(<td\b[^>]*>)(.*?)(</td>)~s',
				static function ( array $cell ) use ( &$filled ): string {
					if ( stillwater_is_gap( $cell[2] ) ) {
						return $cell[1] . $cell[3];
					}
					$filled = $filled || '' !== trim( wp_strip_all_tags( $cell[2] ) );
					return $cell[0];
				},
				$row[0]
			);
			if ( ! $filled ) {
				return '';
			}
			++$rows;
			return $text;
		},
		$table
	);
	return $rows ? $table : '';
}

/**
 * Returns a page's content without its gaps. A heading goes when nothing is left under it.
 *
 * @param string $html Rendered content.
 */
function stillwater_fill_gaps( string $html ): string {
	$sections = preg_split( '~(?=<h[2-6]\b)~', $html );
	$kept     = '';
	foreach ( is_array( $sections ) ? $sections : array( $html ) as $section ) {
		$filled = (string) preg_replace_callback( '~<p\b[^>]*>.*?</p>~s', static fn( array $m ): string => stillwater_fill_paragraph( $m[0] ), $section );
		$filled = (string) preg_replace_callback( '~<figure\b[^>]*\bwp-block-table\b[^>]*>.*?</figure>~s', static fn( array $m ): string => stillwater_fill_table( $m[0] ), $filled );
		$filled = (string) preg_replace_callback( '~<li\b[^>]*>(?:(?!<li\b).)*?</li>|<div\b[^>]*\bwp-block-button\b[^>]*>(?:(?!<div\b).)*?</div>~s', static fn( array $m ): string => stillwater_is_gap( $m[0] ) ? '' : $m[0], $filled );
		$body   = (string) preg_replace( '~^<(h[2-6])\b.*?</\1>~s', '', $filled );
		if ( $filled !== $section && '' === trim( wp_strip_all_tags( $body ) ) && ! preg_match( '~<(img|video|audio|iframe|form|input)\b~', $body ) ) {
			continue;
		}
		$kept .= $filled;
	}
	return $kept;
}

/**
 * Says whether a CV has a job in it that visitors can read.
 *
 * @param string $html The CV page's content.
 */
function stillwater_content_has_cv( string $html ): bool {
	return 1 === preg_match( '~\bid=["\']experience["\'][^>]*>(?:(?!<h2\b).)*?<h3\b~s', stillwater_fill_gaps( $html ) );
}

/* Who sees what ----------------------------------------------------------- */

/**
 * Says whether the person looking at the page sees the gaps.
 */
function stillwater_shows_gaps(): bool {
	return current_user_can( 'edit_posts' );
}

/**
 * Returns a block's words, or nothing when they are a gap and the visitor can't edit.
 *
 * @param string $words Words from a block attribute.
 */
function stillwater_words( string $words ): string {
	return stillwater_shows_gaps() || ! stillwater_is_gap( $words ) ? $words : '';
}

/**
 * Says whether the person looking at the page should be offered the CV.
 *
 * Visitors get it once it is published and has a job in it. Its owner also gets it while it is private.
 */
function stillwater_offers_cv(): bool {
	static $offers = null;
	if ( null === $offers ) {
		$cv     = get_page_by_path( 'cv' );
		$offers = $cv instanceof WP_Post
			&& in_array( $cv->post_status, array( 'publish', 'private' ), true )
			&& ( stillwater_shows_gaps() ? current_user_can( 'read_post', $cv->ID ) : 'publish' === $cv->post_status && stillwater_content_has_cv( $cv->post_content ) );
	}
	return $offers;
}

/**
 * Returns a link to the CV's address, or nothing when it leads to a CV that isn't there.
 *
 * @param string $url   Address.
 * @param string $label Words of the link.
 */
function stillwater_cv_link( string $url, string $label ): string {
	if ( '' === $url || ( str_ends_with( $url, '/cv/' ) && ! stillwater_offers_cv() ) ) {
		return '';
	}
	return sprintf( '<a href="%s">%s</a>', esc_url( $url ), esc_html( $label ) );
}
