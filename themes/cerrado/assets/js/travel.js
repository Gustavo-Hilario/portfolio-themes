/**
 * Decides how one page turns into the next, printed in the head.
 *
 * rise: from the home scene, the strings go up and pull the new page with them.
 * sink: the way back.
 * swap: between two inner pages the strings stay and the animals change places.
 */
( function ( root ) {
	const home = document.currentScript.dataset.home;
	const calm = matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	const store = {
		get( area, key ) {
			try {
				return window[ area ].getItem( key );
			} catch {
				return null; // Storage can be blocked. Nothing here depends on it.
			}
		},
		set( area, key, value ) {
			try {
				window[ area ].setItem( key, value );
			} catch {}
		},
	};

	root.classList.add( 'js' );

	/** A page kept or loaded ahead of time may have missed a later choice. */
	const readWind = () => {
		const wind = store.get( 'localStorage', 'cerradoWind' );
		if ( wind ) {
			root.classList.toggle( 'is-windless', wind === 'off' );
			dispatchEvent( new Event( 'cerrado:wind' ) );
		}
	};
	readWind();

	const isHome = ( url ) => new URL( url ).pathname === home;
	const slugOf = ( url ) => new URL( url ).pathname.match( /\/work\/([^/]+)\/$/ )?.[ 1 ];
	const travelOf = ( from, to ) => ( isHome( from ) ? ( isHome( to ) ? '' : 'rise' ) : isHome( to ) ? 'sink' : 'swap' );
	const inView = ( element ) => {
		const box = element.getBoundingClientRect();
		return box.width > 0 && box.bottom > 0 && box.top < innerHeight;
	};

	// Names tell the browser which parts of the two pages are the same thing.
	let named = [];
	const name = ( element, value ) => {
		if ( element ) {
			element.style.viewTransitionName = value;
			named.push( element );
		}
	};
	const forget = () => {
		named.forEach( ( element ) => ( element.style.viewTransitionName = '' ) );
		named = [];
	};

	let pressed; // The link someone last used, to tell which of two toucans travels.
	document.addEventListener( 'click', ( event ) => ( pressed = event.target.closest?.( 'a' ) ), true );

	/** Names the home page's strings and the animal that belongs to a project. */
	const cast = ( slug ) => {
		const perches = slug ? [ ...document.querySelectorAll( `.perch--${ CSS.escape( slug ) }` ) ].filter( inView ) : [];
		const perch = perches.find( ( item ) => pressed && item.closest( 'section' ) === pressed.closest( 'section' ) ) ?? perches[ 0 ];
		const strips = [ ...document.querySelectorAll( '.strip' ) ].filter( inView );
		const strip = strips.find( ( item ) => perch && item.closest( 'section' ) === perch.closest( 'section' ) ) ?? strips[ 0 ];
		name( document.querySelector( '.strip--scene' ), 'none' );
		name( perch, 'animal' );
		name( strip, 'strings' );
		return strip?.getBoundingClientRect().bottom ?? innerHeight;
	};

	/** A browser is busiest while a page loads, so the opening holds its first frame until frames come evenly. */
	const waitForSteadyFrames = ( start ) => {
		const limit = performance.now() + 1500;
		let last = 0;
		let even = 0;
		const check = ( now ) => {
			even = document.readyState === 'complete' && now - last < 30 ? even + 1 : 0;
			last = now;
			if ( even > 5 || now > limit ) {
				start();
			} else {
				requestAnimationFrame( check );
			}
		};
		requestAnimationFrame( check );
	};

	let opened = false; // Without storage, at least not twice on one page.
	const opening = () => {
		if ( isHome( location.href ) && ! calm && ! opened && ! store.get( 'sessionStorage', 'cerradoOpened' ) ) {
			root.classList.add( 'is-opening', 'is-waiting' );
			dispatchEvent( new Event( 'cerrado:opening' ) );
			waitForSteadyFrames( () => root.classList.remove( 'is-waiting' ) );
		}
		opened = true;
		store.set( 'sessionStorage', 'cerradoOpened', '1' );
	};

	if ( ! ( 'onpagereveal' in window ) ) {
		opening();
		return;
	}

	addEventListener( 'pageswap', ( event ) => {
		if ( ! event.viewTransition || ! event.activation ) {
			return;
		}
		const to = event.activation.entry.url;
		const travel = travelOf( location.href, to );
		const main = document.getElementById( 'page' );
		forget();
		let edge = main?.getBoundingClientRect().top ?? 0;
		if ( travel === 'rise' ) {
			edge = cast( slugOf( to ) );
		} else if ( travel === 'swap' ) {
			name( main, 'page-before' );
			name( document.querySelector( '.top-strings .perch' ), 'animal-before' );
		}
		store.set( 'sessionStorage', 'cerradoEdge', String( Math.round( edge ) ) );
	} );

	addEventListener( 'pagereveal', ( event ) => {
		forget();
		readWind();
		const from = window.navigation?.activation?.from?.url;
		if ( ! event.viewTransition || ! from ) {
			opening();
			return;
		}
		const travel = travelOf( from, location.href );
		if ( ! travel ) {
			return;
		}
		store.set( 'sessionStorage', 'cerradoOpened', '1' );
		const before = Number( store.get( 'sessionStorage', 'cerradoEdge' ) ?? innerHeight );
		const after = travel === 'sink' ? cast( slugOf( from ) ) : document.getElementById( 'page' )?.getBoundingClientRect().top ?? 0;
		root.style.setProperty( '--travel', `${ Math.abs( before - after ) }px` );
		root.dataset.travel = travel;
		root.classList.remove( 'is-opening', 'is-landed' );
		event.viewTransition.ready.catch( () => {} );
		event.viewTransition.finished.finally( () => {
			forget();
			delete root.dataset.travel;
			root.classList.add( 'is-landed' );
			dispatchEvent( new Event( 'cerrado:landed' ) );
		} );
	} );
} )( document.documentElement );
