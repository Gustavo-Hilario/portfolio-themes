/**
 * Page motion (lettering, peeling posters) and the shortcuts that open tools.
 * Each tool is its own module and loads the first time it is needed.
 */

const calm = matchMedia( '(prefers-reduced-motion: reduce)' );

/* Tools ------------------------------------------------------------------- */

const tools = {
	emoji: ( value ) => import( 'chicha/emoji' ).then( ( m ) => m.openPicker( value ) ),
	switcher: () => import( 'chicha/switcher' ).then( ( m ) => m.openSwitcher() ),
	capture: () => import( 'chicha/capture' ).then( ( m ) => m.capturePage() ),
	voice: () => import( 'chicha/voice' ).then( ( m ) => m.toggleVoice() ),
};

document.addEventListener( 'click', ( event ) => {
	const button = event.target.closest( '[data-tool]' );
	if ( button ) {
		tools[ button.dataset.tool ]( button.dataset.toolValue );
	}
} );

const isEditable = ( el ) =>
	el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test( el.tagName );

// The robot voice needs something to rewrite.
if ( ! document.querySelector( '[data-robot]' ) ) {
	document.querySelectorAll( '[data-tool="voice"]' ).forEach( ( button ) => ( button.hidden = true ) );
}

// Visitors can switch the colon shortcut off in the picker (emoji.js).
const colonIsOn = () => {
	try {
		return localStorage.getItem( 'chichaColon' ) !== 'off';
	} catch {
		return true;
	}
};

// Letters typed while the picker is still loading, or null when it is not.
let waiting = null;

document.addEventListener( 'keydown', ( event ) => {
	const command = event.metaKey || event.ctrlKey;
	if ( command && ! event.shiftKey && event.key.toLowerCase() === 'k' ) {
		event.preventDefault();
		tools.switcher();
	} else if ( waiting !== null && ! command && event.key.length === 1 ) {
		event.preventDefault();
		waiting += event.key;
	} else if ( event.key === ':' && colonIsOn() && ! isEditable( event.target ) && ! document.querySelector( 'dialog[open], .shutter' ) ) {
		event.preventDefault();
		waiting = ':';
		import( 'chicha/emoji' )
			.then( ( m ) => m.openPicker( waiting ) )
			.finally( () => ( waiting = null ) );
	}
} );

/* Demos ------------------------------------------------------------------- */

const demos = document.querySelectorAll( '[data-demo]' );
if ( demos.length ) {
	const near = new IntersectionObserver( ( entries ) => {
		for ( const { isIntersecting, target } of entries ) {
			if ( isIntersecting ) {
				near.unobserve( target );
				import( 'chicha/demos' ).then( ( m ) => m.start( target ) );
			}
		}
	} );
	demos.forEach( ( demo ) => near.observe( demo ) );
}

/* Lettering: inks slip out of register near the pointer -------------------- */

function looseInk( root, svg ) {
	const layers = [
		[ '.ink-halo', 1 ],
		[ '.ink-tide', -0.8 ],
		[ '.ink-fill', -0.35 ],
	].map( ( [ selector, pull ] ) => ( {
		pull,
		letters: [ ...svg.querySelectorAll( `${ selector } .ltr` ) ],
	} ) );
	const count = layers[ 0 ].letters.length;
	const state = Array.from( { length: count }, () => ( { x: 0, y: 0, tx: 0, ty: 0 } ) );
	let centres;
	let frame = 0;

	const tick = () => {
		let moving = false;
		state.forEach( ( s, i ) => {
			s.x += ( s.tx - s.x ) * 0.2;
			s.y += ( s.ty - s.y ) * 0.2;
			if ( Math.abs( s.tx - s.x ) + Math.abs( s.ty - s.y ) > 0.1 ) {
				moving = true;
			} else {
				s.x = s.tx;
				s.y = s.ty;
			}
			for ( const { pull, letters } of layers ) {
				letters[ i ].style.transform = `translate(${ s.x * pull }px, ${ s.y * pull }px)`;
			}
		} );
		frame = moving ? requestAnimationFrame( tick ) : 0;
	};
	const wake = () => {
		frame ||= requestAnimationFrame( tick );
	};

	const aim = ( event, strength ) => {
		const matrix = svg.getScreenCTM();
		if ( ! matrix || ! svg.getClientRects().length ) {
			return; // The other size of this drawing is showing.
		}
		centres ||= layers[ 0 ].letters.map( ( letter ) => {
			const b = letter.getBBox();
			return [ b.x + b.width / 2, b.y + b.height / 2 ];
		} );
		const { x: px, y: py } = new DOMPoint( event.clientX, event.clientY ).matrixTransform( matrix.inverse() );
		centres.forEach( ( [ cx, cy ], i ) => {
			const dx = cx - px;
			const dy = cy - py;
			const distance = Math.hypot( dx, dy ) || 1;
			const force = Math.max( 0, 1 - distance / 330 ) * strength;
			state[ i ].tx = ( dx / distance ) * force;
			state[ i ].ty = ( dy / distance ) * force;
		} );
		wake();
	};
	const rest = () => {
		state.forEach( ( s ) => {
			s.tx = 0;
			s.ty = 0;
		} );
		wake();
	};

	root.addEventListener( 'pointermove', ( event ) => event.pointerType === 'mouse' && aim( event, 26 ) );
	root.addEventListener( 'pointerleave', rest );
	root.addEventListener( 'pointerdown', ( event ) => {
		aim( event, 48 );
		setTimeout( rest, 220 );
	} );
}

if ( ! calm.matches ) {
	document.querySelectorAll( '.hero, .bill__poster, .case-top, .closing, .next' ).forEach( ( root ) =>
		root.querySelectorAll( '.lettering' ).forEach( ( svg ) => looseInk( root, svg ) )
	);
}

/* Posters: a real fold, computed from the scroll position ------------------- */

const bills = [ ...document.querySelectorAll( '[data-bill]' ) ].map( ( root ) => ( {
	root,
	stage: root.querySelector( '.bill__stage' ),
	poster: root.querySelector( '.bill__poster' ),
	back: root.querySelector( '.bill__back' ),
	demo: root.querySelector( '[data-demo]' ),
	mirrored: root.matches( ':nth-of-type(even)' ), // Peels from the other corner.
	last: -1,
	played: false,
	focusBefore: 0,
} ) );

/** Keep the part of a polygon where side(point) >= 0. */
function cut( polygon, side ) {
	const out = [];
	polygon.forEach( ( a, i ) => {
		const b = polygon[ ( i + 1 ) % polygon.length ];
		const da = side( a );
		const db = side( b );
		if ( da >= 0 ) {
			out.push( a );
		}
		if ( da >= 0 !== db >= 0 ) {
			const t = da / ( da - db );
			out.push( [ a[ 0 ] + ( b[ 0 ] - a[ 0 ] ) * t, a[ 1 ] + ( b[ 1 ] - a[ 1 ] ) * t ] );
		}
	} );
	return out;
}

const css = ( polygon ) =>
	`polygon(${ polygon.map( ( [ x, y ] ) => `${ x.toFixed( 1 ) }px ${ y.toFixed( 1 ) }px` ).join( ',' ) })`;

/** Runs when a poster is fully off. */
function reveal( bill ) {
	if ( performance.now() < bill.focusBefore ) {
		bill.focusBefore = 0;
		focusUnder( bill.root );
	}
	if ( bill.demo && ! bill.played ) {
		bill.played = true;
		import( 'chicha/demos' ).then( ( m ) => m.play( bill.demo ) );
	}
}

/** The peel button hides itself, so focus moves on to what it uncovered. */
function focusUnder( root ) {
	root.querySelector( '.demo__title, .bill__more a' ).focus( { preventScroll: true } );
}

function peel( bill, progress ) {
	if ( progress === bill.last ) {
		return;
	}
	bill.last = progress;
	bill.root.classList.toggle( 'is-peeling', progress > 0 && progress < 1 );
	bill.root.classList.toggle( 'is-peeled', progress >= 1 );
	if ( progress >= 1 ) {
		reveal( bill );
	}
	if ( progress <= 0 || progress >= 1 ) {
		bill.poster.style.clipPath = '';
		return;
	}

	const w = bill.stage.clientWidth;
	const h = bill.stage.clientHeight;
	// The fold travels from the bottom right corner to the top left, and turns
	// flatter as it goes, like a hand pulling the sheet up and across.
	const angle = ( 0.92 - 0.34 * progress ) * ( Math.PI / 2 );
	const d = [ -Math.cos( angle ), -Math.sin( angle ) ];
	const reach = w * Math.cos( angle ) + h * Math.sin( angle );
	const s = reach * progress;
	const along = ( [ x, y ] ) => ( x - w ) * d[ 0 ] + ( y - h ) * d[ 1 ] - s;
	const sheet = [ [ 0, 0 ], [ w, 0 ], [ w, h ], [ 0, h ] ];

	const place = ( polygon ) => css( bill.mirrored ? polygon.map( ( [ x, y ] ) => [ w - x, y ] ) : polygon );

	bill.poster.style.clipPath = place( cut( sheet, along ) );

	const lifted = cut( sheet, ( p ) => -along( p ) ).map( ( p ) => {
		const k = 2 * along( p );
		return [ p[ 0 ] - k * d[ 0 ], p[ 1 ] - k * d[ 1 ] ];
	} );
	bill.back.style.clipPath = place( lifted );

	// The back of the sheet: a black fold, a strip of bare paper, then flat ink.
	const cssAngle = ( ( bill.mirrored ? -1 : 1 ) * Math.atan2( d[ 0 ], -d[ 1 ] ) * 180 ) / Math.PI;
	const half = ( w * Math.abs( d[ 0 ] ) + h * Math.abs( d[ 1 ] ) ) / 2;
	const fold = ( w + d[ 0 ] * s - w / 2 ) * d[ 0 ] + ( h + d[ 1 ] * s - h / 2 ) * d[ 1 ] + half;
	bill.back.style.background = `linear-gradient(${ cssAngle.toFixed( 2 ) }deg, #000 ${ fold + 5 }px, #fff ${ fold + 5 }px ${ fold + 22 }px, var(--back) ${ fold + 22 }px)`;
}

const HOLD = 0.12; // Scroll before the peel starts.
const DONE = 0.8; // Scroll where the poster is fully off.

function layout() {
	for ( const bill of bills ) {
		const box = bill.root.getBoundingClientRect();
		// Not innerHeight, which shrinks when a phone keyboard opens.
		const travel = box.height - bill.stage.clientHeight;
		if ( box.top > innerHeight || box.bottom < 0 ) {
			continue;
		}
		const at = Math.min( 1, Math.max( 0, -box.top / travel ) );
		const t = Math.min( 1, Math.max( 0, ( at - HOLD ) / ( DONE - HOLD ) ) );
		peel( bill, t * t * ( 3 - 2 * t ) );
	}
}

/** Scroll to where a poster has come off, so its demo is ready. */
function uncover( root, behavior = 'smooth' ) {
	if ( calm.matches ) {
		root.querySelector( '.bill__under' ).scrollIntoView();
		return;
	}
	const top = root.getBoundingClientRect().top + scrollY;
	const travel = root.offsetHeight - root.querySelector( '.bill__stage' ).clientHeight;
	scrollTo( { top: top + travel * ( DONE + 0.04 ), behavior } );
}

if ( bills.length ) {
	if ( ! calm.matches ) {
		let queued = false;
		const request = () => {
			if ( ! queued ) {
				queued = true;
				requestAnimationFrame( () => {
					queued = false;
					layout();
				} );
			}
		};
		addEventListener( 'scroll', request, { passive: true } );
		addEventListener( 'resize', () => {
			bills.forEach( ( bill ) => ( bill.last = -1 ) );
			request();
		} );
		layout();
	}
	for ( const bill of bills ) {
		const { root } = bill;
		root.querySelector( '[data-peel]' ).addEventListener( 'click', () => {
			uncover( root );
			if ( calm.matches ) {
				focusUnder( root );
			} else {
				bill.focusBefore = performance.now() + 4000;
			}
		} );
		// Tabbing into a covered demo takes its poster off.
		root.querySelector( '.bill__under' ).addEventListener( 'focusin', () => {
			if ( ! calm.matches && ! root.classList.contains( 'is-peeled' ) ) {
				uncover( root, 'instant' );
			}
		} );
	}
}
