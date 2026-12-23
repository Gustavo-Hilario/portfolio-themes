/**
 * Shortcuts that open the tools, and the demos.
 * Each tool is its own module and loads the first time it is needed.
 */

/* Tools ------------------------------------------------------------------- */

const tools = {
	emoji: ( value ) => import( 'cerrado/emoji' ).then( ( m ) => m.openPicker( value ) ),
	switcher: () => import( 'cerrado/switcher' ).then( ( m ) => m.openSwitcher() ),
	capture: () => import( 'cerrado/capture' ).then( ( m ) => m.capturePage() ),
	voice: () => import( 'cerrado/voice' ).then( ( m ) => m.toggleVoice() ),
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
		return localStorage.getItem( 'cerradoColon' ) !== 'off';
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
		import( 'cerrado/emoji' )
			.then( ( m ) => m.openPicker( waiting ) )
			.finally( () => ( waiting = null ) );
	}
} );

/* Demos ------------------------------------------------------------------- */

const isFolded = ( demo ) => demo.closest( '.verse__try:not(.is-open)' );
const near = new IntersectionObserver( ( entries ) => {
	for ( const { isIntersecting, target } of entries ) {
		if ( isIntersecting && ! isFolded( target ) ) {
			near.unobserve( target );
			import( 'cerrado/demos' ).then( ( m ) => m.start( target ) );
		}
	}
} );
document.querySelectorAll( '[data-demo]' ).forEach( ( demo ) => isFolded( demo ) || near.observe( demo ) );

// "Try it" unfolds a demo under its strings.
document.querySelectorAll( '[data-try]' ).forEach( ( button ) => {
	const panel = document.getElementById( button.getAttribute( 'aria-controls' ) );
	const label = button.textContent;
	panel.inert = true;
	button.addEventListener( 'click', async () => {
		const open = panel.classList.toggle( 'is-open' );
		panel.inert = ! open;
		button.setAttribute( 'aria-expanded', String( open ) );
		button.textContent = open ? 'Fold it away' : label;
		if ( open ) {
			const name = document.createElement( 'span' );
			name.className = 'screen-reader-text';
			name.textContent = `: ${ button.dataset.try }`;
			button.append( name );
		}
		if ( open ) {
			const demo = panel.querySelector( '[data-demo]' );
			const { play, start } = await import( 'cerrado/demos' );
			start( demo );
			setTimeout( () => {
				if ( panel.classList.contains( 'is-open' ) ) {
					panel.scrollIntoView( { block: 'nearest', behavior: matchMedia( '(prefers-reduced-motion: reduce)' ).matches ? 'auto' : 'smooth' } );
					play( demo );
				}
			}, 450 );
		}
	} );
} );
