/**
 * Shortcuts that open the tools, and the demos.
 * Each tool is its own module and loads the first time it is needed.
 */

/* Tools ------------------------------------------------------------------- */

const tools = {
	emoji: ( value ) => import( 'stillwater/emoji' ).then( ( m ) => m.openPicker( value ) ),
	switcher: () => import( 'stillwater/switcher' ).then( ( m ) => m.openSwitcher() ),
	capture: () => import( 'stillwater/capture' ).then( ( m ) => m.capturePage() ),
	voice: () => import( 'stillwater/voice' ).then( ( m ) => m.toggleVoice() ),
};

// On a phone the tools are behind one button.
const shelf = document.querySelector( '.tools' );
const opener = shelf?.querySelector( '[data-tools]' );
const showShelf = ( open ) => {
	if ( shelf && shelf.classList.contains( 'is-open' ) !== open ) {
		shelf.classList.toggle( 'is-open', open );
		opener.setAttribute( 'aria-expanded', String( open ) );
	}
};
opener?.addEventListener( 'click', () => showShelf( ! shelf.classList.contains( 'is-open' ) ) );

document.addEventListener( 'click', ( event ) => {
	const button = event.target.closest( '[data-tool]' );
	if ( button && shelf?.contains( button ) && opener.checkVisibility() ) {
		// The row closes, so focus has to come back to a button that stays.
		opener.focus( { preventScroll: true } );
	}
	if ( button || ! event.target.closest( '.tools' ) ) {
		showShelf( false );
	}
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
		return localStorage.getItem( 'stillwater-colon' ) !== 'off';
	} catch {
		return true;
	}
};

// Letters typed while the picker is still loading, or null when it is not.
let waiting = null;

document.addEventListener( 'keydown', ( event ) => {
	const command = event.metaKey || event.ctrlKey;
	if ( event.key === 'Escape' && shelf?.classList.contains( 'is-open' ) ) {
		showShelf( false );
		opener.focus( { preventScroll: true } );
	} else if ( command && ! event.shiftKey && event.key.toLowerCase() === 'k' ) {
		event.preventDefault();
		tools.switcher();
	} else if ( waiting !== null && ! command && event.key.length === 1 ) {
		event.preventDefault();
		waiting += event.key;
	} else if ( event.key === ':' && colonIsOn() && ! isEditable( event.target ) && ! document.querySelector( 'dialog[open], .shutter' ) ) {
		event.preventDefault();
		waiting = ':';
		import( 'stillwater/emoji' )
			.then( ( m ) => m.openPicker( waiting ) )
			.finally( () => ( waiting = null ) );
	}
} );

/* The CV ------------------------------------------------------------------ */

// The browser's own print window can save a PDF. The print styles are in stillwater.css.
document.querySelector( '[data-print]' )?.addEventListener( 'click', () => window.print() );

/* Demos ------------------------------------------------------------------- */

// A demo on a project's page starts when it comes into view. Those on Home start with their button.
const near = new IntersectionObserver( ( entries ) => {
	for ( const { isIntersecting, target } of entries ) {
		if ( isIntersecting ) {
			near.unobserve( target );
			import( 'stillwater/demos' ).then( ( m ) => m.start( target ) );
		}
	}
}, { rootMargin: '200px' } );
document.querySelectorAll( '[data-demo]' ).forEach( ( demo ) => demo.closest( '.try' ) || near.observe( demo ) );

document.querySelectorAll( '[data-try]' ).forEach( ( button ) => {
	const panel = document.getElementById( button.getAttribute( 'aria-controls' ) );
	const words = button.firstChild;
	const label = words.data;
	button.addEventListener( 'click', async () => {
		const open = panel.hidden;
		panel.hidden = ! open;
		button.setAttribute( 'aria-expanded', String( open ) );
		words.data = open ? 'Close it' : label;
		if ( open ) {
			const demo = panel.querySelector( '[data-demo]' );
			const { play, start } = await import( 'stillwater/demos' );
			start( demo );
			setTimeout( () => {
				if ( ! panel.hidden ) {
					panel.scrollIntoView( { block: 'nearest', behavior: matchMedia( '(prefers-reduced-motion: reduce)' ).matches ? 'auto' : 'smooth' } );
					play( demo );
				}
			}, 450 );
		}
	} );
} );
