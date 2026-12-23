/**
 * Wires up the demos. A demo can return a function that plays one move, which
 * runs when a visitor opens it. Each one tells its animal what happened.
 */
import { attach } from 'stillwater/emoji';
import { copy, dragBox, readArea } from 'stillwater/capture';
import { createListbox } from 'stillwater/listbox';
import { frecency, highlight, rank } from 'stillwater/switcher';

/** Lets the project's animal react (scene.js). */
const react = ( root, detail ) => root.dispatchEvent( new CustomEvent( 'stillwater:react', { bubbles: true, detail: { slug: root.dataset.demo, ...detail } } ) );

const demos = {
	llamemojis( root ) {
		const states = root.querySelectorAll( '[data-state]' );
		const textarea = root.querySelector( '[data-emoji-field]' );
		const original = textarea.value;
		let played;
		let playing;
		let landed = false;
		let told = 0;
		const tell = ( count ) => {
			if ( count !== told ) {
				told = count;
				react( root, { count } );
			}
		};
		const field = attach( textarea, ( state ) => {
			states.forEach( ( li ) => li.classList.toggle( 'is-on', li.dataset.state === state ) );
			// One butterfly for each letter after the colon, and all of them once the emoji lands.
			// They stay for a while after that, until something else is typed.
			if ( state === 'committing' ) {
				landed = true;
				tell( 10 );
			} else if ( state === 'idle' && landed ) {
				landed = false;
			} else {
				tell( state === 'idle' ? 0 : textarea.value.match( /:([^\s:]*)\s*$/ )?.[ 1 ].length ?? 0 );
			}
		} );
		let busy = false;
		root.addEventListener( 'click', async ( event ) => {
			const chip = event.target.closest( '[data-type]' );
			if ( chip && ! busy ) {
				busy = true;
				await playing;
				if ( textarea.value === played ) {
					textarea.value = original;
				}
				await field.type( chip.dataset.type );
				busy = false;
			}
		} );
		return ( stopped ) => {
			playing = field.type( ':fire', stopped ).then( () => ( played = textarea.value ) );
			return playing;
		};
	},

	textcap( root ) {
		const sign = root.querySelector( '[data-sign]' );
		const output = root.querySelector( '[data-clip]' );
		const give = async ( text ) => {
			if ( ! text ) {
				output.textContent = 'No text in that box. Try a bigger one.';
				return;
			}
			output.textContent = ( await copy( text ) ) ? text : `${ text }\n\n(Your browser blocked the clipboard.)`;
			react( root, { text } );
		};
		dragBox( sign, ( area ) => give( readArea( sign, area ) ) );
		root.querySelector( '[data-sign-all]' ).addEventListener( 'click', () =>
			// Every line, even those scrolled out of view.
			give( [ ...sign.querySelectorAll( 'p' ) ].map( ( line ) => line.textContent ).join( '\n' ) )
		 );
		return async ( stopped ) => {
			const range = document.createRange();
			range.selectNodeContents( sign.children[ 2 ] );
			const words = range.getBoundingClientRect();
			const frame = sign.getBoundingClientRect();
			const box = document.createElement( 'div' );
			box.className = 'box';
			Object.assign( box.style, {
				left: `${ words.left - frame.left - 6 }px`,
				top: `${ words.top - frame.top }px`,
				width: `${ words.width + 12 }px`,
				height: `${ words.height }px`,
			} );
			sign.append( box );
			await box.animate( [ { width: 0, height: 0 }, {} ], { duration: 700, easing: 'ease-in-out' } ).finished;
			if ( ! stopped() ) {
				// Only a visitor's own drag touches their clipboard.
				output.textContent = `${ sign.children[ 2 ].textContent }\n\n(An example. Drag to copy for real.)`;
				react( root, { text: sign.children[ 2 ].textContent } );
				await new Promise( ( done ) => setTimeout( done, 900 ) );
			}
			box.remove();
		};
	},

	devproj( root ) {
		const ago = ( hours ) => Date.now() - hours * 36e5;
		const projects = [
			[ 'portfolio-site', [ 'wordpress' ], 31, 0.4 ],
			[ 'llamemojis', [ 'mac', 'swift' ], 42, 5 ],
			[ 'TextCap', [ 'mac', 'swift' ], 27, 60 ],
			[ 'ghostwriter', [ 'ai' ], 18, 20 ],
			[ 'devproj', [ 'cli', 'go' ], 22, 200 ],
			[ 'recipe-box', [ 'wordpress' ], 9, 900 ],
		].map( ( [ name, tags, visits, hours ] ) => ( { name, tags, visits, last: ago( hours ) } ) );
		const colors = [ '#f0d08a', '#e9b7a0', '#a9cdb4', '#dcbcd6', '#a9cfe0', '#c9c3e6' ];
		const input = root.querySelector( '[data-term-input]' );
		const log = root.querySelector( '[data-term-log]' );
		const tab = root.querySelector( '[data-term-tab]' );
		const list = createListbox( input, {
			label: 'Projects',
			list: root.querySelector( '[data-term-list]' ),
			draw( { name, tags, weight, hits } ) {
				const meta = document.createElement( 'small' );
				meta.textContent = `${ tags.map( ( t ) => `@${ t }` ).join( ' ' ) }  ${ weight }`;
				return [ highlight( name, hits ), meta ];
			},
			onPick: ( { name } ) => open( name ),
		} );
		const render = () => {
			list.show(
				rank(
					projects.map( ( p ) => ( { ...p, weight: frecency( p.visits, p.last ) } ) ),
					input.value
				),
				'No project matches.'
			);
		};
		const open = ( name ) => {
			const at = projects.findIndex( ( p ) => p.name === name );
			projects[ at ].visits++;
			projects[ at ].last = Date.now();
			const line = document.createElement( 'p' );
			line.textContent = `~/projects/${ name }`;
			log.replaceChildren( line );
			tab.textContent = name;
			tab.style.setProperty( '--tab', colors[ at ] );
			input.value = '';
			render();
			react( root, { index: at, text: name } );
		};

		input.addEventListener( 'input', render );
		input.addEventListener( 'keydown', ( event ) => list.key( event ) );
		render();
		return async ( stopped ) => {
			for ( const letter of 'lla' ) {
				if ( stopped() ) {
					return;
				}
				input.value += letter;
				render();
				await new Promise( ( done ) => setTimeout( done, 160 ) );
			}
		};
	},

	ghostwriter( root ) {
		// Invented message. [[ ]] marks what gets the draft rejected.
		const drafts = [
			{
				text: '[[I hope this message finds you well!]] I wanted to reach out regarding the staging site. The issue has been comprehensively resolved. Please do not hesitate to contact me with any questions.',
				rule: 'Skip the greeting card. Start with the news.',
			},
			{
				text: 'The staging site is back. [[The issue has been comprehensively resolved.]] Please do not hesitate to contact me with any questions.',
				rule: 'Say what was wrong and what fixed it.',
			},
			{
				text: 'The staging site is back. A plugin update had filled the disk, so I cleared its logs. [[Please do not hesitate to contact me with any questions.]]',
				rule: 'End when the point is made.',
			},
			{ text: 'The staging site is back. A plugin update had filled the disk, so I cleared its logs.' },
		];
		const draft = root.querySelector( '[data-draft]' );
		const rules = root.querySelector( '[data-rules]' );
		const next = root.querySelector( '[data-draft-next]' );
		const reset = root.querySelector( '[data-draft-reset]' );
		let at = 0;

		const show = () => {
			draft.replaceChildren(
				...drafts[ at ].text.split( /(\[\[.*?\]\])/ ).filter( Boolean ).map( ( part ) => {
					if ( ! part.startsWith( '[[' ) ) {
						return document.createTextNode( part );
					}
					const mark = document.createElement( 'mark' );
					mark.textContent = part.slice( 2, -2 );
					return mark;
				} )
			);
			rules.replaceChildren(
				...drafts.slice( 0, at ).map( ( { rule } ) => {
					const li = document.createElement( 'li' );
					li.textContent = rule;
					return li;
				} )
			);
			if ( ! at ) {
				const li = document.createElement( 'li' );
				li.textContent = 'Nothing yet.';
				rules.append( li );
			}
			next.hidden = at === drafts.length - 1;
			reset.hidden = ! next.hidden;
		};
		next.addEventListener( 'click', () => {
			at++;
			show();
			// The mockingbird repeats the news, which is what each rewrite gets closer to.
			react( root, { text: draft.textContent.split( /(?<=\.) / )[ 0 ] } );
			if ( next.hidden ) {
				reset.focus();
			}
		} );
		reset.addEventListener( 'click', () => {
			at = 0;
			show();
			next.focus();
		} );
		show();
	},
};

const moves = new WeakMap();

export function start( root ) {
	if ( ! moves.has( root ) ) {
		moves.set( root, demos[ root.dataset.demo ]?.( root ) );
	}
}

/** Plays a demo's move, unless the visitor is already using it. */
export function play( root ) {
	start( root );
	const busy = document.activeElement?.matches( 'input, textarea, button' ) && root.contains( document.activeElement );
	const move = moves.get( root );
	if ( ! move || busy ) {
		return;
	}
	const stop = new AbortController();
	for ( const type of [ 'pointerdown', 'keydown' ] ) {
		root.addEventListener( type, () => stop.abort(), { signal: stop.signal, capture: true } );
	}
	move( () => stop.signal.aborted ).finally( () => stop.abort() );
}
