( function () {
	'use strict';

	document.querySelectorAll( '[data-kufs-frontend]' ).forEach( function ( root ) {
		var shell = root.querySelector( '[data-kufs-filter-shell]' );
		var openButton = root.querySelector( '[data-kufs-open-filters]' );
		var closeButtons = root.querySelectorAll( '[data-kufs-close-filters]' );
		var topForm = root.querySelector( '.kufs-top-filter-form' );
		var drawerForm = root.querySelector( '.kufs-filter-form' );
		var forms = [ topForm, drawerForm ].filter( Boolean );
		var applyMode = root.getAttribute( 'data-kufs-apply-mode' ) || 'show';
		var instantSubmitTimer = null;
		var submitAjaxHandler = null;
		var FILTER_STORAGE_TTL_MS = 30 * 60 * 1000;

		function getFilterStorageKey() {
			return 'kufs_filters:' + window.location.pathname;
		}

		function readStoredFilters() {
			try {
				var raw = window.localStorage ? window.localStorage.getItem( getFilterStorageKey() ) : null;

				if ( ! raw ) {
					return null;
				}

				var parsed = JSON.parse( raw );

				if ( ! parsed || ! parsed.q || ! parsed.ts || ( Date.now() - parsed.ts ) > FILTER_STORAGE_TTL_MS ) {
					return null;
				}

				return parsed;
			} catch ( error ) {
				return null;
			}
		}

		function clearStoredFilters() {
			try {
				if ( window.localStorage ) {
					window.localStorage.removeItem( getFilterStorageKey() );
				}
			} catch ( error ) {
				// Storage may be unavailable in privacy modes.
			}
		}

		function saveOrClearStoredFilters( queryString ) {
			try {
				if ( ! window.localStorage ) {
					return;
				}

				var hasFilterParam = false;
				new URLSearchParams( queryString ).forEach( function ( value, key ) {
					if ( 0 === key.indexOf( 'kufs_' ) ) {
						hasFilterParam = true;
					}
				} );

				if ( hasFilterParam ) {
					window.localStorage.setItem( getFilterStorageKey(), JSON.stringify( { q: queryString, ts: Date.now() } ) );
				} else {
					clearStoredFilters();
				}
			} catch ( error ) {
				// Storage may be unavailable in privacy modes.
			}
		}

		( function restoreOrSaveFilterState() {
			var currentQuery = window.location.search.replace( /^\?/, '' );

			if ( /(^|&)kufs_[^=&]+=/.test( currentQuery ) ) {
				saveOrClearStoredFilters( currentQuery );
				return;
			}

			var stored = readStoredFilters();

			if ( stored && stored.q ) {
				window.location.replace( window.location.pathname + '?' + stored.q );
			}
		}() );

		root.querySelectorAll( '.kufs-filter-reset' ).forEach( function ( link ) {
			link.addEventListener( 'click', function () {
				clearStoredFilters();
			} );
		} );

		root.querySelectorAll( '.kufs-chip' ).forEach( function ( chip ) {
			chip.addEventListener( 'click', function () {
				try {
					var targetQuery = new URL( chip.href, window.location.href ).search.replace( /^\?/, '' );

					if ( ! /(^|&)kufs_[^=&]+=/.test( targetQuery ) ) {
						clearStoredFilters();
					}
				} catch ( error ) {
					// Ignore malformed chip URLs.
				}
			} );
		} );

		function updateIconScroller( scroller ) {
			var row = scroller.querySelector( '[data-kufs-icon-row]' );
			var prev = scroller.querySelector( '[data-kufs-icon-scroll="prev"]' );
			var next = scroller.querySelector( '[data-kufs-icon-scroll="next"]' );
			var maxScroll;

			if ( ! row || ! prev || ! next ) {
				return;
			}

			maxScroll = Math.max( 0, row.scrollWidth - row.clientWidth - 1 );
			prev.disabled = row.scrollLeft <= 1;
			next.disabled = row.scrollLeft >= maxScroll;
			scroller.classList.toggle( 'has-prev', ! prev.disabled );
			scroller.classList.toggle( 'has-next', ! next.disabled );
		}

		function scrollIconRow( scroller, direction ) {
			var row = scroller.querySelector( '[data-kufs-icon-row]' );
			var distance;

			if ( ! row ) {
				return;
			}

			distance = Math.max( 120, Math.floor( row.clientWidth * 0.75 ) );

			// Scroll by whole options and land on an option start, so no option is cut in half at the left edge.
			var items = row.children;
			if ( items.length > 1 ) {
				var firstBox = items[ 0 ].getBoundingClientRect();
				var step = items[ 1 ].getBoundingClientRect().left - firstBox.left;
				if ( step > 0 ) {
					var count = Math.max( 1, Math.floor( distance / step ) );
					var start = firstBox.left - row.getBoundingClientRect().left + row.scrollLeft;
					var index = Math.round( ( row.scrollLeft - start + 4 ) / step );
					index = direction === 'next' ? index + count : Math.max( 0, index - count );
					row.scrollTo( {
						left: 0 === index ? 0 : start + index * step - 4,
						behavior: 'smooth'
					} );
					window.setTimeout( function () {
						updateIconScroller( scroller );
					}, 320 );
					return;
				}
			}

			row.scrollBy( {
				left: direction === 'next' ? distance : -distance,
				behavior: 'smooth'
			} );
			window.setTimeout( function () {
				updateIconScroller( scroller );
			}, 240 );
		}

		function formatPrice( value ) {
			return '$' + Number( value || 0 ).toLocaleString();
		}

		function parsePrice( value ) {
			return Number( String( value || '' ).replace( /[^0-9.]/g, '' ) || 0 );
		}

		function updatePriceRange( range, source ) {
			var minRange = range.querySelector( '[data-kufs-price-range-input="min"]' );
			var maxRange = range.querySelector( '[data-kufs-price-range-input="max"]' );
			var minNumber = range.querySelector( '[data-kufs-price-number="min"]' );
			var maxNumber = range.querySelector( '[data-kufs-price-number="max"]' );
			var minLabel = range.querySelector( '[data-kufs-price-min-label]' );
			var maxLabel = range.querySelector( '[data-kufs-price-max-label]' );
			var track = range.querySelector( '.kufs-range-slider__track' );
			var floor = minRange ? Number( minRange.min || 0 ) : 0;
			var ceiling = maxRange ? Number( maxRange.max || 10000 ) : 10000;
			var low = source === minNumber && minNumber ? parsePrice( minNumber.value || minNumber.getAttribute( 'data-kufs-price-raw' ) || floor ) : Number( minRange.value || floor );
			var high = source === maxNumber && maxNumber ? parsePrice( maxNumber.value || maxNumber.getAttribute( 'data-kufs-price-raw' ) || ceiling ) : Number( maxRange.value || ceiling );
			var span = Math.max( 1, ceiling - floor );

			if ( ! minRange || ! maxRange || ! minNumber || ! maxNumber ) {
				return;
			}

			low = Math.max( floor, Math.min( low, ceiling ) );
			high = Math.max( floor, Math.min( high, ceiling ) );

			if ( low > high ) {
				if ( source === minRange || source === minNumber ) {
					high = low;
				} else {
					low = high;
				}
			}

			minRange.value = String( low );
			maxRange.value = String( high );
			minNumber.value = formatPrice( low );
			maxNumber.value = formatPrice( high );
			minNumber.setAttribute( 'data-kufs-price-raw', String( low ) );
			maxNumber.setAttribute( 'data-kufs-price-raw', String( high ) );

			if ( minLabel ) {
				minLabel.textContent = formatPrice( low );
			}

			if ( maxLabel ) {
				maxLabel.textContent = formatPrice( high );
			}

			if ( track ) {
				track.style.setProperty( '--kufs-range-start', Math.max( 0, Math.min( 100, ( ( low - floor ) / span ) * 100 ) ) + '%' );
				track.style.setProperty( '--kufs-range-end', Math.max( 0, Math.min( 100, ( ( high - floor ) / span ) * 100 ) ) + '%' );
			}
		}

		function submitPriceRangeInstantly( range, source ) {
			if ( applyMode !== 'instant' || ! source ) {
				return;
			}

			updatePriceRange( range, source );
			submitFormInstantly( source.closest( 'form' ) );
		}

		function updateStepperRange( range, source ) {
			var minRange = range.querySelector( '[data-kufs-stepper-range-input="min"]' );
			var maxRange = range.querySelector( '[data-kufs-stepper-range-input="max"]' );
			var segments = range.querySelectorAll( '[data-kufs-stepper-segment-index]' );
			var labels = range.querySelectorAll( '[data-kufs-stepper-label-index]' );
			var maxIndex;
			var low;
			var high;

			if ( ! minRange || ! maxRange ) {
				return;
			}

			maxIndex = Number( maxRange.max || 0 );
			low = Number( minRange.value || 0 );
			high = Number( maxRange.value || maxIndex );

			low = Math.max( 0, Math.min( low, maxIndex ) );
			high = Math.max( 0, Math.min( high, maxIndex ) );

			if ( low > high ) {
				if ( source === minRange ) {
					high = low;
				} else {
					low = high;
				}
			}

			minRange.value = String( low );
			maxRange.value = String( high );

			segments.forEach( function ( segment ) {
				var index = Number( segment.getAttribute( 'data-kufs-stepper-segment-index' ) );
				segment.classList.toggle( 'is-active', index >= low && index < high );
			} );

			labels.forEach( function ( label ) {
				var index = Number( label.getAttribute( 'data-kufs-stepper-label-index' ) );
				label.classList.toggle( 'is-active', index >= low && index < high );
			} );
		}

		function submitStepperRangeInstantly( range, source ) {
			if ( applyMode !== 'instant' || ! source ) {
				return;
			}

			updateStepperRange( range, source );
			submitFormInstantly( source.closest( 'form' ) );
		}

		function formatNonlinearNumber( value ) {
			return Number( value || 0 ).toLocaleString();
		}

		function parseNonlinearNumber( value ) {
			return Number( String( value || '' ).replace( /[^0-9.\-]/g, '' ) || 0 );
		}

		// Exponent > 1 compresses low values into the low end of the track and expands high values into a fast jump near the ceiling.
		function nonlinearPercentToValue( percent, floor, ceiling, exponent ) {
			var t = Math.max( 0, Math.min( 1, percent / 100 ) );
			return Math.round( floor + ( ceiling - floor ) * Math.pow( t, exponent ) );
		}

		function nonlinearValueToPercent( value, floor, ceiling, exponent ) {
			var span = Math.max( 1, ceiling - floor );
			var t = Math.max( 0, Math.min( 1, ( value - floor ) / span ) );
			return Math.pow( t, 1 / exponent ) * 100;
		}

		// Native inputs operate in position-percent space (0-100), not value-space like the price slider,
		// because a curved value scale must not distort how far the thumb travels per pixel of drag.
		function updateNonlinearRange( range, source ) {
			var minRange = range.querySelector( '[data-kufs-nonlinear-range-input="min"]' );
			var maxRange = range.querySelector( '[data-kufs-nonlinear-range-input="max"]' );
			var minNumber = range.querySelector( '[data-kufs-nonlinear-range-number="min"]' );
			var maxNumber = range.querySelector( '[data-kufs-nonlinear-range-number="max"]' );
			var track = range.querySelector( '.kufs-range-slider__track' );
			var floor = Number( range.getAttribute( 'data-kufs-nonlinear-range-floor' ) || 0 );
			var ceiling = Number( range.getAttribute( 'data-kufs-nonlinear-range-ceiling' ) || 10000 );
			var exponent = Number( range.getAttribute( 'data-kufs-nonlinear-range-curve' ) || 2 );
			var lowPercent;
			var highPercent;
			var low;
			var high;

			if ( ! minRange || ! maxRange || ! minNumber || ! maxNumber ) {
				return;
			}

			if ( source === minNumber ) {
				minRange.value = String( nonlinearValueToPercent( parseNonlinearNumber( minNumber.value ), floor, ceiling, exponent ) );
			} else if ( source === maxNumber ) {
				maxRange.value = String( nonlinearValueToPercent( parseNonlinearNumber( maxNumber.value ), floor, ceiling, exponent ) );
			}

			lowPercent = Math.max( 0, Math.min( 100, Number( minRange.value || 0 ) ) );
			highPercent = Math.max( 0, Math.min( 100, Number( maxRange.value || 100 ) ) );

			if ( lowPercent > highPercent ) {
				if ( source === minRange || source === minNumber ) {
					highPercent = lowPercent;
				} else {
					lowPercent = highPercent;
				}
			}

			minRange.value = String( lowPercent );
			maxRange.value = String( highPercent );

			low = nonlinearPercentToValue( lowPercent, floor, ceiling, exponent );
			high = nonlinearPercentToValue( highPercent, floor, ceiling, exponent );

			minNumber.value = formatNonlinearNumber( low );
			maxNumber.value = formatNonlinearNumber( high );
			minNumber.setAttribute( 'data-kufs-nonlinear-range-raw', String( low ) );
			maxNumber.setAttribute( 'data-kufs-nonlinear-range-raw', String( high ) );

			if ( track ) {
				track.style.setProperty( '--kufs-range-start', lowPercent + '%' );
				track.style.setProperty( '--kufs-range-end', highPercent + '%' );
			}
		}

		function submitNonlinearRangeInstantly( range, source ) {
			if ( applyMode !== 'instant' || ! source ) {
				return;
			}

			updateNonlinearRange( range, source );
			submitFormInstantly( source.closest( 'form' ) );
		}

		function setOpen( isOpen ) {
			if ( ! shell ) {
				return;
			}

			shell.classList.toggle( 'is-open', isOpen );
			shell.setAttribute( 'aria-hidden', isOpen ? 'false' : 'true' );
			document.body.classList.toggle( 'kufs-filter-open', isOpen );

			if ( openButton ) {
				openButton.setAttribute( 'aria-expanded', isOpen ? 'true' : 'false' );
			}
		}

		if ( openButton ) {
			openButton.addEventListener( 'click', function () {
				setOpen( true );
			} );
		}
closeButtons.forEach( function ( button ) {
			button.addEventListener( 'click', function () {
				setOpen( false );
			} );
		} );

		root.querySelectorAll( '[data-kufs-price-range]' ).forEach( function ( range ) {
			var rangeInputs = range.querySelectorAll( '[data-kufs-price-range-input]' );

			updatePriceRange( range, null );

			range.addEventListener( 'input', function ( event ) {
				if ( event.target.closest( '[data-kufs-price-range-input], [data-kufs-price-number]' ) ) {
					updatePriceRange( range, event.target );
				}
			} );

			range.addEventListener( 'focusin', function ( event ) {
				var numberInput = event.target.closest( '[data-kufs-price-number]' );

				if ( numberInput ) {
					numberInput.value = numberInput.getAttribute( 'data-kufs-price-raw' ) || parsePrice( numberInput.value );
				}
			} );

			range.addEventListener( 'focusout', function ( event ) {
				if ( event.target.closest( '[data-kufs-price-number]' ) ) {
					updatePriceRange( range, event.target );
				}
			} );

			if ( applyMode === 'instant' ) {
				rangeInputs.forEach( function ( input ) {
					input.addEventListener( 'change', function ( event ) {
						submitPriceRangeInstantly( range, event.target );
					} );
					input.addEventListener( 'pointerup', function ( event ) {
						submitPriceRangeInstantly( range, event.target );
					} );

					if ( ! window.PointerEvent ) {
						input.addEventListener( 'mouseup', function ( event ) {
							submitPriceRangeInstantly( range, event.target );
						} );
						input.addEventListener( 'touchend', function ( event ) {
							submitPriceRangeInstantly( range, event.target );
						} );
					}
				} );
			}
		} );

		root.querySelectorAll( '[data-kufs-stepper-range]' ).forEach( function ( range ) {
			var stepperInputs = range.querySelectorAll( '[data-kufs-stepper-range-input]' );

			updateStepperRange( range, null );

			range.addEventListener( 'input', function ( event ) {
				if ( event.target.closest( '[data-kufs-stepper-range-input]' ) ) {
					updateStepperRange( range, event.target );
				}
			} );

			if ( applyMode === 'instant' ) {
				stepperInputs.forEach( function ( input ) {
					input.addEventListener( 'change', function ( event ) {
						submitStepperRangeInstantly( range, event.target );
					} );
					input.addEventListener( 'pointerup', function ( event ) {
						submitStepperRangeInstantly( range, event.target );
					} );

					if ( ! window.PointerEvent ) {
						input.addEventListener( 'mouseup', function ( event ) {
							submitStepperRangeInstantly( range, event.target );
						} );
						input.addEventListener( 'touchend', function ( event ) {
							submitStepperRangeInstantly( range, event.target );
						} );
					}
				} );
			}
		} );

		root.querySelectorAll( '[data-kufs-nonlinear-range]' ).forEach( function ( range ) {
			var nonlinearRangeInputs = range.querySelectorAll( '[data-kufs-nonlinear-range-input]' );

			updateNonlinearRange( range, null );

			range.addEventListener( 'input', function ( event ) {
				if ( event.target.closest( '[data-kufs-nonlinear-range-input], [data-kufs-nonlinear-range-number]' ) ) {
					updateNonlinearRange( range, event.target );
				}
			} );

			range.addEventListener( 'focusin', function ( event ) {
				var numberInput = event.target.closest( '[data-kufs-nonlinear-range-number]' );

				if ( numberInput ) {
					numberInput.value = numberInput.getAttribute( 'data-kufs-nonlinear-range-raw' ) || parseNonlinearNumber( numberInput.value );
				}
			} );

			range.addEventListener( 'focusout', function ( event ) {
				if ( event.target.closest( '[data-kufs-nonlinear-range-number]' ) ) {
					updateNonlinearRange( range, event.target );
				}
			} );

			if ( applyMode === 'instant' ) {
				nonlinearRangeInputs.forEach( function ( input ) {
					input.addEventListener( 'change', function ( event ) {
						submitNonlinearRangeInstantly( range, event.target );
					} );
					input.addEventListener( 'pointerup', function ( event ) {
						submitNonlinearRangeInstantly( range, event.target );
					} );

					if ( ! window.PointerEvent ) {
						input.addEventListener( 'mouseup', function ( event ) {
							submitNonlinearRangeInstantly( range, event.target );
						} );
						input.addEventListener( 'touchend', function ( event ) {
							submitNonlinearRangeInstantly( range, event.target );
						} );
					}
				} );
			}
		} );

		root.querySelectorAll( '[data-kufs-icon-scroller]' ).forEach( function ( scroller ) {
			var row = scroller.querySelector( '[data-kufs-icon-row]' );

			updateIconScroller( scroller );

			scroller.querySelectorAll( '[data-kufs-icon-scroll]' ).forEach( function ( button ) {
				button.addEventListener( 'click', function () {
					scrollIconRow( scroller, button.getAttribute( 'data-kufs-icon-scroll' ) );
				} );
			} );

			if ( row ) {
				row.addEventListener( 'scroll', function () {
					updateIconScroller( scroller );
				} );
			}
		} );

		window.addEventListener( 'resize', function () {
			root.querySelectorAll( '[data-kufs-icon-scroller]' ).forEach( updateIconScroller );
		} );
root.querySelectorAll( '.kufs-filter-group select:not([multiple])' ).forEach( function ( select ) {
			select.addEventListener( 'focusin', function () {
				select.classList.add( 'kufs-is-open' );
			} );

			select.addEventListener( 'focusout', function () {
				select.classList.remove( 'kufs-is-open' );
			} );

			select.addEventListener( 'change', function () {
				select.classList.remove( 'kufs-is-open' );
			} );

			select.addEventListener( 'keydown', function ( event ) {
				if ( 'Escape' === event.key ) {
					select.classList.remove( 'kufs-is-open' );
				}
			} );
		} );

		forms.forEach( function ( f ) {
			f.addEventListener( 'submit', function () {
				normalizeFormPriceInputs( f );
				normalizeFormNonlinearRangeInputs( f );
} );
		} );
function normalizeFormPriceInputs( f ) {
			f.querySelectorAll( '[data-kufs-price-number]' ).forEach( function ( input ) {
				input.value = String( parsePrice( input.value ) );
			} );
		}

		function normalizeFormNonlinearRangeInputs( f ) {
			f.querySelectorAll( '[data-kufs-nonlinear-range-number]' ).forEach( function ( input ) {
				input.value = String( parseNonlinearNumber( input.value ) );
			} );
		}

		function getInactiveRangeParamNames( f ) {
			var names = [];

			f.querySelectorAll( '[data-kufs-price-range], [data-kufs-nonlinear-range]' ).forEach( function ( range ) {
				var isPrice = range.hasAttribute( 'data-kufs-price-range' );
				var prefix = isPrice ? 'data-kufs-price-range-input' : 'data-kufs-nonlinear-range-input';
				var minRange = range.querySelector( '[' + prefix + '="min"]' );
				var maxRange = range.querySelector( '[' + prefix + '="max"]' );

				if ( ! minRange || ! maxRange || Number( minRange.value ) > Number( minRange.min ) || Number( maxRange.value ) < Number( maxRange.max ) ) {
					return;
				}

				range.querySelectorAll( 'input[name]' ).forEach( function ( input ) {
					names.push( input.name );
				} );
			} );

			return names;
		}

		function submitFormInstantly( f ) {
			window.clearTimeout( instantSubmitTimer );

			instantSubmitTimer = window.setTimeout( function () {
				if ( ! f ) {
					return;
				}

				if ( f.requestSubmit ) {
					f.requestSubmit();
				} else {
					normalizeFormPriceInputs( f );
					normalizeFormNonlinearRangeInputs( f );
					f.submit();
				}
			}, 180 );
		}

		if ( applyMode === 'instant' ) {
			forms.forEach( function ( f ) {
				f.addEventListener( 'change', function ( event ) {
					var field = event.target.closest( 'input, select, textarea' );

					if ( ! field || field.disabled || field.type === 'hidden' || ! field.name || field.name.indexOf( 'kufs_' ) !== 0 ) {
						return;
					}
submitFormInstantly( f );
				} );
} );
		}

		
		if ( root.getAttribute( 'data-kufs-frontend-behavior' ) === 'ajax' ) {
			var contextFieldNames = [ 'kufs_filter_set_id', 'kufs_archive_taxonomy', 'kufs_archive_term_id' ];
			var productSelector = '[data-kufs-products-target], ul.wc-block-product-template, .wc-block-product-template, .wp-block-woocommerce-product-template, ul.products, .wp-block-post-template, .wp-block-woocommerce-product-collection-no-results, .wc-block-product-collection-no-results, .woocommerce-no-products-found, .wp-block-query, .wp-block-woocommerce-product-collection, .wc-block-product-collection';
			var currentProductsNode = document.querySelector( productSelector );
			var paginationSelector = '[data-kufs-pagination], .kufs-pagination, nav.woocommerce-pagination, .wc-block-pagination, .wp-block-query-pagination, .wp-block-woocommerce-product-collection-pagination';
			var paginationLinkSelector = '[data-kufs-pagination] a, .kufs-pagination a, nav.woocommerce-pagination a, .wc-block-pagination a, .wp-block-query-pagination a, .wp-block-woocommerce-product-collection-pagination a';
			var currentPaginationNode = document.querySelector( paginationSelector );
			var isInfinitePagination = root.getAttribute( 'data-kufs-pagination-mode' ) === 'infinite';
			var infiniteObserver = null;
			var infiniteLoading = false;
			var infiniteScrollTimer = null;
			var ajaxLoadingCount = 0;

			function getFilterTargetUrl( sourceForm, query ) {
				return sourceForm.getAttribute( 'action' ) + ( query ? '?' + query : '' );
			}

			function getAjaxLoader() {
				var loader = document.querySelector( '[data-kufs-ajax-loader]' );

				if ( loader ) {
					return loader;
				}

				loader = document.createElement( 'div' );
				loader.className = 'kufs-ajax-loader';
				loader.setAttribute( 'data-kufs-ajax-loader', '' );
				loader.setAttribute( 'role', 'status' );
				loader.setAttribute( 'aria-live', 'polite' );
				loader.innerHTML = '<div class="kufs-ajax-loader__panel"><span class="kufs-ajax-loader__spinner" aria-hidden="true"></span><span class="kufs-ajax-loader__text"></span></div>';
				loader.querySelector( '.kufs-ajax-loader__text' ).textContent = window.kufsFrontend && window.kufsFrontend.i18n ? window.kufsFrontend.i18n.updating : '';
				document.body.appendChild( loader );

				return loader;
			}

			function setAjaxLoading( isLoading ) {
				var loader = getAjaxLoader();

				ajaxLoadingCount = Math.max( 0, ajaxLoadingCount + ( isLoading ? 1 : -1 ) );
				loader.classList.toggle( 'is-active', ajaxLoadingCount > 0 );
				loader.setAttribute( 'aria-hidden', ajaxLoadingCount > 0 ? 'false' : 'true' );
				root.setAttribute( 'aria-busy', ajaxLoadingCount > 0 ? 'true' : 'false' );
				document.body.classList.toggle( 'kufs-ajax-loading', ajaxLoadingCount > 0 );
			}

			function getCurrentProductsNode() {
				if ( currentProductsNode && currentProductsNode.parentNode ) {
					return currentProductsNode;
				}

				currentProductsNode = document.querySelector( productSelector );

				return currentProductsNode;
			}

			function getPaginationPageFromUrl( url ) {
				var parsedUrl;
				var match;

				try {
					parsedUrl = new URL( url, window.location.href );

					if ( parsedUrl.searchParams.get( 'product-page' ) ) {
						return Math.max( 1, parseInt( parsedUrl.searchParams.get( 'product-page' ), 10 ) || 1 );
					}

					if ( parsedUrl.searchParams.get( 'paged' ) ) {
						return Math.max( 1, parseInt( parsedUrl.searchParams.get( 'paged' ), 10 ) || 1 );
					}

					match = parsedUrl.pathname.match( /\/page\/(\d+)\/?$/ );
					return match ? Math.max( 1, parseInt( match[ 1 ], 10 ) || 1 ) : 1;
				} catch ( error ) {
					return 1;
				}
			}

			/**
			 * Replace (or remove) a tracked DOM node with fresh HTML, returning the new node.
			 *
			 * The node being tracked can change tag entirely between applies (a product grid
			 * `<ul>` becomes a "no results" `<div>` notice, or back again), so callers must always
			 * use the returned reference for the next apply rather than re-querying a fixed selector.
			 *
			 * @param {Element|null} currentNode Node currently in the DOM, or null if none.
			 * @param {string} newHtml Replacement HTML, or empty string to just remove currentNode.
			 * @param {Element|null} insertAfter Node to insert after when currentNode is null and newHtml is non-empty.
			 * @return {Element|null} The node now in the DOM, or null.
			 */
			// Every pagination block on the page (themes may add their own above and below the grid).
			// All of them follow the AJAX result; each leaves an anchor while a result has only one page,
			// so pagination comes back in the same spots.
			var paginationNodes = [];
			var paginationAnchors = [];

			document.querySelectorAll( paginationSelector ).forEach( function ( node ) {
				if ( ! node.parentElement || ! node.parentElement.closest( paginationSelector ) ) {
					paginationNodes.push( node );
				}
			} );

			currentPaginationNode = document.querySelector( '[data-kufs-pagination]' ) || paginationNodes[ 0 ] || null;

			function isLiveNode( node ) {
				return !! ( node && node.parentNode && document.contains( node ) );
			}

			function isPaginationLink( link ) {
				var holder = link ? link.closest( paginationSelector ) : null;

				return !! holder && ( holder === currentPaginationNode || paginationNodes.indexOf( holder ) !== -1 );
			}

			function replacePaginationNode( newHtml ) {
				var liveNodes = paginationNodes.filter( isLiveNode );
				var targets;
				var created = [];
				var temp;

				if ( isLiveNode( currentPaginationNode ) && liveNodes.indexOf( currentPaginationNode ) === -1 ) {
					liveNodes.unshift( currentPaginationNode );
				}

				if ( ! newHtml ) {
					liveNodes.forEach( function ( node ) {
						var anchor = document.createComment( 'kufs-pagination' );

						node.parentNode.replaceChild( anchor, node );
						paginationAnchors.push( anchor );
					} );
					paginationNodes = [];
					return null;
				}

				targets = liveNodes.length ? liveNodes : paginationAnchors.filter( isLiveNode );

				if ( ! targets.length ) {
					paginationNodes = [];
					temp = replaceTrackedNode( null, newHtml, getCurrentProductsNode() );
					paginationNodes = temp ? [ temp ] : [];
					return temp;
				}

				temp = document.createElement( 'div' );
				temp.innerHTML = newHtml;

				if ( ! temp.firstElementChild ) {
					return null;
				}

				targets.forEach( function ( target ) {
					var node = temp.firstElementChild.cloneNode( true );

					target.parentNode.replaceChild( node, target );
					created.push( node );
				} );

				paginationAnchors = paginationAnchors.filter( isLiveNode );
				paginationNodes = created;

				return created.filter( function ( node ) {
					return node.hasAttribute( 'data-kufs-pagination' );
				} )[ 0 ] || created[ 0 ];
			}

			function replaceTrackedNode( currentNode, newHtml, insertAfter ) {
				var temp;
				var newNode;

				if ( ! newHtml ) {
					if ( currentNode ) {
						currentNode.remove();
					}
					return null;
				}

				temp = document.createElement( 'div' );
				temp.innerHTML = newHtml;
				newNode = temp.firstElementChild;

				if ( currentNode && currentNode.parentNode ) {
					currentNode.parentNode.replaceChild( newNode, currentNode );
				} else if ( insertAfter && insertAfter.parentNode ) {
					insertAfter.parentNode.insertBefore( newNode, insertAfter.nextSibling );
				} else {
					return currentNode;
				}

				return newNode;
			}

			function getProductAppendContainer( node ) {
				if ( ! node ) {
					return null;
				}

				if ( node.hasAttribute && node.hasAttribute( 'data-kufs-products-target' ) ) {
					return node;
				}

				if ( node.matches && node.matches( 'ul.products, ul.wc-block-product-template, .wp-block-post-template, .wc-block-product-template' ) ) {
					return node;
				}

				return node.querySelector ? node.querySelector( 'ul.products, ul.wc-block-product-template, .wp-block-post-template, .wc-block-product-template' ) : null;
			}

			function appendProductResults( currentNode, newHtml ) {
				var temp;
				var newNode;
				var currentList;
				var nextList;

				if ( ! newHtml ) {
					return currentNode;
				}

				temp = document.createElement( 'div' );
				temp.innerHTML = newHtml;
				newNode = temp.firstElementChild;
				currentList = getProductAppendContainer( currentNode );
				nextList = getProductAppendContainer( newNode );

				if ( ! currentList || ! nextList ) {
					return replaceTrackedNode( currentNode, newHtml, null );
				}

				while ( nextList.firstElementChild ) {
					currentList.appendChild( nextList.firstElementChild );
				}

				return currentNode;
			}

			function isNearPageBottom() {
				var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
				var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
				var documentHeight = Math.max(
					document.body ? document.body.scrollHeight : 0,
					document.documentElement ? document.documentElement.scrollHeight : 0
				);

				return scrollTop + viewportHeight >= documentHeight - 180;
			}

			function checkInfinitePaginationPosition() {
				if ( ! currentPaginationNode || ! currentPaginationNode.parentNode || infiniteLoading ) {
					return;
				}

				if ( isNearPageBottom() ) {
					submitNextInfinitePage();
				}
			}

			function scheduleInfinitePositionCheck() {
				if ( ! isInfinitePagination || infiniteScrollTimer ) {
					return;
				}

				infiniteScrollTimer = window.setTimeout( function () {
					infiniteScrollTimer = null;
					checkInfinitePaginationPosition();
				}, 120 );
			}

			function setInfiniteLoading( isLoading ) {
				infiniteLoading = !! isLoading;

				if ( currentPaginationNode && currentPaginationNode.classList ) {
					currentPaginationNode.classList.toggle( 'is-loading', infiniteLoading );
				}
			}

			function disconnectInfinitePagination() {
				if ( infiniteObserver ) {
					infiniteObserver.disconnect();
					infiniteObserver = null;
				}
			}

			function submitNextInfinitePage() {
				var nextPage;

				if ( ! isInfinitePagination || infiniteLoading || ! forms[ 0 ] || ! currentPaginationNode ) {
					return;
				}

				nextPage = parseInt( currentPaginationNode.getAttribute( 'data-kufs-next-page' ), 10 ) || 0;

				if ( nextPage < 2 ) {
					return;
				}

				submitAjax( forms[ 0 ], nextPage, { append: true } );
			}

			function watchInfinitePagination() {
				if ( ! isInfinitePagination ) {
					return;
				}

				disconnectInfinitePagination();
				currentPaginationNode = document.querySelector( '[data-kufs-infinite-pagination]' );

				if ( ! currentPaginationNode || ! window.IntersectionObserver ) {
					return;
				}

				infiniteObserver = new IntersectionObserver( function ( entries ) {
					entries.forEach( function ( entry ) {
						if ( entry.isIntersecting ) {
							submitNextInfinitePage();
						}
					} );
				}, {
					root: null,
					rootMargin: '0px 0px 120px 0px',
					threshold: 0
				} );

				infiniteObserver.observe( currentPaginationNode );
				checkInfinitePaginationPosition();
			}

			function updateActiveFilterCount() {
				var count = 0;

				forms.forEach( function ( f ) {
					f.querySelectorAll( 'input[type="checkbox"][name^="kufs_"], input[type="radio"][name^="kufs_"]' ).forEach( function ( field ) {
						if ( field.checked ) {
							count++;
						}
					} );
					f.querySelectorAll( 'select[name^="kufs_"]' ).forEach( function ( select ) {
						count += Array.prototype.filter.call( select.selectedOptions || [], function ( option ) {
							return option.value !== '';
						} ).length;
					} );
} );

				root.querySelectorAll( '.kufs-filter-toggle, [data-kufs-filter-count]' ).forEach( function ( button ) {
					var badge = button.querySelector( 'strong' );

					if ( count > 0 ) {
						if ( ! badge ) {
							badge = document.createElement( 'strong' );
							button.appendChild( badge );
						}
						badge.textContent = String( count );
					} else if ( badge ) {
						badge.remove();
					}
				} );
			}

			// Move a price or non-linear range back to its full bounds, which the server treats as inactive.
			function resetRangeFilter( range ) {
				var isPrice = range.hasAttribute( 'data-kufs-price-range' );
				var prefix = isPrice ? 'data-kufs-price-range-input' : 'data-kufs-nonlinear-range-input';
				var minRange = range.querySelector( '[' + prefix + '="min"]' );
				var maxRange = range.querySelector( '[' + prefix + '="max"]' );

				if ( ! minRange || ! maxRange ) {
					return;
				}

				minRange.value = minRange.min;
				maxRange.value = maxRange.max;

				if ( isPrice ) {
					updatePriceRange( range, minRange );
				} else {
					updateNonlinearRange( range, minRange );
				}
			}

			function clearForm( f ) {
				f.querySelectorAll( 'input[type="hidden"][name^="kufs_"]' ).forEach( function ( hidden ) {
					var base = hidden.name.replace( '[]', '' );

					if ( contextFieldNames.indexOf( base ) === -1 ) {
						hidden.remove();
					}
				} );
				f.querySelectorAll( 'input[type="checkbox"], input[type="radio"]' ).forEach( function ( input ) {
					input.checked = false;
				} );
f.querySelectorAll( 'select' ).forEach( function ( select ) {
					Array.prototype.forEach.call( select.options, function ( option ) {
						option.selected = false;
					} );
				} );
				f.querySelectorAll( '[data-kufs-price-range]' ).forEach( function ( range ) {
					var minRange = range.querySelector( '[data-kufs-price-range-input="min"]' );
					var maxRange = range.querySelector( '[data-kufs-price-range-input="max"]' );

					if ( minRange && maxRange ) {
						minRange.value = minRange.min;
						maxRange.value = maxRange.max;
						updatePriceRange( range, minRange );
					}
				} );
				f.querySelectorAll( '[data-kufs-nonlinear-range]' ).forEach( function ( range ) {
					var minRange = range.querySelector( '[data-kufs-nonlinear-range-input="min"]' );
					var maxRange = range.querySelector( '[data-kufs-nonlinear-range-input="max"]' );

					if ( minRange && maxRange ) {
						minRange.value = minRange.min;
						maxRange.value = maxRange.max;
						updateNonlinearRange( range, minRange );
					}
				} );
				f.querySelectorAll( '[data-kufs-stepper-range]' ).forEach( function ( range ) {
					var minRange = range.querySelector( '[data-kufs-stepper-range-input="min"]' );
					var maxRange = range.querySelector( '[data-kufs-stepper-range-input="max"]' );

					if ( minRange && maxRange ) {
						minRange.value = minRange.min;
						maxRange.value = maxRange.max;
						updateStepperRange( range, minRange );
					}
				} );
			}

			function syncSharedNativeControls( sourceForm, otherForm ) {
				var sourceState = {};

				Array.prototype.forEach.call( sourceForm.elements, function ( el ) {
					var base;

					if ( ! el.name || 0 !== el.name.indexOf( 'kufs_' ) || el.type === 'hidden' ) {
						return;
					}

					base = el.name.replace( '[]', '' );

					if ( el.type === 'checkbox' || el.type === 'radio' ) {
						sourceState[ base ] = sourceState[ base ] || { type: el.type, checkedValues: [] };
						if ( el.checked ) {
							sourceState[ base ].checkedValues.push( el.value );
						}
					} else if ( el.tagName === 'SELECT' ) {
						sourceState[ base ] = {
							type: 'select',
							values: Array.prototype.map.call( el.selectedOptions || [], function ( option ) {
								return option.value;
							} )
						};
					} else {
						sourceState[ base ] = { type: 'text', value: el.value };
					}
				} );

				Array.prototype.forEach.call( otherForm.elements, function ( el ) {
					var base;
					var state;

					if ( ! el.name || 0 !== el.name.indexOf( 'kufs_' ) || el.type === 'hidden' ) {
						return;
					}

					base = el.name.replace( '[]', '' );
					state = sourceState[ base ];

					if ( ! state ) {
						return;
					}

					if ( el.type === 'checkbox' || el.type === 'radio' ) {
						el.checked = state.checkedValues.indexOf( el.value ) !== -1;
					} else if ( el.tagName === 'SELECT' ) {
						Array.prototype.forEach.call( el.options, function ( option ) {
							option.selected = state.values.indexOf( option.value ) !== -1;
						} );
					} else {
						el.value = state.value;
					}
				} );

				otherForm.querySelectorAll( '[data-kufs-price-range]' ).forEach( function ( range ) {
					var minRange = range.querySelector( '[data-kufs-price-range-input="min"]' );
					var maxRange = range.querySelector( '[data-kufs-price-range-input="max"]' );
					var minNumber = range.querySelector( '[data-kufs-price-number="min"]' );
					var maxNumber = range.querySelector( '[data-kufs-price-number="max"]' );

					if ( ! minRange || ! maxRange || ! minNumber || ! maxNumber ) {
						return;
					}

					minRange.value = String( parsePrice( minNumber.value ) );
					maxRange.value = String( parsePrice( maxNumber.value ) );
					updatePriceRange( range, null );
				} );

				otherForm.querySelectorAll( '[data-kufs-nonlinear-range]' ).forEach( function ( range ) {
					var minRange = range.querySelector( '[data-kufs-nonlinear-range-input="min"]' );
					var maxRange = range.querySelector( '[data-kufs-nonlinear-range-input="max"]' );
					var minNumber = range.querySelector( '[data-kufs-nonlinear-range-number="min"]' );
					var maxNumber = range.querySelector( '[data-kufs-nonlinear-range-number="max"]' );
					var floor = Number( range.getAttribute( 'data-kufs-nonlinear-range-floor' ) || 0 );
					var ceiling = Number( range.getAttribute( 'data-kufs-nonlinear-range-ceiling' ) || 10000 );
					var exponent = Number( range.getAttribute( 'data-kufs-nonlinear-range-curve' ) || 2 );

					if ( ! minRange || ! maxRange || ! minNumber || ! maxNumber ) {
						return;
					}

					minRange.value = String( nonlinearValueToPercent( parseNonlinearNumber( minNumber.value ), floor, ceiling, exponent ) );
					maxRange.value = String( nonlinearValueToPercent( parseNonlinearNumber( maxNumber.value ), floor, ceiling, exponent ) );
					updateNonlinearRange( range, null );
				} );

				otherForm.querySelectorAll( '[data-kufs-stepper-range]' ).forEach( function ( range ) {
					updateStepperRange( range, null );
				} );
			}

			function syncOtherForm( sourceForm ) {
				var otherForm = sourceForm === topForm ? drawerForm : topForm;
				var ownNames = {};

				if ( ! otherForm ) {
					return;
				}

				Array.prototype.forEach.call( otherForm.elements, function ( el ) {
					if ( el.name && el.type !== 'hidden' ) {
						ownNames[ el.name.replace( '[]', '' ) ] = true;
					}
				} );

				otherForm.querySelectorAll( 'input[type="hidden"][name^="kufs_"]' ).forEach( function ( hidden ) {
					var base = hidden.name.replace( '[]', '' );

					if ( ownNames[ base ] || contextFieldNames.indexOf( base ) !== -1 ) {
						return;
					}

					hidden.remove();
				} );

				new FormData( sourceForm ).forEach( function ( value, name ) {
					var base = name.replace( '[]', '' );

					if ( 0 !== base.indexOf( 'kufs_' ) || ownNames[ base ] || contextFieldNames.indexOf( base ) !== -1 || '' === value ) {
						return;
					}

					var input = document.createElement( 'input' );
					input.type = 'hidden';
					input.name = name;
					input.value = value;
					otherForm.appendChild( input );
				} );

				syncSharedNativeControls( sourceForm, otherForm );
			}

			function submitAjax( sourceForm, pageNumber, options ) {
				var ajaxUrl = window.kufsFrontend ? window.kufsFrontend.ajaxUrl : null;
				var nonce = window.kufsFrontend ? window.kufsFrontend.nonce : '';
				var formData;
				var urlParams = new URLSearchParams();
				var appendResults = !! ( options && options.append );

				if ( ! ajaxUrl || ! window.fetch ) {
					return;
				}

				// Formatted values like "10,000" would reach absint() as 10.
				normalizeFormPriceInputs( sourceForm );
				normalizeFormNonlinearRangeInputs( sourceForm );

				formData = new FormData( sourceForm );
				formData.set( 'action', 'kufs_frontend_apply_filters' );
				formData.set( '_ajax_nonce', nonce );
				formData.delete( 'paged' );

				// A range left at its full bounds is no filter, so keep it out of the request and the URL.
				getInactiveRangeParamNames( sourceForm ).forEach( function ( name ) {
					formData.delete( name );
				} );

				if ( pageNumber && pageNumber > 1 ) {
					formData.set( 'product-page', String( pageNumber ) );
				} else {
					formData.delete( 'product-page' );
				}

				formData.forEach( function ( value, key ) {
					if ( 0 === key.indexOf( 'kufs_' ) && contextFieldNames.indexOf( key.replace( '[]', '' ) ) === -1 && '' !== value ) {
						urlParams.append( key, value );
					} else if ( key === 'orderby' && '' !== value ) {
						urlParams.set( 'orderby', value );
					} else if ( key === 'product-page' && '' !== value && String( value ) !== '1' ) {
						urlParams.set( 'product-page', value );
					}
				} );

				if ( appendResults ) {
					disconnectInfinitePagination();
					setInfiniteLoading( true );
				} else {
					setAjaxLoading( true );
				}

				window.fetch( ajaxUrl, {
					method: 'POST',
					credentials: 'same-origin',
					body: formData
				} ).then( function ( response ) {
					return response.json();
				} ).then( function ( payload ) {
					var data = payload && payload.data ? payload.data : {};
					var query = urlParams.toString();
					var targetUrl = getFilterTargetUrl( sourceForm, query );
					var productsNode = getCurrentProductsNode();
					var paginationWasInsideProducts = productsNode && currentPaginationNode && productsNode.contains( currentPaginationNode );

					if ( ! payload || ! payload.success ) {
						if ( window.console && window.console.warn ) {
							window.console.warn( 'KUFS AJAX filter request failed.', data );
						}
						return;
					}

					if ( ! appendResults ) {
						window.history.pushState( null, '', targetUrl );
						saveOrClearStoredFilters( query );
					}

					currentProductsNode = appendResults ? appendProductResults( productsNode, data.productsHtml || '' ) : replaceTrackedNode( productsNode, data.productsHtml || '', null );
					currentPaginationNode = paginationWasInsideProducts ? null : replacePaginationNode( data.paginationHtml || '' );

					root.querySelectorAll( '.kufs-product-count' ).forEach( function ( label ) {
						label.textContent = data.productCountLabel || '';
					} );

					if ( ! appendResults ) {
						updateActiveFilterChips( data.activeFiltersHtml || '' );
					}

					if ( ! currentProductsNode ) {
						if ( window.console && window.console.warn ) {
							window.console.warn( 'KUFS AJAX could not find a product listing node to replace.' );
						}
						return;
					}

					syncOtherForm( sourceForm );
					updateActiveFilterCount();
					watchInfinitePagination();
				} ).catch( function ( error ) {
					if ( window.console && window.console.warn ) {
						window.console.warn( 'KUFS AJAX filter request could not complete.', error );
					}
				} ).then( function () {
					if ( appendResults ) {
						setInfiniteLoading( false );
						watchInfinitePagination();
					} else {
						setAjaxLoading( false );
					}
				} );
			}

			submitAjaxHandler = submitAjax;

			// WooCommerce's sort form was rendered before AJAX filtering, so give it the filters now in the URL.
			document.addEventListener( 'change', function ( event ) {
				var select = event.target;
				var sortForm = select.closest ? select.closest( 'form.woocommerce-ordering' ) : null;

				if ( ! sortForm || 'orderby' !== select.name ) {
					return;
				}

				sortForm.querySelectorAll( 'input[type="hidden"]' ).forEach( function ( hidden ) {
					if ( 0 === hidden.name.indexOf( 'kufs_' ) || 'product-page' === hidden.name ) {
						hidden.remove();
					}
				} );

				new URLSearchParams( window.location.search ).forEach( function ( value, name ) {
					var input;

					if ( 0 !== name.indexOf( 'kufs_' ) ) {
						return;
					}

					input = document.createElement( 'input' );
					input.type = 'hidden';
					input.name = name;
					input.value = value;
					sortForm.appendChild( input );
				} );
			}, true );

			forms.forEach( function ( f ) {
				f.addEventListener( 'submit', function ( event ) {
					event.preventDefault();
					submitAjax( f );
				} );
			} );

			document.addEventListener( 'click', function ( event ) {
				var link = event.target.closest( paginationLinkSelector );

				if ( ! link || ! isPaginationLink( link ) || ! forms[ 0 ] ) {
					return;
				}

				event.preventDefault();
				submitAjax( forms[ 0 ], getPaginationPageFromUrl( link.href ) );
			} );

			root.querySelectorAll( '.kufs-filter-reset' ).forEach( function ( link ) {
				link.addEventListener( 'click', function ( event ) {
					event.preventDefault();
					forms.forEach( clearForm );
					submitAjax( forms[ 0 ] );
				} );
			} );

			function updateActiveFilterChips( html ) {
				root.querySelectorAll( '[data-kufs-active-filters]' ).forEach( function ( container ) {
					container.innerHTML = html;
					container.hidden = '' === html.trim();
				} );
			}

			// Delegated so chips re-rendered after an AJAX update keep working.
			root.addEventListener( 'click', function ( event ) {
				var chip = event.target.closest( '[data-kufs-chip-remove]' );

				if ( ! chip || ! root.contains( chip ) ) {
					return;
				}

				event.preventDefault();

				var paramKeys = ( chip.getAttribute( 'data-kufs-chip-params' ) || '' ).split( ',' ).filter( Boolean );
				var chipValue = chip.getAttribute( 'data-kufs-chip-value' ) || '';

				paramKeys.forEach( function ( paramKey ) {
					forms.forEach( function ( f ) {
						f.querySelectorAll(
							'input[type="checkbox"][name="' + paramKey + '"], input[type="checkbox"][name="' + paramKey + '[]"], input[type="radio"][name="' + paramKey + '"]'
						).forEach( function ( input ) {
							if ( '' === chipValue || input.value === chipValue ) {
								input.checked = false;
							}
						} );

						// The other form carries this filter as hidden copies (top bar + side panel); drop them too,
						// otherwise the submitted form sends the removed value straight back.
						f.querySelectorAll( 'input[type="hidden"][name="' + paramKey + '"], input[type="hidden"][name="' + paramKey + '[]"]' ).forEach( function ( input ) {
							if ( '' === chipValue || input.value === chipValue ) {
								input.remove();
							}
						} );

						f.querySelectorAll( 'select[name="' + paramKey + '"] option, select[name="' + paramKey + '[]"] option' ).forEach( function ( option ) {
							if ( '' === chipValue || option.value === chipValue ) {
								option.selected = false;
							}
						} );

						f.querySelectorAll( 'input[type="text"][name="' + paramKey + '"], input[type="search"][name="' + paramKey + '"]' ).forEach( function ( input ) {
							var range = input.closest( '[data-kufs-price-range], [data-kufs-nonlinear-range]' );

							// Range text inputs must go back to their bounds; an empty value is posted as 0.
							if ( range ) {
								resetRangeFilter( range );
							} else {
								input.value = '';
							}
						} );
					} );
				} );

				chip.remove();
				submitAjax( forms[ 0 ] );
			} );

			watchInfinitePagination();

			if ( isInfinitePagination ) {
				window.addEventListener( 'scroll', scheduleInfinitePositionCheck, { passive: true } );
				window.addEventListener( 'resize', scheduleInfinitePositionCheck );
			}
		}
		
document.addEventListener( 'keydown', function ( event ) {
			if ( event.key === 'Escape' && shell && shell.classList.contains( 'is-open' ) ) {
				setOpen( false );
			}
		} );
	} );
}() );
