/**
 * Turns the drawings in tools/src into the pictures the theme uses.
 *
 * Every edge gets a slight wobble, as if cut from paper by hand, baked into the
 * shapes so the browser has no filter to redraw. The ipê grows from a seeded
 * random number, so it is the same tree on every build.
 *
 * Run: PLAYWRIGHT=/path/to/playwright-core/index.mjs node tools/build-scene.mjs
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import( process.env.PLAYWRIGHT ?? 'playwright-core' );
const theme = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const src = join( theme, 'tools/src' );
mkdirSync( join( theme, 'assets/scene' ), { recursive: true } );
mkdirSync( join( theme, 'assets/animals' ), { recursive: true } );

const browser = await chromium.launch( { executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' } );
const page = await browser.newPage();
await page.setContent( '<!DOCTYPE html><body></body>' );

/* Rough edges ------------------------------------------------------------- */

const roughen = ( svg, options ) =>
	page.evaluate( ( [ markup, { step, amount, scale } ] ) => {
		document.body.innerHTML = markup;
		const root = document.querySelector( 'svg' );
		const hash = ( x, y, k ) => {
			const s = Math.sin( x * 127.1 + y * 311.7 + k * 74.7 ) * 43758.5453;
			return s - Math.floor( s );
		};
		const noise = ( x, y, k ) => {
			const [ i, j ] = [ Math.floor( x ), Math.floor( y ) ];
			const [ u, v ] = [ x - i, y - j ].map( ( t ) => t * t * ( 3 - 2 * t ) );
			const top = hash( i, j, k ) * ( 1 - u ) + hash( i + 1, j, k ) * u;
			const low = hash( i, j + 1, k ) * ( 1 - u ) + hash( i + 1, j + 1, k ) * u;
			return ( top * ( 1 - v ) + low * v ) * 2 - 1;
		};
		const wobble = ( { x, y } ) => [ 0, 9 ].map( ( k ) =>
			( k ? y : x ) + amount * ( noise( x * scale, y * scale, k ) + 0.5 * noise( x * scale * 2.3, y * scale * 2.3, k + 3 ) )
		);
		for ( const shape of root.querySelectorAll( 'path, circle, ellipse' ) ) {
			if ( shape.closest( '.pupil, .light, .steam' ) ) {
				continue; // Too small to wobble, or drawn stroke by stroke.
			}
			const pieces = shape.tagName === 'path' ? shape.getAttribute( 'd' ).split( /(?=M)/ ) : [ null ];
			let d = '';
			for ( const piece of pieces ) {
				const line = piece ? document.createElementNS( root.namespaceURI, 'path' ) : shape;
				if ( piece ) {
					line.setAttribute( 'd', piece );
				}
				const closed = ! piece || /z/i.test( piece );
				const length = line.getTotalLength();
				const count = Math.max( 2, Math.round( length / step ) );
				let last;
				for ( let i = 0; i <= count - ( closed ? 1 : 0 ); i++ ) {
					const p = wobble( line.getPointAtLength( ( length * i ) / count ) ).map( ( n ) => Math.round( n * 10 ) );
					d += last ? `l${ ( p[ 0 ] - last[ 0 ] ) / 10 } ${ ( p[ 1 ] - last[ 1 ] ) / 10 }` : `M${ p[ 0 ] / 10 } ${ p[ 1 ] / 10 }`;
					last = p;
				}
				d += closed ? 'Z' : '';
			}
			const path = document.createElementNS( root.namespaceURI, 'path' );
			for ( const { name, value } of shape.attributes ) {
				if ( ! /^(d|cx|cy|r|rx|ry)$/.test( name ) ) {
					path.setAttribute( name, value );
				}
			}
			path.setAttribute( 'd', d.replaceAll( ' -', '-' ) );
			shape.replaceWith( path );
		}
		return root.outerHTML.replace( /\n\s*/g, '' );
	}, [ svg, options ] );

const landscape = { sky: { step: 14, amount: 3, scale: 0.03 }, land: { step: 6, amount: 1.8, scale: 0.06 }, earth: { step: 12, amount: 3, scale: 0.03 } };
for ( const file of readdirSync( src ).filter( ( name ) => name.endsWith( '.svg' ) ) ) {
	const name = file.replace( '.svg', '' );
	let svg = readFileSync( join( src, file ), 'utf8' );
	if ( name === 'land' ) {
		svg = svg.replace( '</svg>', palms() + '</svg>' );
	}
	let out = await roughen( svg, landscape[ name ] ?? { step: 5, amount: name === 'stove' ? 0.55 : 1, scale: 0.06 } );
	if ( landscape[ name ] ) {
		// Used as an image, so it needs its own size. Sky and earth stretch.
		const [ , , w, h ] = out.match( /viewBox="([^"]+)"/ )[ 1 ].split( ' ' );
		out = out.replace( '<svg ', `<svg width="${ w }" height="${ h }" ${ name === 'land' ? '' : 'preserveAspectRatio="none" ' }` );
	}
	writeFileSync( join( theme, landscape[ name ] ? 'assets/scene' : 'assets/animals', file ), out + '\n' );
	console.log( file, ( out.length / 1024 ).toFixed( 1 ), 'KB' );
}

/** Buriti palms on the horizon: a trunk and eleven fans each. */
function palms() {
	const at = [ [ 976, 208, 0.62 ], [ 1012, 210, 0.46 ], [ 1046, 208, 0.78 ], [ 1092, 210, 0.42 ], [ 1392, 208, 0.78 ], [ 1440, 208, 1 ] ];
	const n = ( v ) => v.toFixed( 1 );
	return at.map( ( [ x, y, s ] ) => {
		const p = ( a, b ) => `${ n( x + a * s ) } ${ n( y + b * s ) }`;
		let fans = '';
		for ( let i = 0; i < 11; i++ ) {
			const a = ( ( -200 + i * 22 ) * Math.PI ) / 180;
			const reach = 24 + ( i % 3 ) * 4;
			const [ cx, cy ] = [ Math.cos( a ) * reach, -120 + Math.sin( a ) * reach ];
			fans += `M${ p( 0, -119 ) }L${ p( cx, cy ) }`;
			for ( let k = -3; k <= 3; k++ ) {
				fans += `M${ p( cx, cy ) }L${ p( cx + Math.cos( a + k * 0.38 ) * 15, cy + Math.sin( a + k * 0.38 ) * 15 ) }`;
			}
		}
		return `<path fill="#16372f" d="M${ p( -3, 0 ) }L${ p( -2, -118 ) }L${ p( 3, -118 ) }L${ p( 5, 0 ) }Z"/><path fill="none" stroke="#16372f" stroke-width="${ n( 3.2 * s ) }" stroke-linecap="round" d="${ fans }"/>`;
	} ).join( '' );
}

/* The ipê ----------------------------------------------------------------- */

const tree = await page.evaluate( async () => {
	let seed = 71;
	const rnd = () => ( ( seed = ( seed * 16807 ) % 2147483647 ) - 1 ) / 2147483646;
	const R = ( a, b ) => a + rnd() * ( b - a );
	const limbs = [];
	const tips = [];
	( function grow( x, y, a, len, w, depth ) {
		const pts = [ [ x, y, w ] ];
		const steps = 7;
		const bend = R( -0.55, 0.55 );
		let ang = a;
		for ( let i = 1; i <= steps; i++ ) {
			ang += bend / steps + R( -0.13, 0.13 );
			ang += ( -Math.PI / 2 - ang ) * 0.035;
			x += ( Math.cos( ang ) * len ) / steps;
			y += ( Math.sin( ang ) * len ) / steps;
			pts.push( [ x, y, w * ( 1 - ( 0.34 * i ) / steps ) * R( 0.93, 1.07 ) ] );
		}
		limbs.push( pts );
		if ( depth <= 2 ) {
			tips.push( [ x, y, depth ] );
		}
		if ( ! depth ) {
			return;
		}
		const n = depth > 4 ? 3 : 2 + ( rnd() > 0.66 );
		const spread = depth > 4 ? 0.82 : 0.62;
		for ( let k = 0; k < n; k++ ) {
			grow( x, y, ang + ( k - ( n - 1 ) / 2 ) * spread + R( -0.16, 0.16 ), len * R( 0.68, 0.86 ), w * 0.62, depth - 1 );
		}
	} )( 0, 0, -Math.PI / 2 - 0.1, 300, 62, 5 );

	const clusters = tips.map( ( [ x, y, d ] ) => ( { x: x + R( -16, 16 ), y: y + R( -14, 14 ), s: R( 0.72, 1.15 ) * ( d ? 0.92 : 1.1 ), r: R( -0.5, 0.5 ), v: Math.floor( R( 0, 5 ) ), p: R( 0, 6.3 ) } ) );
	clusters.sort( ( a, b ) => b.y - a.y );
	clusters.forEach( ( c ) => {
		c.tone = rnd() < 0.3 ? 0 : ( c.y < -640 && rnd() < 0.7 ) || rnd() < 0.25 ? 2 : 1;
	} );

	// Trunk and branches, with cuts of light along the bark.
	const n = ( v ) => v.toFixed( 1 );
	let wood = '<ellipse cx="-20" cy="6" rx="330" ry="30" fill="#3c0c0a" fill-opacity=".45"/><path fill="#25133a" d="M-34 -40Q-52 4 -118 14L-40 12L-6 22L36 10L104 16Q44 0 30 -40Z';
	const cuts = { '#c2527a': [], '#5a3370': [] };
	for ( const pts of limbs ) {
		const left = [];
		const right = [];
		pts.forEach( ( [ x, y, w ], i ) => {
			const [ ax, ay ] = pts[ Math.max( 0, i - 1 ) ];
			const [ bx, by ] = pts[ Math.min( pts.length - 1, i + 1 ) ];
			const d = Math.hypot( bx - ax, by - ay ) || 1;
			const nx = ( ( -( by - ay ) / d ) * w ) / 2;
			const ny = ( ( ( bx - ax ) / d ) * w ) / 2;
			left.push( `${ n( x + nx ) } ${ n( y + ny ) }` );
			right.unshift( `${ n( x - nx ) } ${ n( y - ny ) }` );
		} );
		wood += `M${ [ ...left, ...right ].join( 'L' ) }Z`;
		const [ ex, ey, ew ] = pts.at( -1 );
		const r = ew / 2;
		wood += `M${ n( ex - r ) } ${ n( ey ) }A${ n( r ) } ${ n( r ) } 0 1 0 ${ n( ex + r ) } ${ n( ey ) }A${ n( r ) } ${ n( r ) } 0 1 0 ${ n( ex - r ) } ${ n( ey ) }Z`;
		if ( pts[ 0 ][ 2 ] > 14 ) {
			for ( let i = 0; i < pts.length - 1; i++ ) {
				for ( let k = 0; k < 3; k++ ) {
					const [ x, y, w ] = pts[ i ];
					const [ x2, y2 ] = pts[ i + 1 ];
					const o = R( -0.34, 0.4 ) * w;
					const f = R( 0.1, 0.5 );
					const e = f + R( 0.25, 0.5 );
					cuts[ o < -w * 0.05 ? '#c2527a' : '#5a3370' ].push( `<path stroke-width="${ n( Math.max( 1.6, w * 0.055 ) ) }" d="M${ n( x + ( x2 - x ) * f + o ) } ${ n( y + ( y2 - y ) * f ) }L${ n( x + ( x2 - x ) * e + o * 0.9 ) } ${ n( y + ( y2 - y ) * e ) }"/>` );
				}
			}
		}
	}
	wood += '" fill-rule="nonzero"/>';
	for ( const [ color, lines ] of Object.entries( cuts ) ) {
		wood += `<g stroke="${ color }" stroke-linecap="round">${ lines.join( '' ) }</g>`;
	}

	// Fallen petals under the tree.
	const yellows = [ [ '#c97a00', '#e39300', '#f2a900' ], [ '#eda200', '#ffb90f', '#ffc933' ], [ '#ffc21a', '#ffd54a', '#ffe683' ] ];
	for ( let i = 0; i < 210; i++ ) {
		const a = R( 0, 6.3 );
		const d = Math.pow( rnd(), 0.7 ) * 430;
		const s = R( 4, 8 );
		const color = yellows[ 1 + ( rnd() > 0.5 ) ][ Math.floor( R( 0, 3 ) ) ];
		wood += `<path fill="${ color }" transform="translate(${ n( Math.cos( a ) * d ) } ${ n( 6 + Math.sin( a ) * d * 0.15 ) })rotate(${ Math.round( R( 0, 360 ) ) })scale(1 .55)" d="M${ n( -s ) } 0Q${ n( -s * 0.4 ) } ${ n( -s * 1.1 ) } ${ n( s ) } ${ n( -s * 0.35 ) }Q${ n( s * 1.2 ) } ${ n( s * 0.3 ) } ${ n( s * 0.7 ) } ${ n( s * 0.6 ) }Q${ n( -s * 0.2 ) } ${ n( s ) } ${ n( -s ) } 0Z"/>`;
	}

	// Blossoms, painted once per cluster shape.
	const flower = ( c, x, y, r, fill ) => {
		const off = R( 0, 6.3 );
		c.fillStyle = fill;
		c.beginPath();
		for ( let i = 0; i <= 40; i++ ) {
			const t = ( i / 40 ) * Math.PI * 2;
			const k = r * ( 0.7 + 0.3 * Math.abs( Math.cos( t * 2.5 ) ) + 0.05 * Math.sin( t * 13 ) );
			c.lineTo( x + Math.cos( t + off ) * k, y + Math.sin( t + off ) * k * 0.88 );
		}
		c.fill();
		c.fillStyle = '#b85f00';
		c.beginPath();
		c.ellipse( x, y, r * 0.26, r * 0.2, off, 0, 7 );
		c.fill();
	};
	const PX = 1.35;
	seed = 5;
	const sprites = yellows.map( ( tones ) => Array.from( { length: 5 }, () => {
		const s = new OffscreenCanvas( 340, 340 );
		const c = s.getContext( '2d' );
		c.scale( 2, 2 );
		c.translate( 85, 85 );
		const blooms = Array.from( { length: 34 }, () => {
			const a = R( 0, 6.3 );
			const d = Math.sqrt( rnd() ) * 60;
			return [ Math.cos( a ) * d * 1.1, Math.sin( a ) * d * 0.8 ];
		} ).sort( ( p, q ) => q[ 1 ] - p[ 1 ] );
		for ( const [ x, y ] of blooms ) {
			flower( c, x, y, R( 11, 18 ), tones[ Math.min( 2, Math.max( 0, Math.floor( ( -y + 48 ) / 34 + R( -0.5, 0.6 ) ) ) ) ] );
		}
		return s;
	} ) );

	// Neighbouring clusters move together, so they share a picture.
	const split = ( list, k ) => {
		let centres = Array.from( { length: k }, ( _, i ) => list[ Math.floor( ( ( i + 0.5 ) * list.length ) / k ) ] );
		let sets;
		for ( let turn = 0; turn < 24; turn++ ) {
			sets = centres.map( () => [] );
			list.forEach( ( c ) => sets[ centres.reduce( ( best, m, i ) => ( Math.hypot( m.x - c.x, m.y - c.y ) < Math.hypot( centres[ best ].x - c.x, centres[ best ].y - c.y ) ? i : best ), 0 ) ].push( c ) );
			centres = sets.map( ( set, i ) => set.length ? { x: set.reduce( ( s, c ) => s + c.x, 0 ) / set.length, y: set.reduce( ( s, c ) => s + c.y, 0 ) / set.length } : centres[ i ] );
		}
		return sets.filter( ( set ) => set.length );
	};
	const box = { x: Math.min( ...clusters.map( ( c ) => c.x ) ) - 85, y: Math.min( ...clusters.map( ( c ) => c.y ) ) - 85 };
	box.w = Math.max( ...clusters.map( ( c ) => c.x ), 380 ) + 85 - box.x;
	box.h = 90 - box.y;
	const paint = async ( set, layer ) => {
		const x0 = Math.min( ...set.map( ( c ) => c.x - 85 * c.s ) ) - 8;
		const y0 = Math.min( ...set.map( ( c ) => c.y - 85 * c.s ) ) - 8;
		const w = Math.max( ...set.map( ( c ) => c.x + 85 * c.s ) ) + 8 - x0;
		const h = Math.max( ...set.map( ( c ) => c.y + 85 * c.s ) ) + 8 - y0;
		const canvas = new OffscreenCanvas( Math.ceil( w * PX ), Math.ceil( h * PX ) );
		const c = canvas.getContext( '2d' );
		for ( const q of set ) {
			c.setTransform( PX, 0, 0, PX, ( q.x - x0 ) * PX, ( q.y - y0 ) * PX );
			c.rotate( q.r );
			c.scale( q.s, q.s );
			c.drawImage( sprites[ q.tone ][ q.v ], -85, -85, 170, 170 );
		}
		const bytes = new Uint8Array( await ( await canvas.convertToBlob( { type: 'image/webp', quality: 0.62 } ) ).arrayBuffer() );
		let text = '';
		bytes.forEach( ( b ) => ( text += String.fromCharCode( b ) ) );
		const pc = ( v ) => +( v * 100 ).toFixed( 3 );
		return { layer, data: btoa( text ), w: canvas.width, h: canvas.height, left: pc( ( x0 - box.x ) / box.w ), top: pc( ( y0 - box.y ) / box.h ), width: pc( w / box.w ) };
	};
	const pieces = [];
	for ( const set of split( clusters.filter( ( c ) => ! c.tone ), 3 ) ) {
		pieces.push( await paint( set, 'back' ) );
	}
	const front = split( clusters.filter( ( c ) => c.tone ), 9 );
	front.sort( ( a, b ) => b.reduce( ( s, c ) => s + c.y, 0 ) / b.length - a.reduce( ( s, c ) => s + c.y, 0 ) / a.length );
	for ( const set of front ) {
		pieces.push( await paint( set, 'front' ) );
	}
	const view = [ box.x, box.y, box.w, box.h ].map( ( v ) => +v.toFixed( 1 ) );
	return { wood: `<svg xmlns="http://www.w3.org/2000/svg" width="${ view[ 2 ] }" height="${ view[ 3 ] }" viewBox="${ view.join( ' ' ) }">${ wood }</svg>`, pieces, ratio: +( box.w / box.h ).toFixed( 4 ), foot: +( ( -box.y / box.h ) * 100 ).toFixed( 2 ), trunk: +( ( -box.x / box.w ) * 100 ).toFixed( 2 ) };
} );

// The trunk has some 700 small shapes, so it ships as a picture too.
const trunk = Buffer.from( await page.evaluate( async ( svg ) => {
	const image = new Image();
	image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent( svg );
	await image.decode();
	const canvas = new OffscreenCanvas( Math.round( image.width * 1.35 ), Math.round( image.height * 1.35 ) );
	canvas.getContext( '2d' ).drawImage( image, 0, 0, canvas.width, canvas.height );
	const bytes = new Uint8Array( await ( await canvas.convertToBlob( { type: 'image/webp', quality: 0.8 } ) ).arrayBuffer() );
	let text = '';
	bytes.forEach( ( b ) => ( text += String.fromCharCode( b ) ) );
	return btoa( text );
}, tree.wood ), 'base64' );
writeFileSync( join( theme, 'assets/scene/trunk.webp' ), trunk );
console.log( 'trunk.webp', ( trunk.length / 1024 ).toFixed( 0 ), 'KB' );
let total = 0;
const pieces = tree.pieces.map( ( { data, ...piece }, i ) => {
	const bytes = Buffer.from( data, 'base64' );
	total += bytes.length;
	writeFileSync( join( theme, `assets/scene/canopy-${ i }.webp` ), bytes );
	return { file: `canopy-${ i }.webp`, ...piece };
} );
writeFileSync( join( theme, 'assets/scene/tree.json' ), JSON.stringify( { ratio: tree.ratio, foot: tree.foot, trunk: tree.trunk, pieces }, null, '\t' ) + '\n' );
console.log( pieces.length, 'canopy pieces', ( total / 1024 ).toFixed( 0 ), 'KB, ratio', tree.ratio, 'foot', tree.foot, 'trunk', tree.trunk );
await browser.close();
