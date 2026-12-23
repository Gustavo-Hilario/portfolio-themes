/**
 * devproj in the browser: fuzzy search ranked by how often and how recently
 * you opened something. Runs the ⌘K switcher and the terminal demo.
 */
import { createListbox } from 'stillwater/listbox';

/** The recency steps come from CalcFrecency() in devproj. */
export function frecency( visits, lastVisit, now = Date.now() ) {
	const hours = ( now - lastVisit ) / 36e5;
	const factor = hours < 1 ? 4 : hours < 24 ? 2 : hours < 168 ? 1 : hours < 720 ? 0.5 : 0.25;
	return visits * factor;
}

/** Returns { score, hits } when every letter of the query appears in order. */
export function fuzzy( query, name ) {
	const text = name.toLowerCase();
	const hits = [];
	let from = 0;
	let score = 0;
	for ( const letter of query.toLowerCase().replace( /\s/g, '' ) ) {
		const at = text.indexOf( letter, from );
		if ( at < 0 ) {
			return null;
		}
		score += at === 0 || /[\s_-]/.test( text[ at - 1 ] ) ? 8 : at === from ? 5 : 1;
		hits.push( at );
		from = at + 1;
	}
	return { score: score - text.length * 0.05, hits };
}

/** Filters by `@tag` and by letters, best first. */
export function rank( items, raw ) {
	const tags = [ ...raw.matchAll( /@([\w-]*)/g ) ].map( ( m ) => m[ 1 ].toLowerCase() );
	const query = raw.replace( /@[\w-]*/g, '' ).trim();
	return items
		.filter( ( item ) => tags.every( ( tag ) => item.tags.some( ( t ) => t.toLowerCase().startsWith( tag ) ) ) )
		.map( ( item, order ) => ( { item, order, match: fuzzy( query, item.name ) } ) )
		.filter( ( { match } ) => match )
		.sort( ( a, b ) =>
			( query ? b.match.score - a.match.score : 0 ) ||
			b.item.weight - a.item.weight ||
			a.order - b.order
		)
		.map( ( { item, match } ) => ( { ...item, hits: match.hits } ) );
}

export function highlight( name, hits ) {
	const span = document.createElement( 'span' );
	[ ...name ].forEach( ( letter, i ) => {
		if ( hits.includes( i ) ) {
			const mark = document.createElement( 'mark' );
			mark.textContent = letter;
			span.append( mark );
		} else {
			span.append( letter );
		}
	} );
	return span;
}

const KEY = 'stillwater-visits';
const readVisits = () => {
	try {
		return JSON.parse( localStorage.getItem( KEY ) ) || {};
	} catch {
		return {};
	}
};
const recordVisit = ( name ) => {
	const visits = readVisits();
	visits[ name ] = [ ( visits[ name ]?.[ 0 ] || 0 ) + 1, Date.now() ];
	try {
		localStorage.setItem( KEY, JSON.stringify( visits ) );
	} catch {
		// Private windows can refuse storage. The switcher still works.
	}
};

let dialog;

function build() {
	// Only the theme's own script tag counts. Post text can carry the same id.
	const places = JSON.parse( document.querySelector( 'script#stillwater-destinations' ).textContent );
	dialog = document.createElement( 'dialog' );
	dialog.className = 'switcher';
	dialog.setAttribute( 'aria-label', 'Jump to' );
	dialog.innerHTML = '<label for="switcher-field">Type part of a name, or @mac to filter by tag</label><input id="switcher-field" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"><ul></ul><span class="screen-reader-text" role="status" data-say></span>';
	const input = dialog.querySelector( 'input' );
	const list = createListbox( input, {
		label: 'Places',
		list: dialog.querySelector( 'ul' ),
		draw( { name, url, hint, hits } ) {
			const link = document.createElement( 'a' );
			link.href = url;
			link.tabIndex = -1;
			const small = document.createElement( 'small' );
			small.textContent = hint;
			link.append( highlight( name, hits ), small );
			return [ link ];
		},
		onPick( { name }, event ) {
			if ( event.type === 'keydown' ) {
				// Following the link itself lets the paint spread from it.
				dialog.querySelector( '[aria-selected="true"] a' ).click();
				return;
			}
			recordVisit( name );
			// The page change still needs to know where the link was.
			setTimeout( () => dialog.close() );
		},
	} );
	const render = () => {
		const visits = readVisits();
		list.show(
			rank(
				places.map( ( place ) => ( { ...place, weight: visits[ place.name ] ? frecency( ...visits[ place.name ] ) : 0 } ) ),
				input.value
			),
			'Nothing matches. Delete a letter to widen the search.'
		);
	};

	input.addEventListener( 'input', render );
	input.addEventListener( 'keydown', ( event ) => list.key( event ) );
	dialog.addEventListener( 'click', ( event ) => event.target === dialog && dialog.close() );
	dialog.addEventListener( 'open-switcher', () => {
		input.value = '';
		render();
	} );
	document.body.append( dialog );
}

export function openSwitcher() {
	if ( ! dialog ) {
		build();
	}
	if ( dialog.open ) {
		dialog.close();
		return;
	}
	dialog.dispatchEvent( new Event( 'open-switcher' ) );
	dialog.showModal();
}
