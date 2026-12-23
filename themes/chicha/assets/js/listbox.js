/**
 * A text field with a list of results under it. The field keeps focus and
 * screen readers hear the selected result. Every search on the site uses it.
 */

let count = 0;

/** Announces a message to screen readers without showing it. */
export function say( message ) {
	// Everything outside an open dialog is silent, so dialogs bring their own.
	const region = document.querySelector( 'dialog[open] [data-say]' ) ?? document.querySelector( '[data-say]' );
	if ( region ) {
		region.textContent = message;
	}
}

/**
 * Connects a field to a list.
 *
 * @param {HTMLElement}      field           Field that filters the list.
 * @param {Object}           options
 * @param {string}           options.label   Name of the list.
 * @param {Function}         options.draw    Returns an item's child nodes.
 * @param {Function}         options.onPick  Called with the item and the event.
 * @param {HTMLUListElement} [options.list]  Existing list to use.
 * @param {string[]}         [options.picks] Keys that pick the selected item.
 */
export function createListbox( field, { label, draw, onPick, list = document.createElement( 'ul' ), picks = [ 'Enter' ] } ) {
	list.id = `listbox-${ ++count }`;
	list.setAttribute( 'role', 'listbox' );
	list.setAttribute( 'aria-label', label );
	field.setAttribute( 'role', 'combobox' );
	field.setAttribute( 'aria-autocomplete', 'list' );
	field.setAttribute( 'aria-controls', list.id );
	field.setAttribute( 'aria-expanded', 'false' );

	let items = [];
	let index = 0;
	const mark = () => {
		if ( ! items.length ) {
			field.removeAttribute( 'aria-activedescendant' );
			return;
		}
		[ ...list.children ].forEach( ( li, i ) => li.setAttribute( 'aria-selected', String( i === index ) ) );
		const on = list.children[ index ];
		field.setAttribute( 'aria-activedescendant', on.id );
		// Scrolls the list only. scrollIntoView() would move the page too.
		if ( on.offsetTop < list.scrollTop ) {
			list.scrollTop = on.offsetTop;
		} else if ( on.offsetTop + on.offsetHeight > list.scrollTop + list.clientHeight ) {
			list.scrollTop = on.offsetTop + on.offsetHeight - list.clientHeight;
		}
	};
	list.addEventListener( 'pointerdown', ( event ) => event.preventDefault() );
	list.addEventListener( 'click', ( event ) => {
		const item = items[ [ ...list.children ].indexOf( event.target.closest( '[role="option"]' ) ) ];
		if ( item ) {
			onPick( item, event );
		}
	} );

	return {
		element: list,
		show( next, empty = '' ) {
			items = next;
			index = 0;
			list.replaceChildren(
				...items.map( ( item, i ) => {
					const li = document.createElement( 'li' );
					li.id = `${ list.id }-${ i }`;
					li.setAttribute( 'role', 'option' );
					li.append( ...draw( item ) );
					return li;
				} )
			);
			if ( ! items.length && empty ) {
				const li = document.createElement( 'li' );
				li.className = 'listbox__none';
				li.setAttribute( 'role', 'option' );
				li.setAttribute( 'aria-disabled', 'true' );
				li.textContent = empty;
				list.append( li );
			}
			say( items.length ? '' : empty );
			field.setAttribute( 'aria-expanded', String( items.length > 0 ) );
			mark();
		},
		/** Returns true when the key was used. */
		key( event ) {
			if ( ! items.length ) {
				return false;
			}
			if ( event.key === 'ArrowDown' || event.key === 'ArrowUp' ) {
				index = ( index + ( event.key === 'ArrowDown' ? 1 : -1 ) + items.length ) % items.length;
				mark();
			} else if ( picks.includes( event.key ) ) {
				onPick( items[ index ], event );
			} else {
				return false;
			}
			event.preventDefault();
			return true;
		},
	};
}
