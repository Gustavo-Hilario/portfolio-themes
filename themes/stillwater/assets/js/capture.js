/**
 * TextCap in the browser: drag a box and copy the words inside it.
 * The Mac app reads pixels. This version reads the page's own text.
 */

let toastTimer;
export function toast( message ) {
	const element = document.querySelector( '.toast' );
	element.textContent = message;
	element.classList.add( 'is-on' );
	clearTimeout( toastTimer );
	toastTimer = setTimeout( () => element.classList.remove( 'is-on' ), 3600 );
}

export async function copy( text ) {
	try {
		await navigator.clipboard.writeText( text );
		return true;
	} catch {
		return false;
	}
}

const middle = ( box ) => [ box.left + box.width / 2, box.top + box.height / 2 ];
const holds = ( area, [ x, y ] ) => x >= area.left && x <= area.right && y >= area.top && y <= area.bottom;

/**
 * Returns the visible words whose centre is inside an area, in reading order.
 *
 * @param {Element} root Element to read.
 * @param {DOMRect} area Area in viewport coordinates.
 */
export function readArea( root, area ) {
	const words = [];
	const visible = ( element, point ) => {
		const top = document.elementFromPoint( ...point );
		return top && ( element.contains( top ) || top.contains( element ) );
	};

	// A painted title is read whole, from its label. The label has to say what
	// the title says, so one inside a post can't copy hidden text.
	const whole = new Set();
	const titles = [ ...root.querySelectorAll( '.painted[data-ocr]' ) ].filter( ( art ) => art.dataset.ocr.toLowerCase() === art.textContent.trim().toLowerCase() );
	for ( const art of titles ) {
		const box = art.getBoundingClientRect();
		const width = Math.min( box.right, area.right ) - Math.max( box.left, area.left );
		const height = Math.min( box.bottom, area.bottom ) - Math.max( box.top, area.top );
		if ( width > 0 && height > 0 && width * height > box.width * box.height * 0.4 ) {
			const point = [ Math.max( box.left, area.left ) + width / 2, Math.max( box.top, area.top ) + height / 2 ];
			if ( visible( art, point ) ) {
				words.push( { text: art.dataset.ocr, box } );
				whole.add( art );
			}
		}
	}

	const walker = document.createTreeWalker( root, NodeFilter.SHOW_TEXT, ( node ) => {
		const parent = node.parentElement;
		return ! node.data.trim() || parent.closest( 'script, style, noscript, .screen-reader-text, .tools, .controls, .toast, .shutter, #wpadminbar' ) || whole.has( parent.closest( '.painted' ) )
			? NodeFilter.FILTER_REJECT
			: NodeFilter.FILTER_ACCEPT;
	} );
	const range = document.createRange();
	while ( walker.nextNode() ) {
		const node = walker.currentNode;
		range.selectNodeContents( node );
		const all = range.getBoundingClientRect();
		if ( all.right < area.left || all.left > area.right || all.bottom < area.top || all.top > area.bottom ) {
			continue;
		}
		const titled = titles.includes( node.parentElement.closest( '.painted' ) );
		for ( const word of node.data.matchAll( /\S+/g ) ) {
			range.setStart( node, word.index );
			range.setEnd( node, word.index + word[ 0 ].length );
			const box = range.getBoundingClientRect();
			const point = middle( box );
			if ( box.width && holds( area, point ) && visible( node.parentElement, point ) ) {
				words.push( { text: titled ? word[ 0 ].toUpperCase() : word[ 0 ], box } );
			}
		}
	}

	words.sort( ( a, b ) => {
		const [ ax, ay ] = middle( a.box );
		const [ bx, by ] = middle( b.box );
		return Math.abs( ay - by ) < Math.min( a.box.height, b.box.height ) / 2 ? ax - bx : ay - by;
	} );
	let text = '';
	words.forEach( ( word, i ) => {
		if ( i ) {
			const gap = Math.abs( middle( word.box )[ 1 ] - middle( words[ i - 1 ].box )[ 1 ] );
			text += gap < Math.min( word.box.height, words[ i - 1 ].box.height ) / 2 ? ' ' : '\n';
		}
		text += word.text;
	} );
	return text;
}

/**
 * Lets someone drag a box over a surface.
 *
 * @param {HTMLElement}             surface Element that takes the drag.
 * @param {(area: DOMRect) => void} onDone  Called with the finished box.
 */
export function dragBox( surface, onDone ) {
	surface.addEventListener( 'pointerdown', ( down ) => {
		if ( down.button || down.target.closest( 'button' ) ) {
			return;
		}
		down.preventDefault();
		surface.setPointerCapture( down.pointerId );
		surface.classList.add( 'is-dragging' );
		const origin = surface.getBoundingClientRect();
		const box = document.createElement( 'div' );
		box.className = 'box';
		surface.append( box );
		let area = new DOMRect( down.clientX, down.clientY, 0, 0 );
		const move = ( event ) => {
			const x = Math.min( Math.max( event.clientX, origin.left ), origin.right );
			const y = Math.min( Math.max( event.clientY, origin.top ), origin.bottom );
			area = new DOMRect(
				Math.min( x, down.clientX ),
				Math.min( y, down.clientY ),
				Math.abs( x - down.clientX ),
				Math.abs( y - down.clientY )
			);
			Object.assign( box.style, {
				left: `${ area.x - origin.left }px`,
				top: `${ area.y - origin.top }px`,
				width: `${ area.width }px`,
				height: `${ area.height }px`,
			} );
		};
		const end = ( event ) => {
			surface.removeEventListener( 'pointermove', move );
			surface.removeEventListener( 'pointerup', end );
			surface.removeEventListener( 'pointercancel', end );
			surface.classList.remove( 'is-dragging' );
			box.remove();
			if ( event.type === 'pointerup' ) {
				onDone( area );
			}
		};
		surface.addEventListener( 'pointermove', move );
		surface.addEventListener( 'pointerup', end );
		surface.addEventListener( 'pointercancel', end );
	} );
}

export function capturePage() {
	if ( document.querySelector( '.shutter' ) ) {
		return;
	}
	const before = document.activeElement;
	const shutter = document.createElement( 'div' );
	shutter.className = 'shutter';
	shutter.tabIndex = -1;
	shutter.setAttribute( 'role', 'dialog' );
	shutter.setAttribute( 'aria-modal', 'true' );
	shutter.setAttribute( 'aria-label', 'Copy text from the page' );
	shutter.setAttribute( 'aria-describedby', 'shutter-help' );
	shutter.innerHTML = '<div class="shutter__bar"><p id="shutter-help">Drag over any text to copy it.</p><button type="button">Copy the whole screen</button><button type="button">Cancel</button></div>';
	const buttons = [ ...shutter.querySelectorAll( 'button' ) ];

	const close = () => {
		document.removeEventListener( 'keydown', key, true );
		shutter.remove();
		before?.focus?.( { preventScroll: true } );
	};
	const finish = async ( area ) => {
		close();
		// A tap is not a drag. It means "never mind".
		if ( area.width < 6 && area.height < 6 ) {
			return;
		}
		const text = readArea( document.body, area );
		if ( ! text ) {
			toast( 'No text in that box. Try a bigger one.' );
			return;
		}
		const short = text.length > 140 ? `${ text.slice( 0, 140 ) }…` : text;
		toast( ( await copy( text ) ) ? `Copied:\n${ short }` : `Your browser blocked the clipboard. The text was:\n${ short }` );
	};
	const key = ( event ) => {
		if ( event.key === 'Escape' ) {
			event.preventDefault();
			close();
		} else if ( event.key === 'Tab' ) {
			event.preventDefault();
			buttons[ document.activeElement === buttons[ 0 ] ? 1 : 0 ].focus();
		} else if ( event.key === 'Enter' && ! buttons.includes( document.activeElement ) ) {
			event.preventDefault();
			copyScreen();
		}
	};
	const copyScreen = () => finish( new DOMRect( 0, 0, innerWidth, innerHeight ) );
	buttons[ 0 ].addEventListener( 'click', copyScreen );
	buttons[ 1 ].addEventListener( 'click', close );
	dragBox( shutter, finish );
	document.addEventListener( 'keydown', key, true );
	document.body.append( shutter );
	shutter.focus( { preventScroll: true } );
}
