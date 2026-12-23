/**
 * llamemojis in the browser: the app's catalogue and ranking rules, a picker
 * for text fields, and a page-wide picker that throws emoji around.
 */
import { createListbox, say } from 'stillwater/listbox';

const LIMIT = 6;
const MIN_QUERY = 2;

/* Search: the same ranking as the llamemojis app ------------------------ */

const normalize = ( raw ) =>
	raw
		.replace( /^:/, '' )
		.normalize( 'NFD' )
		.replace( /[\u0300-\u036f]/g, '' )
		.toLowerCase()
		.replace( /[ -]/g, '_' )
		.replace( /_+/g, '_' );

let catalog;
export function loadCatalog() {
	// Passing on this file's version keeps an old catalogue out of the cache.
	catalog ||= fetch( new URL( `../data/emoji.json${ new URL( import.meta.url ).search }`, import.meta.url ) )
		.then( ( response ) => {
			if ( ! response.ok ) {
				throw new Error( `Emoji catalogue: HTTP ${ response.status }` );
			}
			return response.json();
		} )
		.then( ( rows ) =>
			rows.map( ( [ emoji, aliases, keywords, name ] ) => ( {
				emoji,
				alias: aliases[ 0 ],
				aliases: aliases.map( normalize ),
				keywords: keywords.map( normalize ),
				name: normalize( name ),
			} ) )
		)
		.catch( ( error ) => {
			catalog = undefined;
			throw error;
		} );
	return catalog;
}

/** How far apart the query's letters sit inside the target, or -1. */
function gapPenalty( query, target ) {
	let from = 0;
	let first = -1;
	let last = -1;
	for ( const letter of query ) {
		last = target.indexOf( letter, from );
		if ( last < 0 ) {
			return -1;
		}
		if ( first < 0 ) {
			first = last;
		}
		from = last + 1;
	}
	return last - first + 1 - query.length;
}

function editDistance( a, b ) {
	let previous = Array.from( { length: b.length + 1 }, ( _, i ) => i );
	for ( let i = 1; i <= a.length; i++ ) {
		const current = [ i ];
		for ( let j = 1; j <= b.length; j++ ) {
			current[ j ] =
				a[ i - 1 ] === b[ j - 1 ]
					? previous[ j - 1 ]
					: 1 + Math.min( previous[ j - 1 ], previous[ j ], current[ j - 1 ] );
		}
		previous = current;
	}
	return previous[ b.length ];
}

/** Returns [ tier, score ], lower tiers first, or null. */
function classify( query, entry ) {
	let best = null;
	for ( const alias of entry.aliases ) {
		let match = null;
		if ( alias === query ) {
			match = [ 1, 0 ];
		} else if ( alias.startsWith( query ) ) {
			match = [ 2, 0 ];
		} else if ( alias.includes( `_${ query }` ) ) {
			match = [ 3, 0 ];
		} else {
			const gap = gapPenalty( query, alias );
			match = gap < 0 ? null : [ 4, -gap ];
		}
		if ( match && ( ! best || match[ 0 ] < best[ 0 ] || ( match[ 0 ] === best[ 0 ] && match[ 1 ] > best[ 1 ] ) ) ) {
			best = match;
		}
	}
	if ( best ) {
		return best;
	}
	if ( query.length >= 3 ) {
		const allowed = query.length <= 5 ? 1 : 2;
		const distance = Math.min(
			...entry.aliases.map( ( alias ) =>
				Math.abs( alias.length - query.length ) > allowed ? Infinity : editDistance( query, alias )
			)
		);
		if ( distance <= allowed ) {
			return [ 5, -distance ];
		}
	}
	if ( entry.keywords.some( ( word ) => word.startsWith( query ) ) ) {
		return [ 6, 0 ];
	}
	return entry.name.includes( query ) ? [ 7, 0 ] : null;
}

export function search( entries, raw, limit = LIMIT ) {
	const query = normalize( raw );
	if ( ! query ) {
		return [];
	}
	return entries
		.map( ( entry, order ) => ( { entry, order, match: classify( query, entry ) } ) )
		.filter( ( { match } ) => match )
		.sort( ( a, b ) => a.match[ 0 ] - b.match[ 0 ] || b.match[ 1 ] - a.match[ 1 ] || a.order - b.order )
		.slice( 0, limit )
		.map( ( { entry } ) => entry );
}

/* Suggestion list ---------------------------------------------------------- */

const createList = ( field, onPick, picks ) => {
	const list = createListbox( field, {
		label: 'Emoji',
		picks,
		onPick,
		draw( { emoji, alias } ) {
			const glyph = document.createElement( 'b' );
			glyph.textContent = emoji;
			return [ glyph, `:${ alias }` ];
		},
	} );
	list.element.classList.add( 'picks' );
	return list;
};

/* Text fields --------------------------------------------------------------- */

function caretPosition( field, at ) {
	const mirror = document.createElement( 'div' );
	const style = getComputedStyle( field );
	for ( const name of [ 'font', 'lineHeight', 'letterSpacing', 'padding', 'border', 'boxSizing' ] ) {
		mirror.style[ name ] = style[ name ];
	}
	Object.assign( mirror.style, {
		position: 'absolute',
		visibility: 'hidden',
		whiteSpace: 'pre-wrap',
		overflowWrap: 'break-word',
		width: `${ field.offsetWidth }px`,
	} );
	mirror.textContent = field.value.slice( 0, at );
	const caret = document.createElement( 'span' );
	caret.textContent = '\u200b';
	mirror.append( caret );
	field.parentElement.append( mirror );
	const position = {
		left: field.offsetLeft + caret.offsetLeft,
		top: field.offsetTop + caret.offsetTop + caret.offsetHeight - field.scrollTop,
	};
	mirror.remove();
	return position;
}

/**
 * Adds `:name` suggestions to a textarea.
 *
 * @param {HTMLTextAreaElement}      field   Field to watch.
 * @param {(state: string) => void} onState Called with the trigger's state.
 */
export function attach( field, onState = () => {} ) {
	let start = -1;
	let end = -1;
	let dismissed = -1;
	let run = 0;

	const close = () => {
		start = -1;
		list.show( [] );
		list.element.remove();
	};
	const list = createList(
		field,
		( { emoji, alias } ) => {
			onState( 'committing' );
			field.setRangeText( emoji, start, end, 'end' );
			close();
			field.focus( { preventScroll: true } );
			say( `Inserted ${ alias.replaceAll( '_', ' ' ) }` );
			setTimeout( () => onState( 'idle' ), 450 );
		},
		[ 'Enter', 'Tab' ]
	);
	list.element.classList.add( 'picks--float' );

	const update = async ( caret = field.selectionStart ) => {
		const id = ++run;
		const typed = field.value.slice( 0, caret ).match( /(?:^|[\s(])(:([\p{L}\d_+-]*))$/u );
		const at = typed ? caret - typed[ 1 ].length : -1;
		if ( ! typed || at === dismissed ) {
			close();
			onState( 'idle' );
			return;
		}
		dismissed = -1;
		if ( typed[ 2 ].length < MIN_QUERY ) {
			close();
			onState( 'collecting' );
			return;
		}
		const entries = await loadCatalog().catch( () => null );
		if ( id !== run ) {
			return;
		}
		start = at;
		end = caret;
		onState( 'suggesting' );
		list.show( entries ? search( entries, typed[ 2 ] ) : [], entries ? 'No matches' : 'The emoji list did not load' );
		field.parentElement.append( list.element );
		const { left, top } = caretPosition( field, caret );
		const room = field.parentElement.clientWidth - list.element.offsetWidth;
		list.element.style.left = `${ Math.max( 0, Math.min( left, room ) ) }px`;
		list.element.style.top = `${ top + 6 }px`;
	};

	/** Suggestions belong to the word being typed, so they go when the caret leaves it. */
	const leave = () => {
		if ( start >= 0 && ( field.selectionStart !== end || field.selectionEnd !== end ) ) {
			run++;
			close();
			onState( 'idle' );
		}
	};

	field.addEventListener( 'input', () => update() );
	field.addEventListener( 'keyup', leave );
	field.addEventListener( 'click', leave );
	field.addEventListener( 'keydown', ( event ) => {
		leave();
		if ( start < 0 ) {
			return;
		}
		if ( event.key === 'Escape' ) {
			dismissed = start;
			event.preventDefault();
			close();
			onState( 'idle' );
		} else {
			list.key( event );
		}
	} );
	field.addEventListener( 'blur', () => {
		run++;
		close();
		onState( 'idle' );
	} );

	return {
		/**
		 * Types text at the end of the field, one character at a time.
		 *
		 * @param {string}        text   Text to type.
		 * @param {() => boolean} [stop] Pass this to type without taking focus,
		 *                               until it returns true.
		 */
		async type( text, stop ) {
			if ( ! stop ) {
				field.focus();
			}
			if ( field.value && ! /\s$/.test( field.value ) ) {
				field.value += ' ';
			}
			for ( const letter of text ) {
				if ( stop?.() ) {
					return;
				}
				field.value += letter;
				await update( field.value.length );
				await new Promise( ( done ) => setTimeout( done, 70 ) );
			}
		},
	};
}

/* Page-wide picker ------------------------------------------------------------ */

export function burst( emoji, x, y ) {
	const calm = matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	const pieces = calm ? 1 : [ ...emoji ].length > 4 ? 10 : 26;
	for ( let i = 0; i < pieces; i++ ) {
		const piece = document.createElement( 'span' );
		piece.className = 'burst';
		piece.textContent = emoji;
		piece.setAttribute( 'aria-hidden', 'true' );
		document.body.append( piece );
		const from = `translate(${ x }px, ${ y }px) translate(-50%, -50%)`;
		let animation;
		if ( calm ) {
			animation = piece.animate(
				[ { transform: `${ from } scale(2)`, opacity: 1 }, { transform: `${ from } scale(2)`, opacity: 0 } ],
				{ duration: 1400, easing: 'ease-in' }
			);
		} else {
			const drift = ( Math.random() - 0.5 ) * Math.min( innerWidth, 1100 );
			const rise = innerHeight * ( 0.35 + Math.random() * 0.45 );
			const spin = ( Math.random() - 0.5 ) * 540;
			const size = 0.7 + Math.random() * 1.5;
			animation = piece.animate(
				[
					{ transform: `${ from } scale(0.3)`, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' },
					{
						transform: `translate(${ drift * 0.6 }px, ${ -rise }px) ${ from } rotate(${ spin * 0.5 }deg) scale(${ size })`,
						offset: 0.42,
						easing: 'cubic-bezier(0.6, 0, 0.9, 0.5)',
					},
					{ transform: `translate(${ drift }px, ${ innerHeight * 0.4 }px) ${ from } rotate(${ spin }deg) scale(${ size })` },
				],
				{ duration: 1500 + Math.random() * 900, delay: Math.random() * 120, fill: 'backwards' }
			);
		}
		animation.finished.finally( () => piece.remove() );
	}
}

const COLON_KEY = 'stillwater-colon';

/** Says whether typing a colon anywhere on the page opens the picker. */
export function colonOpensPicker() {
	try {
		return localStorage.getItem( COLON_KEY ) !== 'off';
	} catch {
		return true;
	}
}

let pop;

export function openPicker( value = ':' ) {
	if ( pop ) {
		pop.input.focus();
		return;
	}
	const before = document.activeElement;
	const root = document.createElement( 'div' );
	root.className = 'pop';
	root.innerHTML = '<label for="pop-field">Name an emoji, then press Enter</label><input id="pop-field" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="pop__switch"></button>';
	const input = root.querySelector( 'input' );
	const toggle = root.querySelector( 'button' );
	const close = ( refocus ) => {
		if ( ! pop ) {
			return;
		}
		pop = null;
		root.remove();
		if ( refocus && before?.isConnected ) {
			before.focus( { preventScroll: true } );
		}
	};
	const list = createList( input, ( { emoji, alias } ) => {
		const box = root.getBoundingClientRect();
		close( true );
		say( alias.replaceAll( '_', ' ' ) );
		burst( emoji, box.left + box.width / 2, box.top );
	} );
	const update = async () => {
		const query = input.value.replace( /^:/, '' );
		if ( query.length < MIN_QUERY ) {
			list.show( [], 'Try fire, llama or shrug' );
			return;
		}
		const typed = input.value;
		const entries = await loadCatalog().catch( () => null );
		if ( typed === input.value ) {
			list.show( entries ? search( entries, query ) : [], entries ? 'No matches' : 'The emoji list did not load' );
		}
	};
	input.after( list.element );
	document.body.append( root );
	pop = { input };
	input.value = value;
	input.focus( { preventScroll: true } );
	input.addEventListener( 'input', update );
	input.addEventListener( 'keydown', ( event ) => list.key( event ) );
	root.addEventListener( 'keydown', ( event ) => event.key === 'Escape' && close( true ) );
	root.addEventListener( 'focusout', ( event ) => ! root.contains( event.relatedTarget ) && close( false ) );

	const label = () => {
		toggle.textContent = colonOpensPicker() ? 'Turn off the : shortcut' : 'Turn on the : shortcut';
	};
	toggle.addEventListener( 'pointerdown', ( event ) => event.preventDefault() );
	toggle.addEventListener( 'click', () => {
		try {
			localStorage.setItem( COLON_KEY, colonOpensPicker() ? 'off' : 'on' );
		} catch {
			// Private windows can refuse storage. The shortcut stays as it is.
		}
		label();
	} );
	label();
	update();
}
