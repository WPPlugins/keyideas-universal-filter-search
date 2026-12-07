/**
 * Smart Search box.
 *
 * Each [kufs_live_search] box carries its settings in data-kufs-live-search.
 * Without this script the box still works as a normal search form.
 */
( function () {
	'use strict';

	var settings = window.kufsLiveSearch || {};
	var i18n = settings.i18n || {};

	/**
	 * Replace %s in a translated string.
	 *
	 * @param {string} text  Text with %s.
	 * @param {string} value Value.
	 * @return {string} Text.
	 */
	function sprintf( text, value ) {
		return String( text || '' ).replace( '%s', value );
	}

	/**
	 * Create an element with a class and optional text.
	 *
	 * @param {string} tag       Tag name.
	 * @param {string} className Class.
	 * @param {string} text      Text content.
	 * @return {HTMLElement} Element.
	 */
	function el( tag, className, text ) {
		var node = document.createElement( tag );

		if ( className ) {
			node.className = className;
		}

		if ( undefined !== text ) {
			node.textContent = text;
		}

		return node;
	}

	/**
	 * Put text into a node, wrapping the searched words in <mark>.
	 *
	 * Built from text nodes, so product names can never inject markup.
	 *
	 * @param {HTMLElement} node Target.
	 * @param {string}      text Text.
	 * @param {string}      term Searched term.
	 */
	function highlightInto( node, text, term ) {
		var words = term.toLowerCase().split( /\s+/ ).filter( function ( word ) {
			return word.length > 0;
		} );

		if ( ! words.length ) {
			node.textContent = text;
			return;
		}

		var lower = text.toLowerCase();
		var ranges = [];

		words.forEach( function ( word ) {
			var from = 0;
			var at = lower.indexOf( word, from );

			while ( -1 !== at ) {
				ranges.push( [ at, at + word.length ] );
				from = at + word.length;
				at = lower.indexOf( word, from );
			}
		} );

		ranges.sort( function ( a, b ) {
			return a[ 0 ] - b[ 0 ];
		} );

		var pos = 0;

		ranges.forEach( function ( range ) {
			// Overlapping matches are merged into the earlier one.
			if ( range[ 0 ] < pos ) {
				if ( range[ 1 ] > pos ) {
					node.lastChild.textContent += text.slice( pos, range[ 1 ] );
					pos = range[ 1 ];
				}
				return;
			}

			node.appendChild( document.createTextNode( text.slice( pos, range[ 0 ] ) ) );
			node.appendChild( el( 'mark', 'kufs-ls__mark', text.slice( range[ 0 ], range[ 1 ] ) ) );
			pos = range[ 1 ];
		} );

		node.appendChild( document.createTextNode( text.slice( pos ) ) );
	}

	var RECENT_KEY = 'kufs_ls_recent';

	/**
	 * Return the shopper's recent searches, newest first. Stored only in this browser.
	 *
	 * @return {string[]} Terms.
	 */
	function getRecent() {
		try {
			var saved = JSON.parse( window.localStorage.getItem( RECENT_KEY ) || '[]' );
			return Array.isArray( saved ) ? saved.filter( function ( term ) {
				return 'string' === typeof term && term;
			} ) : [];
		} catch ( error ) {
			return [];
		}
	}

	/**
	 * Save recent searches. Private browsing or blocked storage is ignored.
	 *
	 * @param {string[]} terms Terms.
	 */
	function setRecent( terms ) {
		try {
			window.localStorage.setItem( RECENT_KEY, JSON.stringify( terms.slice( 0, 10 ) ) );
		} catch ( error ) {
			// Nothing to do: the box works without recent searches.
		}
	}

	/**
	 * Set up one search box.
	 *
	 * @param {HTMLElement} box Box element.
	 */
	function initBox( box ) {
		var config;

		try {
			config = JSON.parse( box.getAttribute( 'data-kufs-live-search' ) || '{}' );
		} catch ( error ) {
			return;
		}

		var form = box.querySelector( '.kufs-ls__form' );
		var input = box.querySelector( '.kufs-ls__input' );
		var list = box.querySelector( '.kufs-ls__results' );
		var status = box.querySelector( '[data-kufs-ls-status]' );

		if ( ! form || ! input || ! list ) {
			return;
		}

		var minChars = config.minChars || 1;
		var cache = {};
		var timer = null;
		var controller = null;
		var lastTerm = '';
		var lastData = null;
		var lastKey = '';
		var activeIndex = -1;

		/**
		 * Return the chosen dropdown filters as a query string; '' without filters.
		 *
		 * @return {string} Query string starting with &.
		 */
		function filterQuery() {
			var query = '';
return query;
		}

		function cleanTerm( value ) {
			return value.trim().replace( /\s+/g, ' ' ).toLowerCase();
		}

		function options() {
			return Array.prototype.slice.call( list.querySelectorAll( '[role="option"]' ) );
		}

		function open() {
			if ( list.childNodes.length ) {
				list.hidden = false;
				input.setAttribute( 'aria-expanded', 'true' );

				// A dropdown wider than the box would run off the right edge; then it opens leftwards.
				box.classList.remove( 'kufs-ls--drop-left' );

				if ( list.getBoundingClientRect().right > document.documentElement.clientWidth - 8 ) {
					box.classList.add( 'kufs-ls--drop-left' );
				}
			}
		}

		function close() {
			list.hidden = true;
			input.setAttribute( 'aria-expanded', 'false' );
			setActive( -1 );
		}

		function setActive( index ) {
			var items = options();

			activeIndex = index;
			items.forEach( function ( item, i ) {
				item.classList.toggle( 'is-active', i === index );
				item.setAttribute( 'aria-selected', i === index ? 'true' : 'false' );
			} );

			if ( items[ index ] ) {
				input.setAttribute( 'aria-activedescendant', items[ index ].id );
				items[ index ].scrollIntoView( { block: 'nearest' } );
			} else {
				input.removeAttribute( 'aria-activedescendant' );
			}
		}

		function announce( text ) {
			if ( status ) {
				status.textContent = text;
			}
		}

		/**
		 * Draw the dropdown for a response.
		 *
		 * @param {Object} data Response from kufs_live_search.
		 */
		function render( data ) {
			var shownTerm = data.corrected || data.term;

			list.textContent = '';
			activeIndex = -1;

			if ( data.redirect ) {
				var go = el( 'a', 'kufs-ls__option kufs-ls__option--link', sprintf( i18n.goTo, input.value.trim() ) );
				go.href = data.redirect;
				addOption( go );
				announce( go.textContent );
				open();
				return;
			}
if ( data.corrected ) {
				list.appendChild( el( 'p', 'kufs-ls__note', sprintf( i18n.showingFor, data.corrected ) ) );
			}

			if ( data.suggestion ) {
				var note = el( 'p', 'kufs-ls__note' );
				var parts = String( i18n.didYouMean || '%s' ).split( '%s' );
				var fix = el( 'button', 'kufs-ls__suggest', data.suggestion );

				fix.type = 'button';
				fix.addEventListener( 'click', function () {
					input.value = data.suggestion;
					input.focus();
					search( true );
				} );
				note.appendChild( document.createTextNode( parts[ 0 ] || '' ) );
				note.appendChild( fix );
				note.appendChild( document.createTextNode( parts[ 1 ] || '' ) );
				list.appendChild( note );
			}
( data.products || [] ).forEach( function ( product ) {
				addOption( renderProduct( product, shownTerm ) );
			} );

			if ( ! ( data.products || [] ).length && data.noResults ) {
				list.appendChild( el( 'p', 'kufs-ls__empty', data.noResults ) );
			}

			if ( data.viewAllUrl ) {
				var all = el( 'a', 'kufs-ls__option kufs-ls__option--all', i18n.viewAll );
				all.href = data.viewAllUrl;

				if ( data.total ) {
					all.appendChild( el( 'span', 'kufs-ls__count', ' (' + data.total + ')' ) );
				}

				addOption( all );
			}

			announce( ( data.products || [] ).length ? sprintf( i18n.resultsCount, String( data.total ) ) : ( data.noResults || '' ) );
			open();
		}

		/**
		 * Remember a finished search: recent searches in this browser, and the trending count when enabled.
		 *
		 * @param {string} term Term.
		 */
		function remember( term ) {
			if ( term.length < minChars ) {
				return;
			}

			if ( config.showRecent ) {
				setRecent( [ term ].concat( getRecent().filter( function ( saved ) {
					return saved !== term;
				} ) ) );
			}
}

		/**
		 * Add a section heading to the dropdown.
		 *
		 * @param {string}           text   Heading.
		 * @param {HTMLElement|null} action Optional button shown next to it.
		 */
		function addHeading( text, action ) {
			var heading = el( 'div', 'kufs-ls__heading' );
			heading.appendChild( el( 'span', '', text ) );

			if ( action ) {
				heading.appendChild( action );
			}

			list.appendChild( heading );
		}

		/**
		 * Add a row of term buttons that search for the term when clicked.
		 *
		 * @param {string[]} terms Terms.
		 */
		function addTermChips( terms ) {
			var row = el( 'div', 'kufs-ls__chips' );

			// The row joins the list first, so option IDs count the chips already added.
			list.appendChild( row );
			terms.forEach( function ( term ) {
				var chip = el( 'button', 'kufs-ls__chip', term );

				chip.type = 'button';
				chip.addEventListener( 'click', function () {
					input.value = term;
					input.focus();
					search( true );
				} );
				addOption( chip, row );
			} );

			return row;
		}

		/**
		 * Show what the box offers before anything is typed: recent searches, then trending
		 * searches, popular categories and products. Shows nothing when there is nothing to offer.
		 */
		function showEmpty() {
			lastTerm = '';
			lastKey = '';
			lastData = null;
			list.textContent = '';
			activeIndex = -1;

			var recent = config.showRecent ? getRecent().slice( 0, config.recentLimit || 5 ) : [];

			if ( recent.length ) {
				var clear = el( 'button', 'kufs-ls__clear', i18n.clear );

				clear.type = 'button';
				clear.addEventListener( 'click', function () {
					setRecent( [] );
					input.focus();
					showEmpty();
				} );
				addHeading( i18n.recent, clear );
				addTermChips( recent );
			}
if ( list.childNodes.length ) {
				open();
			} else {
				close();
			}
		}
/**
		 * Show three shimmering placeholder rows while the first results load.
		 */
		function showSkeleton() {
			list.textContent = '';
			activeIndex = -1;

			for ( var i = 0; i < 3; i++ ) {
				var row = el( 'div', 'kufs-ls__skeleton' );
				var text = el( 'div', 'kufs-ls__skeleton-text' );

				row.setAttribute( 'aria-hidden', 'true' );
				row.appendChild( el( 'div', 'kufs-ls__skeleton-thumb' ) );
				text.appendChild( el( 'div', 'kufs-ls__skeleton-line' ) );
				text.appendChild( el( 'div', 'kufs-ls__skeleton-line' ) );
				row.appendChild( text );
				list.appendChild( row );
			}

			open();
		}

		function addOption( node, parent ) {
			node.id = input.id + '-option-' + options().length;
			node.setAttribute( 'role', 'option' );
			node.setAttribute( 'aria-selected', 'false' );
			( parent || list ).appendChild( node );
		}

		/**
		 * Build one product row. Price HTML comes from WooCommerce on our server; everything else is text.
		 *
		 * @param {Object} product Product data.
		 * @param {string} term    Term to highlight.
		 * @return {HTMLElement} Row link.
		 */
		function renderProduct( product, term ) {
			var row = el( 'a', 'kufs-ls__option kufs-ls__product' );
			var body = el( 'span', 'kufs-ls__body' );
			var name = el( 'span', 'kufs-ls__name' );

			row.href = product.url;

			if ( product.image ) {
				var img = el( 'img', 'kufs-ls__image' );
				img.src = product.image;
				img.alt = '';
				img.loading = 'lazy';
				img.width = 48;
				img.height = 48;
				row.appendChild( img );
			}

			if ( config.highlight ) {
				highlightInto( name, product.name, term );
			} else {
				name.textContent = product.name;
			}

			body.appendChild( name );
row.appendChild( body );

			if ( product.priceHtml ) {
				var price = el( 'span', 'kufs-ls__price' );
				price.innerHTML = product.priceHtml;
				row.appendChild( price );
			}
return row;
		}
/**
		 * Fetch results for the current input value.
		 *
		 * @param {boolean} now Skip the typing delay.
		 */
		function search( now ) {
			var term = cleanTerm( input.value );

			window.clearTimeout( timer );

			if ( term.length < minChars ) {
				box.classList.remove( 'is-loading' );

				if ( '' === term ) {
					showEmpty();
				} else {
					lastTerm = '';
					lastKey = '';
					lastData = null;
					list.textContent = '';
					close();
				}
				return;
			}

			// Results depend on the term and on the chosen dropdown filters.
			var key = term + filterQuery();

			if ( key === lastKey && lastData ) {
				open();
				return;
			}

			if ( cache[ key ] ) {
				lastTerm = term;
				lastKey = key;
				lastData = cache[ key ];
				render( lastData );
				return;
			}

			timer = window.setTimeout( function () {
				// Only the newest request matters; an older one still running is cancelled.
				if ( controller ) {
					controller.abort();
				}

				controller = 'AbortController' in window ? new AbortController() : null;
				box.classList.add( 'is-loading' );

				// Before the first results there is nothing to fade, so placeholder rows show instead.
				if ( ! list.querySelector( '.kufs-ls__product' ) ) {
					showSkeleton();
				}

				var url = settings.ajaxUrl + '?action=kufs_live_search&form_id=' + encodeURIComponent( config.formId ) + '&term=' + encodeURIComponent( term ) + filterQuery();

				fetch( url, { credentials: 'same-origin', signal: controller ? controller.signal : undefined } )
					.then( function ( response ) {
						return response.json();
					} )
					.then( function ( json ) {
						if ( ! json || ! json.success ) {
							throw new Error( 'search failed' );
						}

						cache[ key ] = json.data;

						// The shopper may have typed on, or changed a filter, while this request ran.
						if ( cleanTerm( input.value ) + filterQuery() === key ) {
							lastTerm = term;
							lastKey = key;
							lastData = json.data;
							render( json.data );
						}
					} )
					.catch( function ( error ) {
						if ( error && 'AbortError' === error.name ) {
							return;
						}

						list.textContent = '';
						list.appendChild( el( 'p', 'kufs-ls__empty', i18n.error ) );
						open();
					} )
					.then( function () {
						if ( cleanTerm( input.value ) === term ) {
							box.classList.remove( 'is-loading' );
						}
					} );
			}, now ? 0 : config.typingDelay || 0 );
		}

		input.addEventListener( 'input', function () {
			search( false );
		} );

		input.addEventListener( 'focus', function () {
			if ( '' === cleanTerm( input.value ) ) {
				showEmpty();
			} else if ( cleanTerm( input.value ) + filterQuery() === lastKey && lastData ) {
				open();
			}
		} );

		// Opening a product, "View all" or a redirect from the results finishes the search.
		list.addEventListener( 'click', function ( event ) {
			var link = event.target.closest ? event.target.closest( 'a.kufs-ls__option' ) : null;

			if ( link && lastTerm ) {
				remember( lastTerm );
			}
		} );

		input.addEventListener( 'keydown', function ( event ) {
			var items = options();

			if ( 'ArrowDown' === event.key || 'ArrowUp' === event.key ) {
				if ( list.hidden ) {
					open();
				}

				if ( items.length ) {
					event.preventDefault();
					// Moving past either end goes back to the input (-1), then wraps around.
					var next = activeIndex + ( 'ArrowDown' === event.key ? 1 : -1 );

					if ( next >= items.length ) {
						next = -1;
					} else if ( next < -1 ) {
						next = items.length - 1;
					}

					setActive( next );
				}
			} else if ( 'Enter' === event.key && items[ activeIndex ] && ! list.hidden ) {
				event.preventDefault();
				items[ activeIndex ].click();
			} else if ( 'Escape' === event.key && ! list.hidden ) {
				// The first Escape closes the dropdown; the next one may close the search panel.
				event.preventDefault();
				event.stopPropagation();
				close();
			}
		} );

		// A search shorter than the minimum would show the whole shop, so it is not sent.
		// A redirect rule sends Enter straight to its page.
		form.addEventListener( 'submit', function ( event ) {
			var term = cleanTerm( input.value );

			if ( term.length < minChars ) {
				event.preventDefault();
				input.focus();
				return;
			}

			remember( term );
if ( lastData && lastTerm === term && lastData.redirect ) {
				event.preventDefault();
				window.location.href = lastData.redirect;
			}
		} );

		document.addEventListener( 'click', function ( event ) {
			// A clicked chip may already be gone because the dropdown was redrawn; that click was inside.
			if ( event.target.isConnected && ! box.contains( event.target ) ) {
				close();
			}
		} );

		if ( 'icon' === config.layout || 'overlay' === config.layout ) {
			initToggle( box, config, input );
		}
	}

	/**
	 * Open and close the search panel of the icon and overlay layouts.
	 *
	 * @param {HTMLElement}      box    Box element.
	 * @param {Object}           config Box settings.
	 * @param {HTMLInputElement} input  Search input.
	 */
	function initToggle( box, config, input ) {
		var toggle = box.querySelector( '[data-kufs-ls-open]' );
		var close = box.querySelector( '[data-kufs-ls-close]' );
		var panel = box.querySelector( '.kufs-ls__panel' );

		if ( ! toggle || ! panel ) {
			return;
		}

		function isOpen() {
			return ! panel.hidden;
		}

		function open() {
			panel.hidden = false;
			toggle.setAttribute( 'aria-expanded', 'true' );

			if ( 'overlay' === config.layout ) {
				document.body.classList.add( 'kufs-ls-overlay-open' );
			}

			// The icon panel opens towards the right edge; near the left edge it opens the other way.
			if ( 'icon' === config.layout ) {
				box.classList.remove( 'kufs-ls--open-right' );

				if ( panel.getBoundingClientRect().left < 8 ) {
					box.classList.add( 'kufs-ls--open-right' );
				}
			}

			input.focus();
		}

		function shut( returnFocus ) {
			if ( ! isOpen() ) {
				return;
			}

			panel.hidden = true;
			toggle.setAttribute( 'aria-expanded', 'false' );
			document.body.classList.remove( 'kufs-ls-overlay-open' );

			if ( returnFocus ) {
				toggle.focus();
			}
		}

		toggle.addEventListener( 'click', function () {
			if ( isOpen() ) {
				shut( true );
			} else {
				open();
			}
		} );

		if ( close ) {
			close.addEventListener( 'click', function () {
				shut( true );
			} );
		}

		box.addEventListener( 'keydown', function ( event ) {
			if ( 'Escape' === event.key && isOpen() ) {
				event.preventDefault();
				shut( true );
			}
		} );

		// The icon layout closes when the shopper clicks elsewhere on the page.
		if ( 'icon' === config.layout ) {
			document.addEventListener( 'click', function ( event ) {
				if ( event.target.isConnected && ! box.contains( event.target ) ) {
					shut( false );
				}
			} );
		}

		// Keep keyboard focus inside the full-screen overlay while it is open.
		if ( 'overlay' === config.layout ) {
			panel.addEventListener( 'keydown', function ( event ) {
				if ( 'Tab' !== event.key ) {
					return;
				}

				var focusable = Array.prototype.filter.call(
					panel.querySelectorAll( 'a[href], button, input, [tabindex]:not([tabindex="-1"])' ),
					function ( node ) {
						return ! node.disabled && ! node.hidden && null !== node.offsetParent;
					}
				);

				if ( ! focusable.length ) {
					return;
				}

				var first = focusable[ 0 ];
				var last = focusable[ focusable.length - 1 ];

				if ( event.shiftKey && document.activeElement === first ) {
					event.preventDefault();
					last.focus();
				} else if ( ! event.shiftKey && document.activeElement === last ) {
					event.preventDefault();
					first.focus();
				}
			} );
		}
	}

	function init() {
		document.querySelectorAll( '[data-kufs-live-search]' ).forEach( initBox );
	}

	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
}() );
