/**
 * Strings, petals, wind and animals.
 *
 * Strings are plain lines at rest. While some of them ring, those are drawn on
 * a canvas no bigger than their strip, and the lines come back when it is over.
 */

const root = document.documentElement;
const calm = matchMedia( '(prefers-reduced-motion: reduce)' );
const RING = 2600; // How long a string rings, in ms.
const PAD = 26; // Room for a string to swing past its strip.
const PETALS = 28; // Never more in the air than this.

/* Strings ------------------------------------------------------------------- */

const strips = [ ...document.querySelectorAll( '[data-strip]' ) ].map( ( element ) => ( {
	element,
	lines: [ ...element.querySelectorAll( 'i' ) ].map( ( line, i ) => ( { line, pair: i >> 1, thin: i % 2 === 1, force: 0, at: 0.5, since: 0 } ) ),
	perches: [ ...element.parentElement.querySelectorAll( ':scope > .perch:not(.perch--llamemojis)' ) ],
	canvas: null,
} ) );

/** How far a ringing string is from rest at one point, in px. */
function swing( string, along, now ) {
	const age = ( now - string.since ) / 1000;
	let y = 0;
	for ( let n = 1; n < 7; n++ ) {
		y +=
			( Math.sin( n * Math.PI * string.at ) * Math.sin( n * Math.PI * along ) * Math.cos( n * age * ( 26 - string.pair * 2.2 ) ) * Math.exp( -age * ( 1.5 + n * 0.55 ) ) ) /
			( n * n );
	}
	return y * string.force;
}

function paint( strip, now ) {
	const { element, lines } = strip;
	const width = element.clientWidth;
	const height = element.clientHeight + PAD * 2;
	const scale = Math.min( devicePixelRatio || 1, 2 );
	if ( ! strip.canvas ) {
		strip.canvas = document.createElement( 'canvas' );
		strip.canvas.style.top = `-${ PAD }px`;
		element.append( strip.canvas );
	}
	const canvas = strip.canvas;
	if ( canvas.width !== Math.round( width * scale ) || canvas.height !== Math.round( height * scale ) ) {
		canvas.width = Math.round( width * scale );
		canvas.height = Math.round( height * scale );
		canvas.style.width = `${ width }px`;
		canvas.style.height = `${ height }px`;
	}
	const context = canvas.getContext( '2d' );
	context.setTransform( scale, 0, 0, scale, 0, 0 );
	context.clearRect( 0, 0, width, height );
	let ringing = false;
	for ( const string of lines ) {
		if ( string.force && now - string.since > RING ) {
			string.force = 0;
			string.line.classList.remove( 'is-live' );
		}
		if ( ! string.force ) {
			continue;
		}
		ringing = true;
		const y = PAD + string.line.offsetTop + string.line.offsetHeight / 2;
		const path = new Path2D();
		const steps = Math.ceil( width / 14 );
		for ( let i = 0; i <= steps; i++ ) {
			path.lineTo( ( i / steps ) * width, y + swing( string, i / steps, now ) );
		}
		context.lineWidth = string.thin ? 1.4 : 2.4;
		context.strokeStyle = 'rgb(45 8 14 / 0.5)';
		context.translate( 0, 3 );
		context.stroke( path );
		context.translate( 0, -3 );
		context.strokeStyle = '#fff0b8';
		context.stroke( path );
	}
	// Whoever stands on the top string goes along with it.
	const top = lines[ 0 ];
	for ( const perch of strip.perches ) {
		const along = ( perch.offsetLeft + perch.offsetWidth * 0.6 ) / width;
		perch.style.translate = top.force ? `0 ${ swing( top, along, now ).toFixed( 1 ) }px` : '';
	}
	if ( ! ringing ) {
		canvas.remove();
		strip.canvas = null;
	}
	return ringing;
}

let looping = false;
function loop( now ) {
	looping = strips.filter( ( strip ) => strip.lines.some( ( string ) => string.force ) ).map( ( strip ) => paint( strip, now ) ).some( Boolean );
	if ( looping ) {
		requestAnimationFrame( loop );
	}
}

function pluck( strip, string, at, force = 13 ) {
	if ( calm.matches || ! string || root.dataset.travel ) {
		return;
	}
	string.force = Math.max( 6, Math.min( 20, force ) );
	string.at = Math.max( 0.08, Math.min( 0.92, at ) );
	string.since = performance.now();
	string.line.classList.add( 'is-live' );
	if ( ! looping ) {
		looping = true;
		requestAnimationFrame( loop );
	}
	shed( strip, at );
}

function pluckPair( strip, pair, at, force ) {
	strip.lines.filter( ( string ) => string.pair === pair ).forEach( ( string ) => pluck( strip, string, at, force ) );
}

let lastY = null;
addEventListener( 'pointermove', ( event ) => {
	if ( event.pointerType !== 'mouse' ) {
		return;
	}
	const y = event.clientY;
	if ( lastY !== null && lastY !== y ) {
		for ( const strip of strips ) {
			const box = strip.element.getBoundingClientRect();
			if ( Math.max( y, lastY ) < box.top || Math.min( y, lastY ) > box.bottom || event.clientX < box.left || event.clientX > box.right ) {
				continue;
			}
			for ( const string of strip.lines ) {
				const at = box.top + string.line.offsetTop;
				if ( ( lastY - at ) * ( y - at ) < 0 ) {
					pluck( strip, string, ( event.clientX - box.left ) / box.width, 6 + Math.abs( y - lastY ) * 0.6 );
				}
			}
		}
	}
	lastY = y;
}, { passive: true } );
document.addEventListener( 'pointerleave', () => ( lastY = null ) );
addEventListener( 'scroll', () => ( lastY = null ), { passive: true } );

addEventListener( 'pointerdown', ( event ) => {
	if ( event.target.closest( 'a, button, input, textarea, .shutter, dialog' ) ) {
		return;
	}
	for ( const strip of strips ) {
		const box = strip.element.getBoundingClientRect();
		const y = event.clientY - box.top;
		if ( y > -14 && y < box.height + 14 && event.clientX > box.left && event.clientX < box.right ) {
			const near = strip.lines.reduce( ( best, string ) => ( Math.abs( string.line.offsetTop - y ) < Math.abs( best.line.offsetTop - y ) ? string : best ) );
			pluckPair( strip, near.pair, ( event.clientX - box.left ) / box.width );
		}
	}
}, { passive: true } );

/* Petals and wind ------------------------------------------------------------ */

const tree = document.querySelector( '.tree' );
const scene = tree?.closest( '.scene' );
const between = ( low, high ) => low + Math.random() * ( high - low );
let flying = 0;

function dropPetal( layer, x, y, fall ) {
	if ( flying >= PETALS ) {
		return;
	}
	flying++;
	const petal = document.createElement( 'span' );
	petal.className = 'petal';
	petal.style.background = [ '#ffc21a', '#ffd54a', '#ffe683' ][ Math.floor( between( 0, 3 ) ) ];
	layer.append( petal );
	const drift = between( -90, 10 );
	const turn = between( -300, 300 );
	const size = between( 0.6, 1.1 );
	const step = ( k, side ) => `translate(${ x + drift * k + side }px, ${ y + fall * k }px) rotate(${ turn * k }deg) scale(${ size }, ${ size * between( 0.45, 1 ) })`;
	petal
		.animate(
			[ { transform: step( 0, 0 ) }, { transform: step( 0.3, 14 ) }, { transform: step( 0.6, -14 ) }, { transform: step( 1, 4 ), opacity: 1, offset: 0.92 }, { transform: step( 1, 4 ), opacity: 0 } ],
			{ duration: fall * between( 9, 14 ) + 900, easing: 'linear' }
		)
		.finished.catch( () => {} )
		.finally( () => {
			petal.remove();
			flying--;
		} );
}

function shedTree( count ) {
	const box = tree.getBoundingClientRect();
	const frame = scene.getBoundingClientRect();
	const ground = tree.closest( '.scene' ).querySelector( '.strip' ).getBoundingClientRect();
	for ( let i = 0; i < count; i++ ) {
		const x = box.left - frame.left + box.width * between( 0.08, 0.92 );
		const y = box.top - frame.top + box.height * between( 0.2, 0.45 );
		dropPetal( scene, x, y, ground.top - frame.top + ground.height * between( 0.1, 0.9 ) - y );
	}
}

/** A ringing string shakes petals loose: from the ipê if it is there, from the string if not. */
function shed( strip, at ) {
	if ( scene?.contains( strip.element ) ) {
		shedTree( 1 );
	} else if ( Math.random() < 0.6 ) {
		dropPetal( strip.element, strip.element.clientWidth * at, 0, between( 40, 110 ) );
	}
}

const windButton = document.querySelector( '[data-wind]' );
if ( windButton ) {
	const label = () => ( windButton.textContent = root.classList.contains( 'is-windless' ) ? 'Start the wind' : 'Stop the wind' );
	label();
	addEventListener( 'cerrado:wind', label );
	const showButton = () => ( windButton.hidden = calm.matches );
	showButton();
	calm.addEventListener( 'change', showButton );
	windButton.addEventListener( 'click', () => {
		const off = root.classList.toggle( 'is-windless' );
		label();
		try {
			localStorage.setItem( 'cerradoWind', off ? 'off' : 'on' );
		} catch {
			// Storage can be blocked. The button still works on this page.
		}
	} );

	// Nothing moves while nobody can see it.
	let visible = true;
	new IntersectionObserver( ( [ entry ] ) => {
		visible = entry.isIntersecting;
		root.classList.toggle( 'is-away', ! visible );
	} ).observe( scene );
	setInterval( () => {
		if ( visible && ! document.hidden && ! calm.matches && ! root.matches( '.is-windless, .is-opening, [data-travel]' ) && Math.random() < 0.7 ) {
			shedTree( 1 );
		}
	}, 1100 );
}

/* The opening ends when the toucan lands ---------------------------------------- */

function awaitToucan() {
	const strip = strips.find( ( { element } ) => element.matches( '.strip--scene' ) );
	const toucan = document.querySelector( '.scene__strings .perch--textcap' );
	const end = () => {
		if ( root.classList.contains( 'is-opening' ) ) {
			root.classList.remove( 'is-opening' );
			strip && pluckPair( strip, 0, 0.5, 19 );
		}
	};
	toucan?.addEventListener( 'animationend', ( event ) => event.target === toucan && end() );
	setTimeout( end, 4000 ); // In case the toucan never gets to land.
}
// The opening starts with the first frame, which can come before or after this script.
if ( root.classList.contains( 'is-opening' ) ) {
	awaitToucan();
}
addEventListener( 'cerrado:opening', awaitToucan );

// On an inner page the strings give when the animal lands.
addEventListener( 'cerrado:landed', () => {
	const strip = strips.find( ( { element } ) => element.matches( '.strip--top, .strip--scene' ) );
	if ( strip ) {
		pluckPair( strip, 0, 0.45, 9 );
	}
	hop( document.querySelector( '.top-strings .perch--devproj' ) );
} );

/* Animals ------------------------------------------------------------------------- */

function hop( perch ) {
	if ( perch && ! calm.matches ) {
		perch.classList.remove( 'is-hopping' );
		void perch.offsetWidth; // Lets the same animation start again.
		perch.classList.add( 'is-hopping' );
	}
}

const call = ( slug, on ) => document.querySelectorAll( `.perch--${ CSS.escape( slug ) }` ).forEach( ( perch ) => perch.classList.toggle( 'is-calling', on ) );

for ( const element of document.querySelectorAll( '[data-plays], .perch' ) ) {
	const slug = element.dataset.plays ?? element.dataset.animal;
	const start = ( event ) => {
		if ( event.type === 'focus' && ! element.matches( ':focus-visible' ) ) {
			return;
		}
		call( slug, true );
		const strip = strips.find( ( item ) => item.element.closest( 'section, li, nav' ) === element.closest( 'section, li, nav' ) ) ?? strips.find( ( { element: el } ) => scene?.contains( el ) && scene.contains( element ) );
		if ( strip && element.dataset.plays ) {
			const box = element.getBoundingClientRect();
			pluckPair( strip, Number( element.dataset.pair ?? 0 ), ( box.left + box.width / 2 ) / innerWidth );
		}
	};
	const stop = () => call( slug, false );
	element.addEventListener( 'pointerenter', start );
	element.addEventListener( 'focus', start );
	element.addEventListener( 'pointerleave', stop );
	element.addEventListener( 'blur', stop );
}

const timers = new WeakMap();
const later = ( perch, ms, action ) => {
	clearTimeout( timers.get( perch ) );
	timers.set( perch, setTimeout( action, ms ) );
};

/** Hangs words by an animal's beak. The demo itself says the same, so this stays out of the way of screen readers. */
function speak( perch, text ) {
	perch.querySelector( '.perch__words' )?.remove();
	const words = document.createElement( 'span' );
	words.className = 'perch__words';
	words.textContent = text.length > 70 ? `${ text.slice( 0, 69 ) }…` : text;
	perch.append( words );
	words.style.setProperty( '--nudge', `${ Math.max( 0, 12 - perch.getBoundingClientRect().left - words.offsetLeft ) }px` ); // Stay on the page.
	perch.classList.add( 'is-calling' );
	later( perch, 4200, () => {
		words.remove();
		perch.classList.remove( 'is-calling' );
	} );
}

const reactions = {
	llamemojis( perch, { count } ) {
		const lights = perch.querySelectorAll( '.light' );
		perch.classList.add( 'is-lit' );
		lights.forEach( ( light, i ) => light.classList.toggle( 'is-on', i < count ) );
		later( perch, 3000, () => perch.classList.remove( 'is-lit' ) );
	},
	textcap: ( perch, { text } ) => speak( perch, text ),
	devproj: hop,
	ghostwriter: ( perch, { text } ) => {
		perch.classList.add( 'is-calling' );
		later( perch, calm.matches ? 0 : 450, () => speak( perch, text ) );
	},
};

document.addEventListener( 'cerrado:react', ( { target, detail } ) => {
	const scope = target.closest( '[data-scope]' ) ?? document;
	scope.querySelectorAll( `.perch--${ detail.slug }` ).forEach( ( perch ) => reactions[ detail.slug ]?.( perch, detail ) );
} );

/* Pages load when a link gets the focus, as they already do under the mouse ------- */

if ( HTMLScriptElement.supports?.( 'speculationrules' ) ) {
	const seen = new Set( [ location.href.split( '#' )[ 0 ] ] );
	document.addEventListener( 'focusin', ( { target } ) => {
		const url = target.closest?.( 'a[href]:not([rel~="nofollow"], .no-prerender, .no-prerender *)' )?.href.split( '#' )[ 0 ];
		// Addresses with a question mark can do things, such as filling a cart.
		if ( url && ! url.includes( '?' ) && new URL( url ).origin === location.origin && ! /\/wp-(admin|login)/.test( url ) && ! seen.has( url ) && target.matches( ':focus-visible' ) ) {
			seen.add( url );
			const rules = document.createElement( 'script' );
			rules.type = 'speculationrules';
			rules.textContent = JSON.stringify( { prerender: [ { urls: [ url ], eagerness: 'immediate' } ] } );
			document.head.append( rules );
		}
	} );
}
