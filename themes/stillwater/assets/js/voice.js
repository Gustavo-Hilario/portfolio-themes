/**
 * ghostwriter on the page: swaps my words for a robot's, and back.
 * Elements opt in with a data-robot attribute that holds the robot version.
 */
import { toast } from 'stillwater/capture';

const wait = ( ms ) => new Promise( ( done ) => setTimeout( done, ms ) );
let robot = false;
let run = 0;

/** Swaps text word by word. Stops early if a newer swap has started. */
export async function rewrite( element, text, isCurrent = () => true ) {
	if ( matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
		element.textContent = text;
		return;
	}
	const from = element.textContent.split( ' ' );
	const to = text.split( ' ' );
	const steps = Math.max( from.length, to.length );
	element.classList.add( 'is-typing' );
	for ( let i = 1; i <= steps; i++ ) {
		if ( ! isCurrent() ) {
			return;
		}
		element.textContent = [ ...to.slice( 0, i ), ...from.slice( i ) ].join( ' ' );
		await wait( 38 );
	}
	element.textContent = text;
	element.classList.remove( 'is-typing' );
}

export function toggleVoice() {
	robot = ! robot;
	const id = ++run;
	document
		.querySelectorAll( '[data-tool="voice"]' )
		.forEach( ( button ) => button.setAttribute( 'aria-pressed', String( robot ) ) );
	document.querySelectorAll( '[data-robot]' ).forEach( ( element ) => {
		element.dataset.human ??= element.textContent;
		rewrite( element, robot ? element.dataset.robot : element.dataset.human, () => id === run );
	} );
	// While the robot has the page, the river goes quiet.
	document.dispatchEvent( new CustomEvent( robot ? 'stillwater:hush' : 'stillwater:speak', { bubbles: true } ) );
	toast( robot ? 'Robot voice is on. Press it again to get me back.' : 'That is better. This is how I write.' );
}
