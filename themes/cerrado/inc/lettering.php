<?php
/**
 * Lettering after the Art Deco signs of Goiânia: tall geometric capitals with
 * one groove cut through each stroke. Letters are centre lines, so any word
 * can be set without drawing it first.
 *
 * @package Cerrado
 */

defined( 'ABSPATH' ) || exit;

/**
 * Returns a letter's centre line inside a box 200 units tall.
 *
 * @param string $letter Capital letter.
 * @param float  $w      Width of the box.
 */
function cerrado_glyph( string $letter, float $w ): string {
	$r = $w - 22;       // Right stem.
	$m = $w / 2;        // Middle.
	$x = $m - 22;       // Radius of a full bowl.
	$o = $r + 22;       // Outer edge.
	$b = $m + 8;        // Where the bowls of B, P and R begin.
	$k = $r - $b;       // And their radius.

	return match ( $letter ) {
		'A' => "M22 200V75A$x 53 0 0 1 $r 75V200M22 138H$r",
		'Ã' => "M22 200V113A$x 53 0 0 1 $r 113V200M22 156H$r",
		'B' => "M$b 98A$k 40 0 0 1 $b 178H22V22H$m" . 'A' . ( $k + 2 ) . " 38 0 0 1 $m 98H22",
		'C' => "M$r 72A$x 50 0 0 0 22 75V125A$x 50 0 0 0 $r 128",
		'D' => "M22 100V22H$m" . 'A' . ( $r - $m ) . " 78 0 0 1 $m 178H22Z",
		'E' => "M$o 22H22V178H{$o}M22 100H" . ( $r + 8 ),
		'F' => "M$o 22H22V200M22 104H" . ( $r + 8 ),
		'G' => "M$r 75A$x 53 0 0 0 22 75V125A$x 53 0 0 0 $r 125V108H$m",
		'H' => "M22 0V200M$r 0V200M22 124H$r",
		'I' => 'M22 0V200',
		'J' => "M$r 0V125A$x 53 0 0 1 22 125V112",
		'K' => 'M22 0V200M' . ( $r + 8 ) . ' -20L58 100L' . ( $r + 12 ) . ' 222',
		'L' => "M22 0V178H$o",
		'M' => "M22 200V22H{$r}V200M$m 22V200",
		'N' => "M22 200V22H$m" . 'A' . ( $r - $m ) . " 53 0 0 1 $r 75V200",
		'O' => "M$m 22A$x 53 0 0 1 $r 75V125A$x 53 0 0 1 22 125V75A$x 53 0 0 1 $m 22Z",
		'P' => "M22 200V22H$m" . 'A' . ( $r - $m ) . " 50 0 0 1 $m 122H22",
		'Q' => "M$m 22A$x 53 0 0 1 $r 75V125A$x 53 0 0 1 22 125V75A$x 53 0 0 1 $m 22ZM$m 128L" . ( $r + 14 ) . ' 214',
		'R' => "M22 200V22H$m" . 'A' . ( $r - $m ) . " 48 0 0 1 $m 118H22M" . ( $m - 4 ) . ' 118L' . ( $r + 10 ) . ' 222',
		'S' => "M$r 68A$x 46 0 0 0 22 66C22 112 $r 88 $r 134A$x 44 0 0 1 22 132",
		'T' => "M0 22H{$o}M$m 22V200",
		'U' => "M22 0V125A$x 53 0 0 0 $r 125V0",
		'V' => "M14 -20L$m 172L" . ( $r + 8 ) . ' -20',
		'W' => 'M12 -20L' . ( $w * 0.28 ) . " 164L$m 44L" . ( $w * 0.72 ) . ' 164L' . ( $w - 12 ) . ' -20',
		'X' => 'M8 -20L' . ( $r + 14 ) . ' 220M' . ( $r + 14 ) . ' -20L8 220',
		'Y' => "M12 -20L$m 104L" . ( $r + 10 ) . " -20M$m 96V200",
		'Z' => "M0 22H{$r}L22 178H$o",
		'?' => "M22 66A$x 46 0 0 1 $r 66C$r 104 $m 98 $m 144M$m 164V200",
		default => '',
	};
}

/**
 * Returns the width of a letter's box.
 *
 * @param string $letter Capital letter.
 */
function cerrado_glyph_width( string $letter ): int {
	return array(
		'I' => 44,
		'M' => 196,
		'W' => 232,
		'E' => 122,
		'F' => 122,
		'L' => 124,
		'J' => 132,
		'T' => 134,
		'S' => 142,
		'C' => 146,
		'?' => 132,
	)[ $letter ] ?? 150;
}

/**
 * Sets one or more lines in deco letters, with the plain text for everyone else.
 * Lines after the first stretch to the width of the widest one.
 *
 * @param string|string[] $lines Text, or one string per line.
 */
function cerrado_lettering( $lines ): string {
	$lines = (array) $lines;
	$plain = implode( ' ', $lines );
	if ( '' === trim( $plain ) ) {
		return '';
	}
	$rows  = array();
	foreach ( $lines as $line ) {
		$rows[] = mb_str_split( mb_strtoupper( $line ) );
	}

	foreach ( array_merge( ...$rows ) as $letter ) {
		if ( ' ' !== $letter && '' === cerrado_glyph( $letter, 150 ) ) {
			// A sign the alphabet lacks. Set the words in the text face instead.
			return '<span class="lettering-text">' . esc_html( $plain ) . '</span>';
		}
	}

	$gap     = 15;
	$measure = static fn( array $row ): int => array_sum( array_map( static fn( string $l ): int => ' ' === $l ? 60 : cerrado_glyph_width( $l ), $row ) ) + $gap * ( count( $row ) - 1 );
	$widest  = max( array_map( $measure, $rows ) );
	if ( $widest > 2200 ) {
		// Too long for one line of drawn letters on a phone.
		return '<span class="lettering-text">' . esc_html( $plain ) . '</span>';
	}
	$height  = 222 * count( $rows ) - 22;
	$strokes = '';
	$accents = '';
	$i       = 0;

	foreach ( $rows as $n => $row ) {
		// Spread what a short line lacks over its letters. The I keeps its width.
		$spare = $widest - $measure( $row );
		$grow  = count( array_filter( $row, static fn( string $l ): bool => ! in_array( $l, array( 'I', ' ' ), true ) ) );
		$extra = $spare && $grow ? $spare / $grow : 0;
		$x     = 0;
		foreach ( $row as $letter ) {
			if ( ' ' === $letter ) {
				$x += 60 + $gap;
				continue;
			}
			$w        = cerrado_glyph_width( $letter ) + ( 'I' === $letter ? 0 : $extra );
			$strokes .= sprintf(
				'<svg x="%s" y="%d" width="%s" height="200" overflow="hidden"><path pathLength="1" style="--i:%d" d="%s"/></svg>',
				round( $x, 1 ),
				$n * 222,
				round( $w, 1 ),
				$i++,
				cerrado_glyph( $letter, round( $w, 1 ) )
			);
			if ( 'Ã' === $letter ) {
				$accents .= sprintf( '<path d="M%1$s %2$sc16 -22 30 -18 45 -9s29 13 45 -9"/>', round( $x + $w / 2 - 45, 1 ), $n * 222 + 26 );
			}
			$x += $w + $gap;
		}
	}

	$id = wp_unique_id( 'letters-' );
	return sprintf(
		'<span class="screen-reader-text">%1$s</span><svg class="lettering" viewBox="0 0 %2$d %3$d" aria-hidden="true" focusable="false"><mask id="%4$s" maskUnits="userSpaceOnUse" x="0" y="0" width="%2$d" height="%3$d"><g class="lettering__ink" fill="none" stroke="#fff" stroke-width="44" stroke-miterlimit="8">%5$s</g><g fill="none" stroke="#000" stroke-width="5" stroke-miterlimit="8">%5$s</g><g fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round">%6$s</g></mask><rect width="%2$d" height="%3$d" fill="currentColor" mask="url(#%4$s)"/></svg>',
		esc_html( $plain ),
		$widest,
		$height,
		$id,
		$strokes,
		$accents
	);
}
