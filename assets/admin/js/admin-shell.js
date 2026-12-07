/**
 * Plugin admin app shell.
 *
 * - In-place navigation: plugin links (header tabs, sidebar, Back, Edit, Overview links) load the
 *   next page with fetch and swap only the plugin area, without a full page reload.
 * - Unsaved-changes guard for the filter set and search form editors.
 * - Plan refresh on the Overview page.
 *
 * Saving never changes: every form still saves through admin.js or posts as before.
 *
 * Loads before admin.js. While admin.js (and the contact form script) run, the listeners they add to
 * document and window are recorded, so they can be removed before the scripts run again for the
 * next page. That keeps every handler bound exactly once.
 */
( function () {
	'use strict';

	var shell = window.kufsAdminShell || {};
	var i18n = shell.i18n || {};
	// Scripts that run again after each in-place page swap.
	var PAGE_SCRIPTS = [ 'kufs-admin' ];
var EDITORS = '[data-kufs-filter-set-builder], [data-kufs-search-form-editor]';
	var IGNORED = '[data-kufs-preview-input], [data-kufs-preview-stage] *';
	var PREFETCH_TTL = 10000;

	/* =====================================================================
	   URL helpers
	   ===================================================================== */
	function toUrl( href ) {
		try {
			return new window.URL( href, window.location.href );
		} catch ( error ) {
			return null;
		}
	}

	function pageOf( href ) {
		var url = toUrl( href );

		return url ? url.searchParams.get( 'page' ) || '' : '';
	}

	function withoutHash( href ) {
		var url = toUrl( href );

		if ( ! url ) {
			return href;
		}

		url.hash = '';
		return url.href;
	}

	var renderedPage = pageOf( window.location.href );
	var renderedUrl = withoutHash( window.location.href );

	/* =====================================================================
	   Listener recorder for page scripts
	   ===================================================================== */
	var recorded = [];

	function isPageScript( element ) {
		if ( ! element || ! element.id ) {
			return !! ( element && element.hasAttribute && element.hasAttribute( 'data-kufs-page-script' ) );
		}

		return element.hasAttribute( 'data-kufs-page-script' ) || PAGE_SCRIPTS.some( function ( handle ) {
			return 0 === element.id.indexOf( handle + '-js' );
		} );
	}

	[ document, window ].forEach( function ( target ) {
		var nativeAdd = target.addEventListener;

		target.addEventListener = function ( type, listener, options ) {
			var wrapped = listener;
			var ownerPage;

			if ( listener && isPageScript( document.currentScript ) ) {
				// Smart Search keeps its own history; only let it answer for its own page.
				if ( target === window && 'popstate' === type ) {
					ownerPage = renderedPage;
					wrapped = function ( event ) {
						if ( renderedPage === ownerPage && pageOf( window.location.href ) === ownerPage ) {
							return listener.call( this, event );
						}
					};
				}

				recorded.push( { target: target, type: type, listener: wrapped, options: options } );
			}

			return nativeAdd.call( this, type, wrapped, options );
		};
	} );

	function teardownPageScripts() {
		recorded.forEach( function ( entry ) {
			entry.target.removeEventListener( entry.type, entry.listener, entry.options );
		} );
		recorded = [];
	}

	/* =====================================================================
	   Unsaved-changes guard
	   ===================================================================== */
	var dirtyForm = null;
	var saving = false;
	var leaveTo = null;
	var dialog = null;
	var returnFocus = null;

	function isDirty() {
		if ( dirtyForm && ! document.contains( dirtyForm ) ) {
			dirtyForm = null;
		}

		return !! dirtyForm;
	}

	function markDirty( form ) {
		var actions = form.querySelector( '.kufs-filter-sets-form-actions' );

		dirtyForm = form;
		form.classList.add( 'kufs-is-dirty' );

		if ( actions && ! actions.querySelector( '.kufs-unsaved-flag' ) ) {
			var flag = document.createElement( 'span' );

			flag.className = 'kufs-unsaved-flag';
			flag.setAttribute( 'role', 'status' );
			flag.textContent = i18n.unsaved || 'Unsaved changes';
			actions.insertBefore( flag, actions.firstChild );
		}
	}

	function markClean() {
		if ( dirtyForm ) {
			var flag = dirtyForm.querySelector( '.kufs-unsaved-flag' );

			dirtyForm.classList.remove( 'kufs-is-dirty' );

			if ( flag ) {
				flag.parentNode.removeChild( flag );
			}
		}

		dirtyForm = null;
	}

	function onEdit( event ) {
		var field = event.target;
		var form;

		// Only real edits by the merchant: scripts that fill fields on load do not count.
		if ( ! event.isTrusted || ! field || ! field.name || ! field.closest || field.matches( IGNORED ) ) {
			return;
		}

		form = field.closest( EDITORS );

		if ( form ) {
			markDirty( form );
		}
	}

	// admin.js adds "is-saving" while an editor saves and shows an error notice if it fails.
	function watchSave( form ) {
		var observer = new window.MutationObserver( function () {
			var notice;

			if ( form.classList.contains( 'is-saving' ) ) {
				return;
			}

			observer.disconnect();
			saving = false;
			notice = form.querySelector( '[data-kufs-ajax-notice]' );

			if ( notice && notice.classList.contains( 'is-error' ) ) {
				leaveTo = null;
				return;
			}

			markClean();

			if ( leaveTo ) {
				var target = leaveTo;

				leaveTo = null;
				goTo( target );
			}
		} );

		observer.observe( form, { attributes: true, attributeFilter: [ 'class' ] } );
	}

	function onSubmit( event ) {
		var form = event.target;

		if ( ! form.matches || ! form.matches( EDITORS ) ) {
			return;
		}

		saving = true;

		if ( window.MutationObserver ) {
			watchSave( form );
		}
	}

	function buildDialog() {
		var wrap = document.createElement( 'div' );

		wrap.className = 'kufs-leave-dialog';
		wrap.hidden = true;
		wrap.innerHTML =
			'<div class="kufs-leave-dialog__backdrop" data-kufs-leave="stay"></div>' +
			'<div class="kufs-leave-dialog__box" role="dialog" aria-modal="true" aria-labelledby="kufs-leave-title" aria-describedby="kufs-leave-text">' +
				'<h2 id="kufs-leave-title"></h2>' +
				'<p id="kufs-leave-text"></p>' +
				'<div class="kufs-leave-dialog__actions">' +
					'<button type="button" class="kufs-btn-secondary" data-kufs-leave="stay"></button>' +
					'<button type="button" class="kufs-btn-secondary kufs-leave-dialog__discard" data-kufs-leave="leave"></button>' +
					'<button type="button" class="kufs-btn-primary" data-kufs-leave="save"></button>' +
				'</div>' +
			'</div>';

		wrap.querySelector( 'h2' ).textContent = i18n.leaveTitle || 'Leave without saving?';
		wrap.querySelector( 'p' ).textContent = i18n.leaveText || 'You have changes that are not saved. If you leave now, they will be lost.';
		wrap.querySelector( '[data-kufs-leave="stay"].kufs-btn-secondary' ).textContent = i18n.stay || 'Stay on page';
		wrap.querySelector( '[data-kufs-leave="leave"]' ).textContent = i18n.leave || 'Leave without saving';
		wrap.querySelector( '[data-kufs-leave="save"]' ).textContent = i18n.saveAndLeave || 'Save and leave';
		document.body.appendChild( wrap );

		wrap.addEventListener( 'click', function ( event ) {
			var choice = event.target.closest( '[data-kufs-leave]' );

			if ( choice ) {
				choose( choice.getAttribute( 'data-kufs-leave' ) );
			}
		} );

		wrap.addEventListener( 'keydown', function ( event ) {
			var buttons;

			if ( 'Escape' === event.key ) {
				choose( 'stay' );
				return;
			}

			if ( 'Tab' === event.key ) {
				buttons = wrap.querySelectorAll( 'button' );

				if ( event.shiftKey && document.activeElement === buttons[ 0 ] ) {
					event.preventDefault();
					buttons[ buttons.length - 1 ].focus();
				} else if ( ! event.shiftKey && document.activeElement === buttons[ buttons.length - 1 ] ) {
					event.preventDefault();
					buttons[ 0 ].focus();
				}
			}
		} );

		return wrap;
	}

	function openDialog( link ) {
		dialog = dialog || buildDialog();
		returnFocus = link;
		dialog.pendingLink = link;
		dialog.hidden = false;
		document.body.classList.add( 'kufs-leave-dialog-open' );
		dialog.querySelector( '[data-kufs-leave="stay"].kufs-btn-secondary' ).focus();
	}

	function closeDialog() {
		if ( dialog ) {
			dialog.hidden = true;
		}

		document.body.classList.remove( 'kufs-leave-dialog-open' );
	}

	// Follow a link the way a normal click would, now that leaving is allowed.
	function goTo( linkOrHref ) {
		var link = 'string' === typeof linkOrHref ? null : linkOrHref;
		var href = link ? link.href : linkOrHref;

		if ( link && link.hasAttribute( 'data-kufs-smart-search-nav' ) && 'kufs-smart-search' === renderedPage && document.contains( link ) ) {
			link.click();
		} else if ( canNavigateInPlace( href ) ) {
			navigate( href, { link: link } );
		} else {
			window.location.href = href;
		}
	}

	function choose( choice ) {
		var link = dialog ? dialog.pendingLink : null;
		var form = dirtyForm;
		var submit;

		closeDialog();

		if ( 'stay' === choice || ! link ) {
			if ( returnFocus && document.contains( returnFocus ) ) {
				returnFocus.focus();
			}
			return;
		}

		if ( 'leave' === choice ) {
			markClean();
			goTo( link );
			return;
		}

		// Save and leave: save with the editor's own Save button, then go once it saved.
		if ( form && document.contains( form ) ) {
			leaveTo = link.href;
			submit = form.querySelector( '.kufs-filter-sets-form-actions button[type="submit"]' );

			if ( form.requestSubmit ) {
				form.requestSubmit( submit || undefined );
			} else if ( submit ) {
				submit.click();
			}
		}
	}

	function isPlainClick( event ) {
		return ! event.defaultPrevented && 0 === event.button && ! event.ctrlKey && ! event.metaKey && ! event.shiftKey && ! event.altKey;
	}

	function onGuardClick( event ) {
		var link = event.target.closest ? event.target.closest( 'a[href]' ) : null;
		var href;

		if ( ! link || ! isDirty() || saving || ! isPlainClick( event ) ) {
			return;
		}

		href = link.getAttribute( 'href' ) || '';

		if ( '_blank' === link.getAttribute( 'target' ) || 0 === href.indexOf( '#' ) || 0 === href.indexOf( 'javascript:' ) ) {
			return;
		}

		event.preventDefault();
		event.stopImmediatePropagation();
		openDialog( link );
	}

	/* =====================================================================
	   In-place navigation
	   ===================================================================== */
	var prefetched = {};
	var prefetchTimer = 0;
	var navSeq = 0;

	function canNavigateInPlace( href ) {
		var url = toUrl( href );

		if ( ! url || url.origin !== window.location.origin || ! /\/wp-admin\/admin\.php$/.test( url.pathname ) ) {
			return false;
		}

		if ( 0 !== ( url.searchParams.get( 'page' ) || '' ).indexOf( 'kufs-' ) ) {
			return false;
		}

		// Links that act (nonces, actions) keep their normal behavior.
		if ( url.searchParams.has( '_wpnonce' ) || url.searchParams.has( 'action' ) ) {
			return false;
		}

		return !! ( window.fetch && window.DOMParser && window.history && window.history.pushState );
	}

	function eligibleLink( link ) {
		var target;

		if ( ! link || link.hasAttribute( 'download' ) || link.hasAttribute( 'data-kufs-no-nav' ) ) {
			return false;
		}

		target = link.getAttribute( 'target' );

		if ( target && '_self' !== target ) {
			return false;
		}

		if ( ! link.closest( '.kufs-app, #adminmenu' ) ) {
			return false;
		}

		// Smart Search loads its own views in place already.
		if ( link.hasAttribute( 'data-kufs-smart-search-nav' ) && 'kufs-smart-search' === renderedPage ) {
			return false;
		}

		// Same page, only a #hash: let the browser scroll.
		if ( withoutHash( link.href ) === renderedUrl && toUrl( link.href ).hash ) {
			return false;
		}

		return canNavigateInPlace( link.href );
	}

	function fetchPage( href ) {
		var key = withoutHash( href );
		var cached = prefetched[ key ];

		if ( cached && Date.now() - cached.time < PREFETCH_TTL ) {
			delete prefetched[ key ];
			return cached.promise;
		}

		return window.fetch( key, {
			credentials: 'same-origin',
			headers: { 'X-KUFS-Navigation': '1' }
		} ).then( function ( response ) {
			var type = response.headers.get( 'content-type' ) || '';

			if ( ! response.ok || -1 === type.indexOf( 'text/html' ) ) {
				throw new Error( 'Not a page' );
			}

			return response.text().then( function ( html ) {
				return { url: response.url, html: html };
			} );
		} );
	}

	function prefetch( href ) {
		var key = withoutHash( href );

		if ( key === renderedUrl || ( prefetched[ key ] && Date.now() - prefetched[ key ].time < PREFETCH_TTL ) ) {
			return;
		}

		prefetched[ key ] = { time: Date.now(), promise: fetchPage( key ) };
		prefetched[ key ].promise.catch( function () {
			delete prefetched[ key ];
		} );
	}

	function loadScript( source ) {
		return new Promise( function ( resolve ) {
			var script = document.createElement( 'script' );

			Array.prototype.forEach.call( source.attributes, function ( attribute ) {
				script.setAttribute( attribute.name, attribute.value );
			} );

			if ( source.src ) {
				script.onload = resolve;
				script.onerror = resolve;
				script.async = false;
				document.body.appendChild( script );
			} else {
				script.textContent = source.textContent;
				document.body.appendChild( script );
				resolve();
			}
		} );
	}

	function isPageScriptId( id ) {
		return PAGE_SCRIPTS.some( function ( handle ) {
			return 0 === id.indexOf( handle + '-js' );
		} );
	}

	// Styles and scripts the next page needs that this page never loaded (for example the
	// WordPress components on the filter set editor).
	function loadMissingAssets( doc ) {
		var chain = Promise.resolve();

		doc.querySelectorAll( 'link[rel="stylesheet"][id], style[id]' ).forEach( function ( node ) {
			if ( ! document.getElementById( node.id ) ) {
				document.head.appendChild( document.importNode( node, true ) );
			}
		} );

		doc.querySelectorAll( 'script[id]' ).forEach( function ( node ) {
			if ( document.getElementById( node.id ) || isPageScriptId( node.id ) || node.closest( '.kufs-app' ) || 'speculationrules' === node.type ) {
				return;
			}

			chain = chain.then( function () {
				return loadScript( node );
			} );
		} );

		return chain;
	}

	// Run the page scripts again for the new page, with their localized data.
	function runPageScripts( doc ) {
		var chain = Promise.resolve();

		document.querySelectorAll( 'script[data-kufs-page-script]' ).forEach( function ( node ) {
			node.parentNode.removeChild( node );
		} );

		PAGE_SCRIPTS.forEach( function ( handle ) {
			var main = doc.getElementById( handle + '-js' );

			if ( ! main ) {
				return;
			}

			[ handle + '-js-extra', handle + '-js-before', handle + '-js', handle + '-js-after' ].forEach( function ( id ) {
				var node = doc.getElementById( id );

				if ( ! node ) {
					return;
				}

				chain = chain.then( function () {
					var copy = node.cloneNode( true );

					copy.removeAttribute( 'id' );
					copy.setAttribute( 'data-kufs-page-script', handle );
					return loadScript( copy );
				} );
			} );
		} );

		return chain;
	}

	function syncBodyClass( newBody ) {
		var pattern = /(^|_)page_kufs-|^kufs-admin-page-active$/;

		Array.prototype.slice.call( document.body.classList ).forEach( function ( name ) {
			if ( pattern.test( name ) ) {
				document.body.classList.remove( name );
			}
		} );

		Array.prototype.forEach.call( newBody.classList, function ( name ) {
			if ( pattern.test( name ) ) {
				document.body.classList.add( name );
			}
		} );
	}

	// Highlight the matching item in the WordPress sidebar.
	function syncAdminMenu( href ) {
		var page = pageOf( href );
		var match = null;

		document.querySelectorAll( '#adminmenu .wp-submenu a[href*="page=kufs-"]' ).forEach( function ( link ) {
			var item = link.closest( 'li' );

			link.classList.remove( 'current' );
			link.removeAttribute( 'aria-current' );

			if ( item ) {
				item.classList.remove( 'current' );
			}

			if ( pageOf( link.href ) === page ) {
				match = link;
			}
		} );

		if ( match ) {
			match.classList.add( 'current' );
			match.setAttribute( 'aria-current', 'page' );

			if ( match.closest( 'li' ) ) {
				match.closest( 'li' ).classList.add( 'current' );
			}
		}
	}

	function markTab( href ) {
		var page = pageOf( href );

		document.querySelectorAll( '.kufs-app-tabs__tab' ).forEach( function ( tab ) {
			var isTarget = pageOf( tab.href ) === page;

			tab.classList.toggle( 'is-active', isTarget );
		} );
	}

	function setLoading( isLoading ) {
		document.body.classList.toggle( 'kufs-is-navigating', isLoading );

		var app = document.querySelector( '.kufs-app' );

		if ( app ) {
			app.setAttribute( 'aria-busy', isLoading ? 'true' : 'false' );
		}
	}

	function swapApp( doc, finalUrl, push ) {
		var newApp = doc.querySelector( '.kufs-app' );
		var current = document.querySelector( '.kufs-app' );
		var imported = document.importNode( newApp, true );
		var marker = imported.querySelector( '.wp-header-end' );
		var notices = document.createDocumentFragment();

		// Notices WordPress printed above the plugin area go below the tabs, as on a full load.
		doc.querySelectorAll( '#wpbody-content > .notice, #wpbody-content > div.updated, #wpbody-content > div.error' ).forEach( function ( node ) {
			notices.appendChild( document.importNode( node, true ) );
		} );

		if ( marker && marker.parentNode ) {
			marker.parentNode.insertBefore( notices, marker.nextSibling );
		}

		current.parentNode.replaceChild( imported, current );
		document.title = doc.title;
		syncBodyClass( doc.body );
		syncAdminMenu( finalUrl );

		if ( push ) {
			window.history.pushState( { kufsNav: true }, '', finalUrl );
		}

		renderedPage = pageOf( finalUrl );
		renderedUrl = withoutHash( finalUrl );
	}

	function afterSwap( finalUrl ) {
		var url = toUrl( finalUrl );
		var target = url && url.hash ? document.getElementById( url.hash.slice( 1 ) ) : null;
		var heading = document.querySelector( '.kufs-app .kufs-page-heading h1' );

		if ( window.jQuery ) {
			window.jQuery( document.body ).trigger( 'wc-enhanced-select-init' );
			window.jQuery( document ).trigger( 'wp-updates-notice-added' );
		}

		if ( target ) {
			target.scrollIntoView();
		} else {
			window.scrollTo( 0, 0 );
		}

		if ( heading ) {
			heading.setAttribute( 'tabindex', '-1' );
			heading.focus( { preventScroll: true } );
		}

		document.dispatchEvent( new window.CustomEvent( 'kufs:navigated', { detail: { url: finalUrl } } ) );
	}

	function navigate( href, options ) {
		var seq = ++navSeq;
		var push = ! options || false !== options.push;

		markTab( href );
		setLoading( true );

		fetchPage( href ).then( function ( result ) {
			var doc;

			if ( seq !== navSeq ) {
				return;
			}

			// Sent to the login screen or another admin page: load it normally.
			if ( 0 !== pageOf( result.url ).indexOf( 'kufs-' ) ) {
				throw new Error( 'Left the plugin' );
			}

			doc = new window.DOMParser().parseFromString( result.html, 'text/html' );

			if ( ! doc.querySelector( '.kufs-app' ) || ! document.querySelector( '.kufs-app' ) ) {
				throw new Error( 'No plugin area' );
			}

			return loadMissingAssets( doc ).then( function () {
				var finalUrl = toUrl( result.url );
				var requested = toUrl( href );

				if ( seq !== navSeq ) {
					return;
				}

				if ( requested && requested.hash ) {
					finalUrl.hash = requested.hash;
				}

				teardownPageScripts();

				if ( document.startViewTransition && ! window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
					return document.startViewTransition( function () {
						swapApp( doc, finalUrl.href, push );
					} ).updateCallbackDone.then( function () {
						return finalUrl.href;
					} );
				}

				swapApp( doc, finalUrl.href, push );
				return finalUrl.href;
			} ).then( function ( finalHref ) {
				if ( ! finalHref ) {
					return;
				}

				return runPageScripts( doc ).then( function () {
					afterSwap( finalHref );
				} );
			} );
		} ).catch( function () {
			if ( seq === navSeq ) {
				window.location.href = href;
			}
		} ).then( function () {
			if ( seq === navSeq ) {
				setLoading( false );
			}
		} );
	}

	function onNavClick( event ) {
		var link = event.target.closest ? event.target.closest( 'a[href]' ) : null;

		if ( ! link || ! isPlainClick( event ) || ! eligibleLink( link ) ) {
			return;
		}

		event.preventDefault();

		if ( withoutHash( link.href ) === renderedUrl && link.classList.contains( 'kufs-app-tabs__tab' ) ) {
			return;
		}

		navigate( link.href, { link: link } );
	}

	function onHover( event ) {
		var link = event.target.closest ? event.target.closest( 'a[href]' ) : null;

		window.clearTimeout( prefetchTimer );

		if ( ! link || ! eligibleLink( link ) ) {
			return;
		}

		prefetchTimer = window.setTimeout( function () {
			prefetch( link.href );
		}, 'focusin' === event.type ? 0 : 70 );
	}

	window.addEventListener( 'popstate', function () {
		var target = pageOf( window.location.href );

		if ( 0 !== target.indexOf( 'kufs-' ) || withoutHash( window.location.href ) === renderedUrl ) {
			return;
		}

		// Smart Search moves between its own views itself.
		if ( 'kufs-smart-search' === renderedPage && 'kufs-smart-search' === target ) {
			renderedUrl = withoutHash( window.location.href );
			return;
		}

		if ( isDirty() && ! window.confirm( i18n.leaveText || 'You have changes that are not saved. If you leave now, they will be lost.' ) ) {
			window.history.pushState( { kufsNav: true }, '', renderedUrl );
			return;
		}

		markClean();
		navigate( window.location.href, { push: false } );
	} );

	if ( window.history && window.history.replaceState && ! window.history.state ) {
		window.history.replaceState( { kufsNav: true }, '', window.location.href );
	}

	/* =====================================================================
	   Plan refresh (Overview)
	   ===================================================================== */
	function onPlanRefresh( event ) {
		var button = event.target.closest ? event.target.closest( '[data-kufs-plan-refresh]' ) : null;
		var card;
		var body;
		var label;

		if ( ! button || button.disabled ) {
			return;
		}

		card = button.closest( '[data-kufs-plan]' );
		label = button.textContent;
		button.disabled = true;
		button.textContent = i18n.refreshing || 'Refreshing...';

		body = new window.FormData();
		body.append( 'action', 'kufs_refresh_plan' );
		body.append( 'nonce', button.getAttribute( 'data-nonce' ) || '' );

		window.fetch( shell.ajaxUrl || window.ajaxurl, { method: 'POST', credentials: 'same-origin', body: body } )
			.then( function ( response ) {
				return response.json();
			} )
			.then( function ( payload ) {
				var pill = document.querySelector( '.kufs-app-header__plan' );
				var holder;

				if ( ! payload || ! payload.success || ! payload.data || ! payload.data.html ) {
					throw new Error( 'Refresh failed' );
				}

				holder = document.createElement( 'div' );
				holder.innerHTML = payload.data.html;

				if ( card && holder.firstElementChild ) {
					card.parentNode.replaceChild( holder.firstElementChild, card );
				}

				if ( pill && payload.data.planName ) {
					pill.lastChild.textContent = payload.data.planName;
				}
			} )
			.catch( function () {
				button.disabled = false;
				button.textContent = label;
				window.alert( i18n.refreshError || 'Could not refresh the plan. Please try again.' );
			} );
	}

	/* =====================================================================
	   Wiring
	   ===================================================================== */
	// Order matters: the guard runs before navigation, so a dirty editor can stop it.
	document.addEventListener( 'click', onGuardClick, true );
	document.addEventListener( 'click', onNavClick, true );
	document.addEventListener( 'click', onPlanRefresh );
	document.addEventListener( 'mouseover', onHover );
	document.addEventListener( 'focusin', onHover );
	document.addEventListener( 'input', onEdit, true );
	document.addEventListener( 'change', onEdit, true );
	document.addEventListener( 'submit', onSubmit, true );

	// Closing the tab or using a non-plugin link: the browser shows its own prompt.
	window.addEventListener( 'beforeunload', function ( event ) {
		if ( isDirty() && ! saving ) {
			event.preventDefault();
			event.returnValue = '';
		}
	} );
}() );
