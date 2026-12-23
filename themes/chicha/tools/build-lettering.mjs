/**
 * Draws the poster lettering.
 *
 * Takes the Chango typeface, bends each word to fill a curved envelope the way
 * chicha sign painters fit words to a poster, and writes flat, layered SVGs.
 *
 * Usage: node build-lettering.mjs <path-to-Chango-Regular.ttf> <output-dir>
 * Needs `opentype.js` installed next to the font file.
 *
 * To add a project, add `slug` and `slug-tall` entries to POSTERS.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const require = createRequire( resolve( process.argv[ 2 ] ) );
const opentype = require( 'opentype.js' );

const [ , , fontPath, outDir ] = process.argv;
const buffer = readFileSync( fontPath );
const font = opentype.parse(
	buffer.buffer.slice( buffer.byteOffset, buffer.byteOffset + buffer.byteLength )
);

const W = 1000;
const lerp = ( a, b, t ) => a + ( b - a ) * t;

/** Curves take u in 0..1 across the word and return a y position. */
const arch = ( base, rise ) => ( u ) => base - rise * Math.sin( Math.PI * u );
const wave = ( base, amp, phase = 0 ) => ( u ) =>
	base + amp * Math.sin( 2 * Math.PI * u + phase );
const slope = ( from, to ) => ( u ) => lerp( from, to, u );

/**
 * Each poster has a wide drawing. A `-tall` one is used on phones.
 */
const POSTERS = {
	'gustavo-hilario': {
		height: 430,
		lines: [
			{ text: 'GUSTAVO', top: arch( 76, 46 ), bottom: wave( 214, 20 ) },
			{ text: 'HILARIO', top: wave( 238, 20 ), bottom: arch( 360, -46 ) },
		],
	},
	'gustavo-hilario-tall': {
		height: 1000,
		lines: [
			{ text: 'GUSTAVO', top: arch( 130, 96 ), bottom: wave( 490, 40 ) },
			{ text: 'HILARIO', top: wave( 520, 40 ), bottom: arch( 870, -96 ) },
		],
	},
	llamemojis: {
		height: 520,
		lines: [
			{ text: 'LLAM', top: arch( 90, 50 ), bottom: wave( 252, 22, Math.PI ) },
			{ text: 'EMOJIS', top: wave( 280, 22, Math.PI ), bottom: arch( 440, -50 ) },
		],
	},
	'llamemojis-tall': {
		height: 1300,
		lines: [
			{ text: 'LLAM', top: arch( 120, 84 ), bottom: wave( 630, 44, Math.PI ) },
			{ text: 'EMOJIS', top: wave( 662, 44, Math.PI ), bottom: arch( 1180, -84 ) },
		],
	},
	textcap: {
		height: 520,
		lines: [
			{ text: 'TEXT', top: slope( 110, 36 ), bottom: slope( 290, 216 ) },
			{ text: 'CAP', top: slope( 318, 244 ), bottom: slope( 486, 486 ) },
		],
	},
	'textcap-tall': {
		height: 1300,
		lines: [
			{ text: 'TEXT', top: slope( 190, 36 ), bottom: slope( 720, 566 ) },
			{ text: 'CAP', top: slope( 752, 598 ), bottom: slope( 1264, 1264 ) },
		],
	},
	devproj: {
		height: 520,
		lines: [
			{ text: 'DEV', top: slope( 36, 36 ), bottom: arch( 268, 44 ) },
			{ text: 'PROJ', top: arch( 296, 44 ), bottom: slope( 486, 486 ) },
		],
	},
	'devproj-tall': {
		height: 1300,
		lines: [
			{ text: 'DEV', top: slope( 36, 36 ), bottom: arch( 660, 90 ) },
			{ text: 'PROJ', top: arch( 692, 90 ), bottom: slope( 1264, 1264 ) },
		],
	},
	ghostwriter: {
		height: 520,
		lines: [
			{ text: 'GHOST', top: wave( 72, 34 ), bottom: wave( 248, 34 ) },
			{ text: 'WRITER', top: wave( 276, 34 ), bottom: wave( 452, 34 ) },
		],
	},
	'ghostwriter-tall': {
		height: 1300,
		lines: [
			{ text: 'GHOST', top: wave( 100, 64 ), bottom: wave( 630, 64 ) },
			{ text: 'WRITER', top: wave( 662, 64 ), bottom: wave( 1200, 64 ) },
		],
	},
	habla: {
		height: 390,
		lines: [ { text: 'HABLA', top: wave( 56, 26 ), bottom: wave( 330, 26 ) } ],
	},
};

/** Split every glyph segment into short cubics so it bends smoothly. */
function toCubics( commands, parts = 2 ) {
	const out = [];
	let p = null;
	let start = null;
	const push = ( a, b, c, d ) => {
		for ( let i = 0; i < parts; i++ ) {
			const t0 = i / parts;
			const t1 = ( i + 1 ) / parts;
			const at = ( t ) => {
				const m = 1 - t;
				return [ 0, 1 ].map(
					( k ) =>
						m ** 3 * a[ k ] +
						3 * m * m * t * b[ k ] +
						3 * m * t * t * c[ k ] +
						t ** 3 * d[ k ]
				);
			};
			const tangent = ( t ) => {
				const m = 1 - t;
				return [ 0, 1 ].map(
					( k ) =>
						3 * m * m * ( b[ k ] - a[ k ] ) +
						6 * m * t * ( c[ k ] - b[ k ] ) +
						3 * t * t * ( d[ k ] - c[ k ] )
				);
			};
			const s = at( t0 );
			const e = at( t1 );
			const h = ( t1 - t0 ) / 3;
			const ts = tangent( t0 );
			const te = tangent( t1 );
			out.push( {
				type: 'C',
				pts: [
					[ s[ 0 ] + ts[ 0 ] * h, s[ 1 ] + ts[ 1 ] * h ],
					[ e[ 0 ] - te[ 0 ] * h, e[ 1 ] - te[ 1 ] * h ],
					e,
				],
			} );
		}
	};
	const line = ( a, b ) =>
		push(
			a,
			[ lerp( a[ 0 ], b[ 0 ], 1 / 3 ), lerp( a[ 1 ], b[ 1 ], 1 / 3 ) ],
			[ lerp( a[ 0 ], b[ 0 ], 2 / 3 ), lerp( a[ 1 ], b[ 1 ], 2 / 3 ) ],
			b
		);
	for ( const c of commands ) {
		const to = [ c.x, c.y ];
		if ( c.type === 'M' ) {
			out.push( { type: 'M', pts: [ to ] } );
			start = to;
		} else if ( c.type === 'L' ) {
			line( p, to );
		} else if ( c.type === 'Q' ) {
			const q = [ c.x1, c.y1 ];
			push(
				p,
				[ lerp( p[ 0 ], q[ 0 ], 2 / 3 ), lerp( p[ 1 ], q[ 1 ], 2 / 3 ) ],
				[ lerp( to[ 0 ], q[ 0 ], 2 / 3 ), lerp( to[ 1 ], q[ 1 ], 2 / 3 ) ],
				to
			);
		} else if ( c.type === 'C' ) {
			push( p, [ c.x1, c.y1 ], [ c.x2, c.y2 ], to );
		} else if ( c.type === 'Z' ) {
			if ( p[ 0 ] !== start[ 0 ] || p[ 1 ] !== start[ 1 ] ) {
				line( p, start );
			}
			out.push( { type: 'Z', pts: [] } );
			p = start;
			continue;
		}
		p = to;
	}
	return out;
}

function letterPaths( { text, top, bottom }, margin = 44, gap = 9 ) {
	const glyphs = [ ...text ].map( ( ch ) => {
		const path = font.charToGlyph( ch ).getPath( 0, 0, 1000 );
		return { path, box: path.getBoundingBox() };
	} );
	// Narrow letters such as I get a little extra width so they hold their own.
	const widths = glyphs.map( ( { box } ) => Math.max( box.x2 - box.x1, 420 ) );
	const usable = W - margin * 2 - gap * ( glyphs.length - 1 );
	const scale = usable / widths.reduce( ( a, b ) => a + b, 0 );
	let x = margin;
	return glyphs.map( ( { path, box }, i ) => {
		const width = widths[ i ] * scale;
		const x0 = x;
		x += width + gap;
		const warp = ( [ px, py ] ) => {
			const wx = x0 + ( ( px - box.x1 ) / ( box.x2 - box.x1 ) ) * width;
			const u = ( wx - margin ) / ( W - margin * 2 );
			const v = ( py - box.y1 ) / ( box.y2 - box.y1 );
			return [ wx, lerp( top( u ), bottom( u ), v ) ];
		};
		return encode( toCubics( path.commands ), warp );
	} );
}

/** Writes relative coordinates in tenths, which compress far better. */
function encode( commands, warp ) {
	let pen = [ 0, 0 ];
	const tenths = ( point ) => warp( point ).map( ( n ) => Math.round( n * 10 ) );
	const join = ( numbers ) =>
		numbers
			.map( ( n ) => String( n / 10 ).replace( /^(-?)0\./, '$1.' ) )
			.reduce( ( out, n ) => out + ( out && ! n.startsWith( '-' ) ? ' ' : '' ) + n, '' );
	return commands
		.map( ( { type, pts } ) => {
			if ( type === 'Z' ) {
				return 'z';
			}
			const points = pts.map( tenths );
			const from = type === 'M' ? [ 0, 0 ] : pen;
			pen = points.at( -1 );
			return ( type === 'M' ? 'M' : 'c' ) + join( points.flatMap( ( [ x, y ] ) => [ x - from[ 0 ], y - from[ 1 ] ] ) );
		} )
		.join( '' );
}

/** The second fill colour starts at a wavy line through the middle of a word. */
function tideClip( { top, bottom } ) {
	const steps = 48;
	const points = [];
	for ( let i = 0; i <= steps; i++ ) {
		const u = i / steps;
		const mid = lerp( top( u ), bottom( u ), 0.56 );
		const y = mid + 11 * Math.sin( u * Math.PI * 9 );
		points.push( `${ +( u * W ).toFixed( 1 ) } ${ +y.toFixed( 1 ) }` );
	}
	const floor = Math.max( bottom( 0 ), bottom( 0.5 ), bottom( 1 ) ) + 60;
	return `M${ points.join( 'L' ) }L${ W } ${ floor }L0 ${ floor }Z`;
}

for ( const [ slug, poster ] of Object.entries( POSTERS ) ) {
	const ids = [];
	const defs = [];
	poster.lines.forEach( ( line, l ) => {
		letterPaths( line ).forEach( ( d, i ) => {
			const id = `${ slug }-${ l }${ i }`;
			ids.push( { id, line: l } );
			defs.push( `<path id="${ id }" d="${ d }"/>` );
		} );
		defs.push(
			`<clipPath id="${ slug }-tide-${ l }"><path d="${ tideClip( line ) }"/></clipPath>`
		);
	} );
	const uses = ( filter = () => true ) =>
		ids
			.filter( filter )
			.map( ( { id } ) => `<use href="#${ id }" class="ltr"/>` )
			.join( '' );
	const tide = poster.lines
		.map(
			( _, l ) =>
				`<g clip-path="url(#${ slug }-tide-${ l })">${ uses( ( x ) => x.line === l ) }</g>`
		)
		.join( '' );
	const svg =
		`<svg class="lettering" viewBox="0 0 ${ W } ${ poster.height }" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">` +
		`<defs>${ defs.join( '' ) }</defs>` +
		`<g class="ink ink-halo">${ uses() }</g>` +
		`<g class="ink ink-key">${ uses() }</g>` +
		`<g class="ink ink-fill">${ uses() }</g>` +
		`<g class="ink ink-tide">${ tide }</g>` +
		`</svg>\n`;
	writeFileSync( join( outDir, `${ slug }.svg` ), svg );
	console.log( `${ slug }.svg ${ svg.length } bytes` );
}
