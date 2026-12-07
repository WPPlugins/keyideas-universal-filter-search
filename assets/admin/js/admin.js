// Translated admin text; the English text is used when a translation is missing.
function kufsText( key, fallback ) {
	var texts = window.kufsAdmin && window.kufsAdmin.i18n ? window.kufsAdmin.i18n : {};

	return texts[ key ] || fallback;
}

( function () {
	window.KUFS = window.KUFS || {};
	window.KUFS.adminReady = true;

	var defaultIconSet = window.kufsAdmin && window.kufsAdmin.defaultIconSet ? window.kufsAdmin.defaultIconSet : 'engagement-rings';

	if ( document.querySelector( '.kufs-admin-page' ) ) {
		document.body.classList.add( 'kufs-admin-page-active' );
	}

	document.querySelectorAll( '[data-kufs-accordion-toggle]' ).forEach( function ( toggle ) {
		toggle.addEventListener( 'click', function () {
			var accordion = toggle.closest( '[data-kufs-accordion]' );
			var content = accordion ? accordion.querySelector( '[data-kufs-accordion-content]' ) : null;

			if ( ! accordion || ! content ) {
				return;
			}

			var isExpanded = toggle.getAttribute( 'aria-expanded' ) === 'true';

			accordion.classList.toggle( 'is-collapsed', isExpanded );
			toggle.setAttribute( 'aria-expanded', isExpanded ? 'false' : 'true' );
			content.hidden = isExpanded;
		} );
	} );

	document.querySelectorAll( '[data-kufs-checkbox-label-toggle]' ).forEach( function ( checkbox ) {
		checkbox.addEventListener( 'change', function () {
			var label = checkbox.parentElement.querySelector( '[data-kufs-checkbox-checked-text]' );

			if ( ! label ) {
				return;
			}

			label.textContent = checkbox.checked
				? label.getAttribute( 'data-kufs-checkbox-checked-text' )
				: label.getAttribute( 'data-kufs-checkbox-unchecked-text' );
		} );
	} );

	function closeKufsModal( modal ) {
		modal.hidden = true;
	}

	document.querySelectorAll( '[data-kufs-modal-open]' ).forEach( function ( opener ) {
		opener.addEventListener( 'click', function () {
			var targetId = opener.getAttribute( 'data-kufs-modal-target' );
			var modal = targetId ? document.getElementById( targetId ) : null;

			if ( modal ) {
				modal.hidden = false;
			}
		} );
	} );

	document.querySelectorAll( '[data-kufs-modal-close]' ).forEach( function ( closer ) {
		closer.addEventListener( 'click', function () {
			var modal = closer.closest( '[data-kufs-modal]' );

			if ( modal ) {
				closeKufsModal( modal );
			}
		} );
	} );

	document.addEventListener( 'keydown', function ( event ) {
		if ( event.key !== 'Escape' ) {
			return;
		}

		document.querySelectorAll( '[data-kufs-modal]:not([hidden])' ).forEach( closeKufsModal );
	} );

	document.querySelectorAll( '[data-kufs-dropzone-input]' ).forEach( function ( input ) {
		var hint = input.closest( '.kufs-dropzone' ).querySelector( '[data-kufs-dropzone-hint]' );
		var defaultHintText = hint ? hint.textContent : '';

		input.addEventListener( 'change', function () {
			if ( ! hint ) {
				return;
			}

			hint.textContent = input.files && input.files[ 0 ] ? input.files[ 0 ].name : defaultHintText;
		} );
	} );

	function isIconUiType( uiType ) {
		return [ 'icon_pills', 'icon_circles', 'icon_labels' ].indexOf( uiType ) !== -1;
	}

	function normalizeIconMatchText( text ) {
		return ' ' + String( text || '' ).toLowerCase().normalize( 'NFD' ).replace( /[\u0300-\u036f]/g, '' ).replace( /[^a-z0-9]+/g, ' ' ).trim() + ' ';
	}

	function iconTextMatches( normalizedText, pattern ) {
		return new RegExp( pattern, 'i' ).test( normalizedText );
	}

	function matchIconNameFromRules( normalizedText, rules ) {
		var iconNames = Object.keys( rules );
		var iconIndex;
		var patternIndex;
		var patterns;

		for ( iconIndex = 0; iconIndex < iconNames.length; iconIndex++ ) {
			patterns = rules[ iconNames[ iconIndex ] ];

			for ( patternIndex = 0; patternIndex < patterns.length; patternIndex++ ) {
				if ( iconTextMatches( normalizedText, patterns[ patternIndex ] ) ) {
					return iconNames[ iconIndex ];
				}
			}
		}

		return '';
	}

	function getIconName( term, index, iconSet ) {
		var value = normalizeIconMatchText( term );
		var metalRules = {
			'white-gold': [ '\\bwhite\\s+gold\\b' ],
			'yellow-gold': [ '\\byellow\\s+gold\\b' ],
			'rose-gold': [ '\\brose\\s+gold\\b', '\\bpink\\s+gold\\b' ],
			platinum: [ '\\bplatinum\\b' ],
			silver: [ '\\bsilver\\b', '\\bsterling\\b' ],
			gold: [ '\\bgold\\b' ],
		};
		var shapeRules = {
			round: [ '\\bround\\b', '\\bbrilliant\\b' ],
			princess: [ '\\bprincess\\b' ],
			cushion: [ '\\bcushion\\b', '\\bcoushion\\b' ],
			emerald: [ '\\bemerald\\b' ],
			oval: [ '\\boval\\b' ],
			pear: [ '\\bpear\\b', '\\bteardrop\\b' ],
			marquise: [ '\\bmarquise\\b', '\\bmarquis\\b' ],
			asscher: [ '\\basscher\\b' ],
			radiant: [ '\\bradiant\\b' ],
			heart: [ '\\bheart\\b' ],
		};
		var packRules = {
			'apparel-section': {
				men: [ '\\bmen\\b', '\\bmale\\b', '\\bmens\\b', '\\bman\\b' ],
				women: [ '\\bwomen\\b', '\\bfemale\\b', '\\bwomens\\b', '\\bwoman\\b', '\\bladies\\b' ],
				unisex: [ '\\bunisex\\b', '\\ball\\s+gender\\b', '\\bgender\\s+neutral\\b' ],
				kids: [ '\\bkids\\b', '\\bchildren\\b', '\\bchild\\b', '\\bboys\\b', '\\bgirls\\b' ],
			},
			'shoe-type': {
				sneakers: [ '\\bsneakers\\b', '\\bsneaker\\b', '\\btrainers\\b' ],
				running: [ '\\brunning\\b', '\\brunner\\b', '\\brun\\b' ],
				formal: [ '\\bformal\\b', '\\bdress\\b', '\\boxford\\b' ],
				sandals: [ '\\bsandals\\b', '\\bsandal\\b', '\\bslides\\b', '\\bslippers\\b' ],
				boots: [ '\\bboots\\b', '\\bboot\\b' ],
			},
			'electronics-core': {
				storage: [ '\\bstorage\\b', '\\bmemory\\b', '\\bssd\\b', '\\bhdd\\b' ],
				processor: [ '\\bprocessor\\b', '\\bcpu\\b', '\\bintel\\b', '\\bryzen\\b' ],
				ram: [ '\\bram\\b' ],
				'screen-size': [ '\\bscreen\\s+size\\b', '\\bdisplay\\b', '\\binch\\b' ],
				battery: [ '\\bbattery\\b', '\\bmah\\b' ],
				warranty: [ '\\bwarranty\\b', '\\bguarantee\\b' ],
			},
			'home-room': {
				'living-room': [ '\\bliving\\s+room\\b', '\\blounge\\b' ],
				bedroom: [ '\\bbedroom\\b', '\\bbed\\s+room\\b' ],
				kitchen: [ '\\bkitchen\\b' ],
				office: [ '\\boffice\\b', '\\bworkspace\\b', '\\bstudy\\b' ],
			},
			'beauty-skin-type': {
				dry: [ '\\bdry\\b' ],
				oily: [ '\\boily\\b', '\\boil\\b' ],
				combination: [ '\\bcombination\\b', '\\bcombo\\b' ],
				sensitive: [ '\\bsensitive\\b' ],
			},
			'food-diet': {
				vegan: [ '\\bvegan\\b', '\\bplant\\s+based\\b' ],
				'gluten-free': [ '\\bgluten\\s+free\\b', '\\bglutenfree\\b' ],
				'sugar-free': [ '\\bsugar\\s+free\\b', '\\bsugarfree\\b', '\\bno\\s+sugar\\b' ],
				keto: [ '\\bketo\\b', '\\bketogenic\\b' ],
			},
			'health-form': {
				tablet: [ '\\btablet\\b', '\\btablets\\b' ],
				capsule: [ '\\bcapsule\\b', '\\bcapsules\\b' ],
				powder: [ '\\bpowder\\b' ],
				liquid: [ '\\bliquid\\b', '\\bdrops\\b', '\\bsyrup\\b' ],
			},
		};
		var packFallbacks = {
			'apparel-section': [ 'men', 'women', 'unisex', 'kids' ],
			'shoe-type': [ 'sneakers', 'running', 'formal', 'sandals', 'boots' ],
			'electronics-core': [ 'storage', 'processor', 'ram', 'screen-size', 'battery', 'warranty' ],
			'home-room': [ 'living-room', 'bedroom', 'kitchen', 'office' ],
			'beauty-skin-type': [ 'dry', 'oily', 'combination', 'sensitive' ],
			'food-diet': [ 'vegan', 'gluten-free', 'sugar-free', 'keto' ],
			'health-form': [ 'tablet', 'capsule', 'powder', 'liquid' ],
		};
		var rules = {
			solitaire: [ '\\bsolitaire\\b' ],
			halo: [ '\\bhalo\\b' ],
			'three-stone': [ '\\bthree\\s+stone\\b', '\\btrilogy\\b' ],
			pave: [ '\\bpave\\b' ],
			vintage: [ '\\bvintage\\b', '\\bantique\\b' ],
			bypass: [ '\\bbypass\\b', '\\btoi\\s+et\\s+moi\\b' ],
			bezel: [ '\\bbezel\\b' ],
			cathedral: [ '\\bcathedral\\b' ],
			floral: [ '\\bfloral\\b', '\\bflower\\b' ],
			nature: [ '\\bnature\\b', '\\bleaf\\b', '\\bleaves\\b', '\\bvine\\b' ],
			'side-stone': [ '\\bside\\s+stone\\b', '\\bside\\s+stones\\b' ],
			'claw-set': [ '\\bclaw\\b', '\\bprong\\b' ],
			'single-row': [ '\\bsingle\\s+row\\b' ],
			'multi-row': [ '\\bmulti\\s+row\\b', '\\bdouble\\s+row\\b' ],
			accents: [ '\\baccent\\b', '\\baccents\\b' ],
			fancy: [ '\\bfancy\\b' ],
		};
		var activeRules = packRules[ iconSet ] || ( iconSet === 'metals' ? metalRules : ( iconSet === 'diamond-shapes' ? shapeRules : rules ) );
		var fallbacks = packFallbacks[ iconSet ] || ( iconSet === 'metals'
			? [ 'white-gold', 'yellow-gold', 'rose-gold', 'platinum', 'silver', 'gold', 'metal' ]
			: ( iconSet === 'diamond-shapes'
				? [ 'round', 'princess', 'cushion', 'emerald', 'oval', 'pear', 'marquise', 'asscher', 'radiant', 'heart' ]
				: [ 'solitaire', 'halo', 'three-stone', 'pave', 'vintage', 'bypass', 'bezel', 'cathedral', 'floral', 'nature', 'side-stone', 'claw-set', 'single-row', 'multi-row', 'accents', 'fancy' ] ) );
		var match = matchIconNameFromRules( value, activeRules );

		return match || fallbacks[ index % fallbacks.length ];
	}

	function getIconUrl( iconSet, iconName ) {
		var packs = window.kufsAdmin && window.kufsAdmin.iconPacks ? window.kufsAdmin.iconPacks : {};
		var baseUrl = window.kufsAdmin && window.kufsAdmin.iconBaseUrl ? window.kufsAdmin.iconBaseUrl : '';
		var safeSet = /^[a-z0-9_-]+$/.test( iconSet ) ? iconSet : defaultIconSet;
		var safeIcon = String( iconName || '' );
		var parts;

		if ( safeIcon.indexOf( '/' ) !== -1 ) {
			parts = safeIcon.split( '/' );
			safeSet = /^[a-z0-9_-]+$/.test( parts[ 0 ] ) ? parts[ 0 ] : safeSet;
			safeIcon = parts[ 1 ] || '';
		}

		if ( packs[ safeSet ] && packs[ safeSet ].icons && packs[ safeSet ].icons[ safeIcon ] && packs[ safeSet ].icons[ safeIcon ].url ) {
			return packs[ safeSet ].icons[ safeIcon ].url;
		}

		if ( packs[ safeSet ] && packs[ safeSet ].icons ) {
			var firstIconKey = Object.keys( packs[ safeSet ].icons )[ 0 ];

			if ( firstIconKey && packs[ safeSet ].icons[ firstIconKey ].url ) {
				return packs[ safeSet ].icons[ firstIconKey ].url;
			}
		}

		if ( packs[ defaultIconSet ] && packs[ defaultIconSet ].icons ) {
			var defaultIconKey = Object.keys( packs[ defaultIconSet ].icons )[ 0 ];

			if ( defaultIconKey && packs[ defaultIconSet ].icons[ defaultIconKey ].url ) {
				return packs[ defaultIconSet ].icons[ defaultIconKey ].url;
			}
		}

		return baseUrl + defaultIconSet + '/solitaire.svg';
	}

	function getIconReferenceUrl( iconReference, fallbackSet ) {
		var reference = String( iconReference || '' );
		var parts;

		if ( reference.indexOf( '/' ) === -1 ) {
			return getIconUrl( fallbackSet || defaultIconSet, reference );
		}

		parts = reference.split( '/' );
		return getIconUrl( parts[ 0 ] || fallbackSet || defaultIconSet, parts[ 1 ] || '' );
	}

	function createIconPreviewButton( term, index, showLabel, iconSet, isActive, iconOverride ) {
		var button = document.createElement( 'button' );
		var circle = document.createElement( 'span' );
		var image = document.createElement( 'img' );
		var safeSet = /^[a-z0-9_-]+$/.test( iconSet ) ? iconSet : defaultIconSet;
		var iconName = iconOverride || getIconName( term, index, safeSet );

		button.type = 'button';
		button.className = isActive ? 'is-active' : '';
		button.setAttribute( 'aria-label', term );
		button.title = term;
		circle.className = 'kufs-icon-preview__circle';
		image.src = getIconReferenceUrl( iconName, safeSet );
		image.alt = '';
		image.decoding = 'async';
		image.draggable = false;
		circle.appendChild( image );
		button.appendChild( circle );

		if ( showLabel ) {
			var label = document.createElement( 'span' );
			label.className = 'kufs-icon-preview__label';
			label.textContent = term;
			button.appendChild( label );
		}

		return button;
	}

	var wizard = document.querySelector( '[data-kufs-wizard]' );

	if ( ! wizard ) {
		return;
	}

	var currentStep = 1;
	var steps = Array.prototype.slice.call( wizard.querySelectorAll( '[data-kufs-step]' ) );
	var stepButtons = Array.prototype.slice.call( wizard.querySelectorAll( '[data-kufs-step-target]' ) );
	var totalSteps = steps.length;
	var prevButton = wizard.querySelector( '[data-kufs-prev]' );
	var nextButton = wizard.querySelector( '[data-kufs-next]' );
	var finishButton = wizard.querySelector( '[data-kufs-finish]' );
	var skipButton = wizard.querySelector( '[data-kufs-skip]' );
	var actionInput = wizard.querySelector( '[data-kufs-wizard-action]' );
	var skipModal = wizard.querySelector( '[data-kufs-skip-modal]' );
	var confirmSkipButton = wizard.querySelector( '[data-kufs-confirm-skip]' );

	function showStep( step ) {
		currentStep = Math.max( 1, Math.min( totalSteps, step ) );

		steps.forEach( function ( stepEl ) {
			stepEl.classList.toggle( 'is-active', Number( stepEl.getAttribute( 'data-kufs-step' ) ) === currentStep );
		} );

		stepButtons.forEach( function ( button ) {
			var buttonStep = Number( button.getAttribute( 'data-kufs-step-target' ) );
			button.classList.toggle( 'is-active', buttonStep === currentStep );
			button.classList.toggle( 'is-complete', buttonStep < currentStep );
		} );

		if ( prevButton ) {
			prevButton.disabled = currentStep === 1;
		}

		if ( nextButton && finishButton ) {
			nextButton.classList.toggle( 'is-hidden', currentStep === totalSteps );
			finishButton.classList.toggle( 'is-hidden', currentStep !== totalSteps );
		}

		if ( nextButton && nextButton.hasAttribute( 'data-kufs-next-label' ) ) {
			nextButton.textContent = nextButton.getAttribute( 'data-kufs-next-label' )
				.replace( '%1$d', String( currentStep ) )
				.replace( '%2$d', String( totalSteps ) );
		}
	}

	stepButtons.forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			showStep( Number( button.getAttribute( 'data-kufs-step-target' ) ) );
		} );
	} );

	if ( prevButton ) {
		prevButton.addEventListener( 'click', function () {
			showStep( currentStep - 1 );
		} );
	}

	if ( nextButton ) {
		nextButton.addEventListener( 'click', function () {
			showStep( currentStep + 1 );
		} );
	}

	wizard.querySelectorAll( '[data-kufs-scroll-target]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			var target = document.getElementById( button.getAttribute( 'data-kufs-scroll-target' ) );

			if ( target ) {
				target.scrollIntoView( { behavior: 'smooth', block: 'center' } );
			}
		} );
	} );

	function openSkipModal() {
		if ( ! skipModal ) {
			return;
		}

		skipModal.classList.remove( 'is-hidden' );
		skipModal.setAttribute( 'aria-hidden', 'false' );
		document.body.classList.add( 'kufs-modal-open' );
	}

	function closeSkipModal() {
		if ( ! skipModal ) {
			return;
		}

		skipModal.classList.add( 'is-hidden' );
		skipModal.setAttribute( 'aria-hidden', 'true' );
		document.body.classList.remove( 'kufs-modal-open' );
	}

	if ( skipButton ) {
		skipButton.addEventListener( 'click', openSkipModal );
	}

	if ( skipModal ) {
		skipModal.querySelectorAll( '[data-kufs-close-skip-modal]' ).forEach( function ( button ) {
			button.addEventListener( 'click', closeSkipModal );
		} );
	}

	if ( confirmSkipButton && actionInput ) {
		confirmSkipButton.addEventListener( 'click', function () {
			actionInput.value = 'skip';
		} );
	}

	if ( finishButton && actionInput ) {
		finishButton.addEventListener( 'click', function () {
			actionInput.value = 'finish';
		} );
	}

	wizard.querySelectorAll( '[data-kufs-create-attribute-input]:checked' ).forEach( function ( createAttributeCheckbox ) {
		toggleAttributeCreation( createAttributeCheckbox );
	} );

	function applyIndustryFilters( input ) {
		var defaults = ( input.getAttribute( 'data-kufs-industry-filters' ) || '' ).split( ',' );

		wizard.querySelectorAll( '[data-kufs-filter-option]' ).forEach( function ( option ) {
			var filterInput = option.querySelector( 'input[name="filters[]"]' );
			var filterKey = option.getAttribute( 'data-kufs-filter-key' );
			var isRecommended = defaults.indexOf( filterKey ) !== -1;

			option.classList.toggle( 'is-hidden', ! isRecommended );

			if ( filterInput ) {
				filterInput.checked = isRecommended;
				filterInput.disabled = ! isRecommended;
			}
		} );
	}

	var industryPreviewRequestId = 0;

	function initializeWizardDynamicControls() {
		wizard.querySelectorAll( '.kufs-range-preview' ).forEach( function ( preview ) {
			var filterPanel = preview.closest( '[data-kufs-preview-filter], [data-kufs-sidebar-preview-filter]' );
			var filterKey = filterPanel ? filterPanel.getAttribute( 'data-kufs-preview-filter' ) || filterPanel.getAttribute( 'data-kufs-sidebar-preview-filter' ) : '';

			updateRangePreview( preview, filterKey );
		} );

		refreshIncludedCount();
	}

	function refreshWizardIndustryPreview( input ) {
		var ajaxUrl = window.kufsAdmin && window.kufsAdmin.ajaxUrl ? window.kufsAdmin.ajaxUrl : window.ajaxurl;
		var nonce = window.kufsAdmin && window.kufsAdmin.setupPreviewNonce ? window.kufsAdmin.setupPreviewNonce : '';
		var requestId = industryPreviewRequestId + 1;
		var formData;

		if ( ! ajaxUrl || ! window.fetch || ! nonce ) {
			return;
		}

		industryPreviewRequestId = requestId;
		formData = new FormData();
		formData.set( 'action', 'kufs_setup_wizard_preview' );
		formData.set( '_ajax_nonce', nonce );
		formData.set( 'industry', input.value );
		wizard.classList.add( 'is-refreshing' );

		window.fetch( ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			body: formData
		} ).then( function ( response ) {
			return response.json();
		} ).then( function ( payload ) {
			var data = payload && payload.data ? payload.data : {};
			var fragments = data.fragments || {};

			if ( requestId !== industryPreviewRequestId ) {
				return;
			}

			if ( ! payload || ! payload.success ) {
				throw new Error( data.message || kufsText( 'uiCouldNotRefreshTheSelected', 'Could not refresh the selected industry preview.' ) );
			}

			Object.keys( fragments ).forEach( function ( fragment ) {
				var target = wizard.querySelector( '[data-kufs-wizard-fragment="' + fragment + '"]' );

				if ( target ) {
					target.innerHTML = fragments[ fragment ];
				}
			} );

			initializeWizardDynamicControls();
		} ).catch( function () {
			// Keep the selected radio state; the saved setup is unchanged until submit.
		} ).finally( function () {
			if ( requestId === industryPreviewRequestId ) {
				wizard.classList.remove( 'is-refreshing' );
			}
		} );
	}

	wizard.querySelectorAll( '[data-kufs-industry-choice]' ).forEach( function ( input ) {
		input.addEventListener( 'change', function () {
			if ( ! input.checked ) {
				return;
			}

			applyIndustryFilters( input );
			refreshWizardIndustryPreview( input );
		} );
	} );

	var checkedIndustry = wizard.querySelector( '[data-kufs-industry-choice]:checked' );

	if ( checkedIndustry ) {
		applyIndustryFilters( checkedIndustry );
	}

	function refreshIncludedCount() {
		var count = wizard.querySelectorAll( '[data-kufs-preview-filter]:not(.is-removed):not(.is-not-generated)' ).length;

		wizard.querySelectorAll( '[data-kufs-included-count]' ).forEach( function ( countTarget ) {
			countTarget.textContent = count;
		} );
	}

	function setGeneratedFilterVisible( filterKey, isVisible ) {
		var panel = wizard.querySelector( '[data-kufs-preview-filter="' + filterKey + '"]' );
		var sidebarItem = wizard.querySelector( '[data-kufs-sidebar-preview-filter="' + filterKey + '"]' );
		var enabledInput = panel ? panel.querySelector( '[data-kufs-filter-enabled]' ) : null;

		if ( panel ) {
			panel.classList.toggle( 'is-not-generated', ! isVisible );
			panel.classList.toggle( 'is-removed', false );
			panel.removeAttribute( 'aria-hidden' );
		}

		if ( sidebarItem ) {
			sidebarItem.classList.toggle( 'is-hidden', ! isVisible );
		}

		wizard.querySelectorAll( '[data-kufs-summary-chip="' + filterKey + '"]' ).forEach( function ( chip ) {
			chip.classList.toggle( 'is-hidden', ! isVisible );
		} );

		if ( enabledInput ) {
			enabledInput.disabled = ! isVisible;
		}

		refreshIncludedCount();
	}

	function toggleAttributeCreation( createAttributeCheckbox ) {
		var attributeRow = createAttributeCheckbox.closest( '[data-kufs-create-attribute-row]' );
		var attributeLabel = attributeRow ? attributeRow.querySelector( '[data-kufs-create-attribute-label]' ) : null;
		var createAllAttributesToggle = wizard.querySelector( 'input[name="create_missing_attributes"]' );
		var filterKey = createAttributeCheckbox.value;

		if ( attributeRow ) {
			attributeRow.classList.toggle( 'is-active', createAttributeCheckbox.checked );
		}

		if ( attributeLabel ) {
			attributeLabel.textContent = createAttributeCheckbox.checked ? kufsText( 'uiQueuedForCreation', 'Queued for creation' ) : kufsText( 'uiCreateSource', 'Create source' );
		}

		setGeneratedFilterVisible( filterKey, createAttributeCheckbox.checked );

		if ( createAllAttributesToggle && createAttributeCheckbox.checked ) {
			createAllAttributesToggle.checked = true;
		}
	}

	function toggleSuggestionSave( button ) {
		var row = button.closest( 'tr' );
		var input = row ? row.querySelector( '[data-kufs-suggestion-input]' ) : null;

		if ( input ) {
			input.disabled = ! input.disabled;
			button.classList.toggle( 'is-active', ! input.disabled );
			button.textContent = input.disabled ? kufsText( 'uiSaveSuggestion', 'Save suggestion' ) : kufsText( 'uiSuggestionSaved', 'Suggestion saved' );
		}
	}

	function toggleFilterEditor( button ) {
		var filterKey = button.getAttribute( 'data-kufs-edit-filter' );
		var editor = wizard.querySelector( '[data-kufs-filter-editor="' + filterKey + '"]' );

		if ( editor ) {
			editor.classList.toggle( 'is-hidden' );
		}
	}

	function removeFilterPreview( button ) {
		var filterKey = button.getAttribute( 'data-kufs-remove-filter' );
		var panel = wizard.querySelector( '[data-kufs-preview-filter="' + filterKey + '"]' );
		var enabledInput = panel ? panel.querySelector( '[data-kufs-filter-enabled]' ) : null;

		if ( enabledInput ) {
			enabledInput.disabled = true;
		}

		if ( panel ) {
			panel.classList.add( 'is-removed' );
			panel.setAttribute( 'aria-hidden', 'true' );
		}

		wizard.querySelectorAll( '[data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( item ) {
			item.classList.add( 'is-hidden' );
		} );

		wizard.querySelectorAll( '[data-kufs-summary-chip="' + filterKey + '"]' ).forEach( function ( chip ) {
			chip.classList.add( 'is-hidden' );
		} );

		refreshIncludedCount();
	}

	function refreshFilterLabel( input ) {
		var filterKey = input.getAttribute( 'data-kufs-label-input' );
		var panel = wizard.querySelector( '[data-kufs-preview-filter="' + filterKey + '"]' );
		var title = panel ? panel.querySelector( '[data-kufs-preview-title]' ) : null;

		if ( title ) {
			title.textContent = input.value.trim() || input.defaultValue;
		}

		wizard.querySelectorAll( '[data-kufs-summary-chip="' + filterKey + '"]' ).forEach( function ( chip ) {
			chip.textContent = input.value.trim() || input.defaultValue;
		} );

		wizard.querySelectorAll( '[data-kufs-sidebar-preview-filter="' + filterKey + '"] [data-kufs-preview-title]' ).forEach( function ( titleEl ) {
			titleEl.textContent = input.value.trim() || input.defaultValue;
		} );
	}

	function getPreviewTerms( panel ) {
		try {
			return JSON.parse( panel.getAttribute( 'data-kufs-preview-terms' ) || '[]' );
		} catch ( error ) {
			return [];
		}
	}

	function getRangeValues( filterKey ) {
		var minInput = wizard.querySelector( '[data-kufs-range-min="' + filterKey + '"]' );
		var maxInput = wizard.querySelector( '[data-kufs-range-max="' + filterKey + '"]' );
		var min = minInput ? Number( minInput.value || minInput.defaultValue || 0 ) : 0;
		var max = maxInput ? Number( maxInput.value || maxInput.defaultValue || 100 ) : 100;

		if ( max <= min ) {
			max = min + 100;
		}

		return { min: min, max: max };
	}

	function formatRangeValue( filterKey, value ) {
		if ( filterKey === 'price' ) {
			return '$' + Number( value ).toLocaleString();
		}

		return String( value );
	}

	function updateRangePreview( preview, filterKey ) {
		var minInput = preview ? preview.querySelector( '[data-kufs-preview-range="min"]' ) : null;
		var maxInput = preview ? preview.querySelector( '[data-kufs-preview-range="max"]' ) : null;
		var minLabel = preview ? preview.querySelector( '[data-kufs-range-min-label]' ) : null;
		var maxLabel = preview ? preview.querySelector( '[data-kufs-range-max-label]' ) : null;
		var track = preview ? preview.querySelector( '.kufs-range-preview__track' ) : null;
		var floor = minInput ? Number( minInput.min || 0 ) : 0;
		var ceiling = maxInput ? Number( maxInput.max || 100 ) : 100;
		var low = minInput ? Number( minInput.value || floor ) : floor;
		var high = maxInput ? Number( maxInput.value || ceiling ) : ceiling;
		var span = Math.max( 1, ceiling - floor );

		if ( ! minInput || ! maxInput ) {
			return;
		}

		if ( low > high ) {
			if ( document.activeElement === minInput ) {
				high = low;
			} else {
				low = high;
			}
		}

		minInput.value = String( low );
		maxInput.value = String( high );

		if ( minLabel ) {
			minLabel.textContent = formatRangeValue( filterKey, low );
		}

		if ( maxLabel ) {
			maxLabel.textContent = formatRangeValue( filterKey, high );
		}

		if ( track ) {
			track.style.setProperty( '--kufs-range-start', Math.max( 0, Math.min( 100, ( ( low - floor ) / span ) * 100 ) ) + '%' );
			track.style.setProperty( '--kufs-range-end', Math.max( 0, Math.min( 100, ( ( high - floor ) / span ) * 100 ) ) + '%' );
		}
	}

		function renderPreviewControl( panel, uiType ) {
		var body = panel.querySelector( '.kufs-filter-preview-panel__body, .kufs-sidebar-preview__body' );
		var terms = getPreviewTerms( panel );
		var filterKey = panel.getAttribute( 'data-kufs-preview-filter' ) || panel.getAttribute( 'data-kufs-sidebar-preview-filter' ) || '';

		if ( ! body ) {
			return;
		}

		if ( terms.length === 0 ) {
			terms = [ kufsText( 'uiOption1', 'Option 1' ), kufsText( 'uiOption2', 'Option 2' ), kufsText( 'uiOption3', 'Option 3' ) ];
		}

		if ( uiType === 'range' || uiType === 'range_nonlinear' ) {
			var range = getRangeValues( filterKey );
			var rangeWrap = document.createElement( 'div' );
			var values = document.createElement( 'div' );
			var minLabel = document.createElement( 'span' );
			var maxLabel = document.createElement( 'span' );
			var track = document.createElement( 'div' );
			var active = document.createElement( 'span' );
			var minRangeInput = document.createElement( 'input' );
			var maxRangeInput = document.createElement( 'input' );

			rangeWrap.className = 'kufs-range-preview';
			values.className = 'kufs-range-preview__values';
			track.className = 'kufs-range-preview__track';
			track.style.setProperty( '--kufs-range-start', '0%' );
			track.style.setProperty( '--kufs-range-end', '100%' );
			minLabel.setAttribute( 'data-kufs-range-min-label', '' );
			maxLabel.setAttribute( 'data-kufs-range-max-label', '' );
			minLabel.textContent = formatRangeValue( filterKey, range.min );
			maxLabel.textContent = formatRangeValue( filterKey, range.max );
			minRangeInput.type = 'range';
			minRangeInput.min = String( range.min );
			minRangeInput.max = String( range.max );
			minRangeInput.value = String( range.min );
			minRangeInput.setAttribute( 'data-kufs-preview-range', 'min' );
			minRangeInput.setAttribute( 'aria-label', kufsText( 'uiPreviewMinimumRangeValue', 'Preview minimum range value' ) );
			maxRangeInput.type = 'range';
			maxRangeInput.min = String( range.min );
			maxRangeInput.max = String( range.max );
			maxRangeInput.value = String( range.max );
			maxRangeInput.setAttribute( 'data-kufs-preview-range', 'max' );
			maxRangeInput.setAttribute( 'aria-label', kufsText( 'uiPreviewMaximumRangeValue', 'Preview maximum range value' ) );
			values.appendChild( minLabel );
			values.appendChild( maxLabel );
			track.appendChild( active );
			track.appendChild( minRangeInput );
			track.appendChild( maxRangeInput );
			rangeWrap.appendChild( values );
			rangeWrap.appendChild( track );
			body.replaceChildren( rangeWrap );
			return;
		}

		if ( uiType === 'select' || uiType === 'sort' ) {
			var select = document.createElement( 'select' );
			var placeholder = document.createElement( 'option' );

			select.className = 'kufs-preview-select';
			placeholder.textContent = uiType === 'sort' ? kufsText( 'uiBestMatch', 'Best match' ) : kufsText( 'uiSelectAnOption', 'Select an option' );
			select.appendChild( placeholder );

			terms.forEach( function ( term ) {
				var option = document.createElement( 'option' );
				option.textContent = term;
				select.appendChild( option );
			} );

			body.replaceChildren( select );
			return;
		}

			if ( isIconUiType( uiType ) ) {
				var iconWrap = document.createElement( 'div' );
				var showIconLabels = uiType !== 'icon_circles';

				iconWrap.className = 'kufs-icon-preview' + ( showIconLabels ? ' kufs-icon-preview--labels' : '' );
				terms.slice( 0, 6 ).forEach( function ( term, index ) {
					iconWrap.appendChild( createIconPreviewButton( term, index, showIconLabels, filterKey === 'metal' ? 'metals' : defaultIconSet, index === 0 ) );
				} );
				body.replaceChildren( iconWrap );
				return;
			}

			if ( uiType === 'pills' ) {
				var pillWrap = document.createElement( 'div' );

				pillWrap.className = 'kufs-pill-preview';

			terms.slice( 0, 5 ).forEach( function ( term, index ) {
				var pill = document.createElement( 'button' );

				pill.type = 'button';

				if ( index === 0 ) {
					pill.className = 'is-active';
				}

					pill.appendChild( document.createTextNode( term ) );
				pillWrap.appendChild( pill );
			} );

			body.replaceChildren( pillWrap );
			return;
		}

		if ( uiType === 'toggle' ) {
			var toggleWrap = document.createElement( 'div' );
			var toggleSwitch = document.createElement( 'span' );
			var knob = document.createElement( 'i' );
			var toggleText = document.createElement( 'span' );

			toggleWrap = document.createElement( 'button' );
			toggleWrap.type = 'button';
			toggleWrap.className = 'kufs-toggle-preview is-on';
			toggleWrap.setAttribute( 'aria-pressed', 'true' );
			toggleSwitch.className = 'kufs-toggle-preview__switch';
			toggleText.textContent = terms[ 0 ] || kufsText( 'uiEnabled', 'Enabled' );
			toggleSwitch.appendChild( knob );
			toggleWrap.appendChild( toggleSwitch );
			toggleWrap.appendChild( toggleText );
			body.replaceChildren( toggleWrap );
			return;
		}

		var list = document.createElement( 'div' );
		list.className = 'kufs-preview-options';

		terms.forEach( function ( term, index ) {
			var label = document.createElement( 'label' );
			var input = document.createElement( 'input' );
			var span = document.createElement( 'span' );

			input.type = uiType === 'radio' ? 'radio' : 'checkbox';
			input.checked = index === 0;
			span.textContent = term;
			label.appendChild( input );
			label.appendChild( span );
			list.appendChild( label );
		} );

		body.replaceChildren( list );
	}

	function setPreviewTerms( filterKey, terms ) {
		var encoded = JSON.stringify( terms.length ? terms : [ kufsText( 'uiOption1', 'Option 1' ), kufsText( 'uiOption2', 'Option 2' ), kufsText( 'uiOption3', 'Option 3' ) ] );
		var uiSelect = wizard.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' );
		var uiType = uiSelect ? uiSelect.value : 'checkbox';

		wizard.querySelectorAll( '[data-kufs-preview-filter="' + filterKey + '"], [data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( panel ) {
			panel.setAttribute( 'data-kufs-preview-terms', encoded );
			renderPreviewControl( panel, uiType );
		} );
	}

	function refreshWizardUiType( select ) {
		var filterKey = select.getAttribute( 'data-kufs-ui-select' );
		var panel = wizard.querySelector( '[data-kufs-preview-filter="' + filterKey + '"]' );
		var label = panel ? panel.querySelector( '[data-kufs-ui-label]' ) : null;
		var selectedOption = select.options[ select.selectedIndex ];
		var rangeEditor = wizard.querySelector( '[data-kufs-range-editor="' + filterKey + '"]' );
		var curveStrengthField = wizard.querySelector( '[data-kufs-curve-strength-field="' + filterKey + '"]' );

		if ( label && selectedOption ) {
			label.textContent = selectedOption.text;
		}

		if ( rangeEditor ) {
			rangeEditor.classList.toggle( 'is-hidden', [ 'range', 'range_nonlinear' ].indexOf( select.value ) === -1 );
		}

		if ( curveStrengthField ) {
			curveStrengthField.classList.toggle( 'is-hidden', select.value !== 'range_nonlinear' );
		}

		if ( panel ) {
			renderPreviewControl( panel, select.value );
		}

		wizard.querySelectorAll( '[data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( item ) {
			renderPreviewControl( item, select.value );
		} );
	}

	function refreshRangeEditorPreview( input ) {
		var filterKey = input.getAttribute( 'data-kufs-range-min' ) || input.getAttribute( 'data-kufs-range-max' );
		var uiSelect = wizard.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' );

		if ( ! uiSelect || [ 'range', 'range_nonlinear' ].indexOf( uiSelect.value ) === -1 ) {
			return;
		}

		wizard.querySelectorAll( '[data-kufs-preview-filter="' + filterKey + '"], [data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( panel ) {
			renderPreviewControl( panel, 'range' );
		} );
	}

	wizard.addEventListener( 'click', function ( event ) {
		var pill = event.target.closest( '.kufs-pill-preview button, .kufs-icon-preview button' );
		var toggle = event.target.closest( '.kufs-toggle-preview' );
		var saveSuggestion = event.target.closest( '[data-kufs-save-suggestion]' );
		var editFilter = event.target.closest( '[data-kufs-edit-filter]' );
		var removeFilter = event.target.closest( '[data-kufs-remove-filter]' );
		var scrollButton = event.target.closest( '[data-kufs-scroll-target]' );

		if ( scrollButton && wizard.contains( scrollButton ) ) {
			var scrollTarget = document.getElementById( scrollButton.getAttribute( 'data-kufs-scroll-target' ) );

			if ( scrollTarget ) {
				scrollTarget.scrollIntoView( { behavior: 'smooth', block: 'center' } );
			}

			return;
		}

		if ( saveSuggestion && wizard.contains( saveSuggestion ) ) {
			toggleSuggestionSave( saveSuggestion );
			return;
		}

		if ( editFilter && wizard.contains( editFilter ) ) {
			toggleFilterEditor( editFilter );
			return;
		}

		if ( removeFilter && wizard.contains( removeFilter ) ) {
			removeFilterPreview( removeFilter );
			return;
		}

		if ( pill && wizard.contains( pill ) ) {
			var wrap = pill.closest( '.kufs-pill-preview, .kufs-icon-preview' );

			if ( wrap ) {
				wrap.querySelectorAll( 'button' ).forEach( function ( button ) {
					button.classList.remove( 'is-active' );
				} );
			}

			pill.classList.add( 'is-active' );
		}

		if ( toggle && wizard.contains( toggle ) ) {
			var isOn = ! toggle.classList.contains( 'is-on' );

			toggle.classList.toggle( 'is-on', isOn );
			toggle.setAttribute( 'aria-pressed', isOn ? 'true' : 'false' );
		}
	} );

	wizard.addEventListener( 'input', function ( event ) {
		var rangeInput = event.target.closest( '[data-kufs-preview-range]' );
		var labelInput = event.target.closest( '[data-kufs-label-input]' );
		var rangeEditorInput = event.target.closest( '[data-kufs-range-min], [data-kufs-range-max]' );

		if ( labelInput && wizard.contains( labelInput ) ) {
			refreshFilterLabel( labelInput );
			return;
		}

		if ( rangeEditorInput && wizard.contains( rangeEditorInput ) ) {
			refreshRangeEditorPreview( rangeEditorInput );
			return;
		}

		if ( ! rangeInput || ! wizard.contains( rangeInput ) ) {
			return;
		}

		var preview = rangeInput.closest( '.kufs-range-preview' );
		var filterPanel = rangeInput.closest( '[data-kufs-preview-filter], [data-kufs-sidebar-preview-filter]' );
		var filterKey = filterPanel ? filterPanel.getAttribute( 'data-kufs-preview-filter' ) || filterPanel.getAttribute( 'data-kufs-sidebar-preview-filter' ) : '';
		updateRangePreview( preview, filterKey );
	} );

	wizard.addEventListener( 'change', function ( event ) {
		var radio = event.target.closest( '.kufs-preview-options input[type="radio"]' );
		var uiSelect = event.target.closest( '[data-kufs-ui-select]' );
		var createAttributeInput = event.target.closest( '[data-kufs-create-attribute-input]' );

		if ( createAttributeInput && wizard.contains( createAttributeInput ) ) {
			toggleAttributeCreation( createAttributeInput );
			return;
		}

		if ( uiSelect && wizard.contains( uiSelect ) ) {
			refreshWizardUiType( uiSelect );
			return;
		}

		if ( ! radio || ! wizard.contains( radio ) ) {
			return;
		}

		var group = radio.closest( '.kufs-preview-options' );

		if ( group ) {
			group.querySelectorAll( 'input[type="radio"]' ).forEach( function ( input ) {
				input.checked = input === radio;
			} );
		}
	} );

	wizard.querySelectorAll( '.kufs-range-preview' ).forEach( function ( preview ) {
		var filterPanel = preview.closest( '[data-kufs-preview-filter], [data-kufs-sidebar-preview-filter]' );
		var filterKey = filterPanel ? filterPanel.getAttribute( 'data-kufs-preview-filter' ) || filterPanel.getAttribute( 'data-kufs-sidebar-preview-filter' ) : '';

		updateRangePreview( preview, filterKey );
	} );

	refreshIncludedCount();
	showStep( 1 );
}() );

( function () {
	var list = document.querySelector( '[data-kufs-filter-set-list]' );

	if ( ! list ) {
		return;
	}

	function setSwitchState( button, status, updatedAt ) {
		var isActive = status === 'active';
		var label = button.querySelector( '[data-kufs-status-label]' );
		var row = button.closest( 'tr' );
		var updatedAtTarget = row ? row.querySelector( '[data-kufs-updated-at]' ) : null;
		var messages = window.kufsAdmin && window.kufsAdmin.i18n ? window.kufsAdmin.i18n : {};

		button.classList.toggle( 'is-active', isActive );
		button.setAttribute( 'aria-checked', isActive ? 'true' : 'false' );
		button.setAttribute( 'data-status', status );

		if ( label ) {
			label.textContent = isActive ? ( messages.active || 'Active' ) : ( messages.inactive || 'Inactive' );
		}

		if ( updatedAtTarget && updatedAt ) {
			updatedAtTarget.textContent = updatedAt;
		}
	}

	function updateActiveCount( count ) {
		var target = document.querySelector( '[data-kufs-active-set-count]' );

		if ( target && typeof count !== 'undefined' ) {
			target.textContent = String( count );
		}
	}

	function setStatusSwitchBusy( button, isBusy ) {
		button.classList.toggle( 'is-saving', isBusy );
		button.disabled = isBusy;
		button.setAttribute( 'aria-busy', isBusy ? 'true' : 'false' );
	}

	list.addEventListener( 'click', function ( event ) {
		var button = event.target.closest( '[data-kufs-status-switch]' );
		var ajaxUrl = window.kufsAdmin && window.kufsAdmin.ajaxUrl ? window.kufsAdmin.ajaxUrl : window.ajaxurl;
		var nonce = window.kufsAdmin && window.kufsAdmin.filterSetStatusNonce ? window.kufsAdmin.filterSetStatusNonce : '';
		var messages = window.kufsAdmin && window.kufsAdmin.i18n ? window.kufsAdmin.i18n : {};
		var currentStatus;
		var nextStatus;
		var formData;

		if ( ! button || ! list.contains( button ) || ! ajaxUrl || ! window.fetch || ! nonce || button.disabled ) {
			return;
		}

		currentStatus = button.getAttribute( 'data-status' ) === 'active' ? 'active' : 'inactive';
		nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
		formData = new window.FormData();
		formData.set( 'action', 'kufs_toggle_filter_set_status' );
		formData.set( '_ajax_nonce', nonce );
		formData.set( 'filter_set_id', button.getAttribute( 'data-filter-set-id' ) || '' );
		formData.set( 'status', nextStatus );

		setStatusSwitchBusy( button, true );
		setSwitchState( button, nextStatus );

		window.fetch( ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			body: formData
		} ).then( function ( response ) {
			return response.json();
		} ).then( function ( payload ) {
			var data = payload && payload.data ? payload.data : {};

			if ( ! payload || ! payload.success ) {
				throw new Error( data.message || messages.statusError || 'Could not update the filter set status. Please try again.' );
			}

			setSwitchState( button, data.status || nextStatus, data.updatedAt || '' );
			updateActiveCount( data.activeCount );
		} ).catch( function () {
			setSwitchState( button, currentStatus );
			window.alert( messages.statusError || 'Could not update the filter set status. Please try again.' );
		} ).finally( function () {
			setStatusSwitchBusy( button, false );
		} );
	} );
}() );

( function () {
	document.querySelectorAll( '[data-kufs-registration-form]' ).forEach( function ( registrationForm ) {
		var phoneField = registrationForm.querySelector( '[data-kufs-registration-phone]' );
		var countryDialMap = {};

		function getRegistrationField( name ) {
			return registrationForm.querySelector( '[name="' + name + '"]' );
		}

		var countryField = getRegistrationField( 'registration_country' );
		var dialField = getRegistrationField( 'registration_phone_dial' );

		try {
			countryDialMap = JSON.parse( registrationForm.getAttribute( 'data-kufs-country-dial-map' ) || '{}' );
		} catch ( error ) {
			countryDialMap = {};
		}

		function syncDialCodeFromCountry() {
			if ( ! countryField || ! dialField ) {
				return;
			}

			var dialCode = countryDialMap[ countryField.value ];
			if ( ! dialCode ) {
				return;
			}

			var hasOption = Array.prototype.some.call( dialField.options, function ( option ) {
				return option.value === dialCode;
			} );

			if ( ! hasOption ) {
				var option = document.createElement( 'option' );
				option.value = dialCode;
				option.textContent = dialCode;
				dialField.appendChild( option );
			}

			dialField.value = dialCode;
			hideFieldError( 'registration_phone' );
		}

		function hideFieldError( fieldName ) {
			var fieldWrap = getRegistrationField( fieldName );
			var error = registrationForm.querySelector( '[data-kufs-field-error="' + fieldName + '"]' );

			if ( fieldWrap && fieldWrap.closest( '.kufs-registration-field' ) ) {
				fieldWrap.closest( '.kufs-registration-field' ).classList.remove( 'is-invalid' );
			}

			if ( error ) {
				error.hidden = true;
			}
		}

		function showFieldError( fieldName ) {
			var fieldWrap = getRegistrationField( fieldName );
			var error = registrationForm.querySelector( '[data-kufs-field-error="' + fieldName + '"]' );

			if ( fieldWrap && fieldWrap.closest( '.kufs-registration-field' ) ) {
				fieldWrap.closest( '.kufs-registration-field' ).classList.add( 'is-invalid' );
			}

			if ( error ) {
				error.hidden = false;
			}
		}

		function isValidEmail( value ) {
			return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( value );
		}

		function isValidWebsite( value ) {
			var trimmed = ( value || '' ).trim();

			if ( '' === trimmed ) {
				return false;
			}

			try {
				var url = new URL( trimmed );
				return 'http:' === url.protocol || 'https:' === url.protocol;
			} catch ( error ) {
				return false;
			}
		}

		function isValidPhone( value ) {
			return /^\d{10}$/.test( ( value || '' ).replace( /\D/g, '' ) );
		}

		function normalizePhoneInput( input ) {
			if ( ! input ) {
				return;
			}

			var digits = input.value.replace( /\D/g, '' ).slice( 0, 10 );
			if ( input.value !== digits ) {
				input.value = digits;
			}
		}

		function validateRegistrationForm() {
			var isValid = true;
			var fields = [
				{ name: 'registration_name', test: function ( value ) { return value.trim() !== ''; } },
				{ name: 'registration_email', test: function ( value ) { return isValidEmail( value.trim() ); } },
				{ name: 'registration_company', test: function ( value ) { return value.trim() !== ''; } },
				{ name: 'registration_website', test: function ( value ) { return isValidWebsite( value ); } },
				{ name: 'registration_country', test: function ( value ) { return value.trim() !== ''; } },
				{ name: 'registration_phone_dial', test: function ( value ) { return value.trim() !== ''; } },
				{ name: 'registration_phone', test: function ( value ) { return isValidPhone( value ); } }
			];

			fields.forEach( function ( field ) {
				var input = getRegistrationField( field.name );
				var value = input ? input.value : '';
				var isRequired = !! ( input && input.hasAttribute( 'data-kufs-registration-required' ) );

				hideFieldError( field.name );

				if ( ! isRequired && '' === value.trim() ) {
					return;
				}

				if ( ! field.test( value ) ) {
					if ( 'registration_phone_dial' === field.name ) {
						showFieldError( 'registration_phone' );
					} else {
						showFieldError( field.name );
					}
					isValid = false;
				}
			} );

			return isValid;
		}

		if ( phoneField ) {
			normalizePhoneInput( phoneField );

			phoneField.addEventListener( 'input', function () {
				normalizePhoneInput( phoneField );
				hideFieldError( 'registration_phone' );
			} );
		}

		registrationForm.querySelectorAll( '[name^="registration_"]' ).forEach( function ( input ) {
			input.addEventListener( 'input', function () {
				if ( input.name ) {
					hideFieldError( input.name );
				}
			} );

			input.addEventListener( 'change', function () {
				if ( 'registration_country' === input.name ) {
					syncDialCodeFromCountry();
					hideFieldError( 'registration_country' );
					return;
				}

				if ( 'registration_phone_dial' === input.name ) {
					hideFieldError( 'registration_phone' );
					return;
				}

				if ( input.name ) {
					hideFieldError( input.name );
				}
			} );
		} );

		registrationForm.addEventListener( 'submit', function ( event ) {
			normalizePhoneInput( phoneField );

			if ( ! validateRegistrationForm() ) {
				event.preventDefault();
				return;
			}

			var submitButton = registrationForm.querySelector( '[data-kufs-registration-submit]' );
			var submitLabel = submitButton ? submitButton.querySelector( '[data-kufs-registration-submit-label]' ) : null;

			if ( submitButton && ! submitButton.disabled ) {
				submitButton.disabled = true;
				submitButton.classList.add( 'is-loading' );

				if ( submitLabel ) {
					submitLabel.textContent = submitButton.getAttribute( 'data-kufs-loading-label' ) || submitLabel.textContent;
				}
			}
		} );
	} );
}() );

( function () {
	var builder = document.querySelector( '[data-kufs-filter-set-builder]' );

	if ( ! builder ) {
		return;
	}

	var defaultIconSet = window.kufsAdmin && window.kufsAdmin.defaultIconSet ? window.kufsAdmin.defaultIconSet : 'engagement-rings';

	function isIconUiType( uiType ) {
		return [ 'icon_pills', 'icon_circles', 'icon_labels' ].indexOf( uiType ) !== -1;
	}

	function uiTypeForcesSingleSelection( uiType ) {
		var singleSelectionTypes = [ 'radio', 'range', 'range_nonlinear', 'sort', 'toggle', 'stepper' ];
return singleSelectionTypes.indexOf( uiType ) !== -1;
	}

	function normalizeIconMatchText( text ) {
		return ' ' + String( text || '' ).toLowerCase().normalize( 'NFD' ).replace( /[\u0300-\u036f]/g, '' ).replace( /[^a-z0-9]+/g, ' ' ).trim() + ' ';
	}

	function iconTextMatches( normalizedText, pattern ) {
		return new RegExp( pattern, 'i' ).test( normalizedText );
	}

	function matchIconNameFromRules( normalizedText, rules ) {
		var iconNames = Object.keys( rules );
		var iconIndex;
		var patternIndex;
		var patterns;

		for ( iconIndex = 0; iconIndex < iconNames.length; iconIndex++ ) {
			patterns = rules[ iconNames[ iconIndex ] ];

			for ( patternIndex = 0; patternIndex < patterns.length; patternIndex++ ) {
				if ( iconTextMatches( normalizedText, patterns[ patternIndex ] ) ) {
					return iconNames[ iconIndex ];
				}
			}
		}

		return '';
	}

	function getIconName( term, index, iconSet ) {
		var value = normalizeIconMatchText( term );
		var metalRules = {
			'white-gold': [ '\\bwhite\\s+gold\\b' ],
			'yellow-gold': [ '\\byellow\\s+gold\\b' ],
			'rose-gold': [ '\\brose\\s+gold\\b', '\\bpink\\s+gold\\b' ],
			platinum: [ '\\bplatinum\\b' ],
			silver: [ '\\bsilver\\b', '\\bsterling\\b' ],
			gold: [ '\\bgold\\b' ],
		};
		var shapeRules = {
			round: [ '\\bround\\b', '\\bbrilliant\\b' ],
			princess: [ '\\bprincess\\b' ],
			cushion: [ '\\bcushion\\b', '\\bcoushion\\b' ],
			emerald: [ '\\bemerald\\b' ],
			oval: [ '\\boval\\b' ],
			pear: [ '\\bpear\\b', '\\bteardrop\\b' ],
			marquise: [ '\\bmarquise\\b', '\\bmarquis\\b' ],
			asscher: [ '\\basscher\\b' ],
			radiant: [ '\\bradiant\\b' ],
			heart: [ '\\bheart\\b' ],
		};
		var packRules = {
			'apparel-section': {
				men: [ '\\bmen\\b', '\\bmale\\b', '\\bmens\\b', '\\bman\\b' ],
				women: [ '\\bwomen\\b', '\\bfemale\\b', '\\bwomens\\b', '\\bwoman\\b', '\\bladies\\b' ],
				unisex: [ '\\bunisex\\b', '\\ball\\s+gender\\b', '\\bgender\\s+neutral\\b' ],
				kids: [ '\\bkids\\b', '\\bchildren\\b', '\\bchild\\b', '\\bboys\\b', '\\bgirls\\b' ],
			},
			'shoe-type': {
				sneakers: [ '\\bsneakers\\b', '\\bsneaker\\b', '\\btrainers\\b' ],
				running: [ '\\brunning\\b', '\\brunner\\b', '\\brun\\b' ],
				formal: [ '\\bformal\\b', '\\bdress\\b', '\\boxford\\b' ],
				sandals: [ '\\bsandals\\b', '\\bsandal\\b', '\\bslides\\b', '\\bslippers\\b' ],
				boots: [ '\\bboots\\b', '\\bboot\\b' ],
			},
			'electronics-core': {
				storage: [ '\\bstorage\\b', '\\bmemory\\b', '\\bssd\\b', '\\bhdd\\b' ],
				processor: [ '\\bprocessor\\b', '\\bcpu\\b', '\\bintel\\b', '\\bryzen\\b' ],
				ram: [ '\\bram\\b' ],
				'screen-size': [ '\\bscreen\\s+size\\b', '\\bdisplay\\b', '\\binch\\b' ],
				battery: [ '\\bbattery\\b', '\\bmah\\b' ],
				warranty: [ '\\bwarranty\\b', '\\bguarantee\\b' ],
			},
			'home-room': {
				'living-room': [ '\\bliving\\s+room\\b', '\\blounge\\b' ],
				bedroom: [ '\\bbedroom\\b', '\\bbed\\s+room\\b' ],
				kitchen: [ '\\bkitchen\\b' ],
				office: [ '\\boffice\\b', '\\bworkspace\\b', '\\bstudy\\b' ],
			},
			'beauty-skin-type': {
				dry: [ '\\bdry\\b' ],
				oily: [ '\\boily\\b', '\\boil\\b' ],
				combination: [ '\\bcombination\\b', '\\bcombo\\b' ],
				sensitive: [ '\\bsensitive\\b' ],
			},
			'food-diet': {
				vegan: [ '\\bvegan\\b', '\\bplant\\s+based\\b' ],
				'gluten-free': [ '\\bgluten\\s+free\\b', '\\bglutenfree\\b' ],
				'sugar-free': [ '\\bsugar\\s+free\\b', '\\bsugarfree\\b', '\\bno\\s+sugar\\b' ],
				keto: [ '\\bketo\\b', '\\bketogenic\\b' ],
			},
			'health-form': {
				tablet: [ '\\btablet\\b', '\\btablets\\b' ],
				capsule: [ '\\bcapsule\\b', '\\bcapsules\\b' ],
				powder: [ '\\bpowder\\b' ],
				liquid: [ '\\bliquid\\b', '\\bdrops\\b', '\\bsyrup\\b' ],
			},
		};
		var packFallbacks = {
			'apparel-section': [ 'men', 'women', 'unisex', 'kids' ],
			'shoe-type': [ 'sneakers', 'running', 'formal', 'sandals', 'boots' ],
			'electronics-core': [ 'storage', 'processor', 'ram', 'screen-size', 'battery', 'warranty' ],
			'home-room': [ 'living-room', 'bedroom', 'kitchen', 'office' ],
			'beauty-skin-type': [ 'dry', 'oily', 'combination', 'sensitive' ],
			'food-diet': [ 'vegan', 'gluten-free', 'sugar-free', 'keto' ],
			'health-form': [ 'tablet', 'capsule', 'powder', 'liquid' ],
		};
		var rules = {
			solitaire: [ '\\bsolitaire\\b' ],
			halo: [ '\\bhalo\\b' ],
			'three-stone': [ '\\bthree\\s+stone\\b', '\\btrilogy\\b' ],
			pave: [ '\\bpave\\b' ],
			vintage: [ '\\bvintage\\b', '\\bantique\\b' ],
			bypass: [ '\\bbypass\\b', '\\btoi\\s+et\\s+moi\\b' ],
			bezel: [ '\\bbezel\\b' ],
			cathedral: [ '\\bcathedral\\b' ],
			floral: [ '\\bfloral\\b', '\\bflower\\b' ],
			nature: [ '\\bnature\\b', '\\bleaf\\b', '\\bleaves\\b', '\\bvine\\b' ],
			'side-stone': [ '\\bside\\s+stone\\b', '\\bside\\s+stones\\b' ],
			'claw-set': [ '\\bclaw\\b', '\\bprong\\b' ],
			'single-row': [ '\\bsingle\\s+row\\b' ],
			'multi-row': [ '\\bmulti\\s+row\\b', '\\bdouble\\s+row\\b' ],
			accents: [ '\\baccent\\b', '\\baccents\\b' ],
			fancy: [ '\\bfancy\\b' ],
		};
		var activeRules = packRules[ iconSet ] || ( iconSet === 'metals' ? metalRules : ( iconSet === 'diamond-shapes' ? shapeRules : rules ) );
		var fallbacks = packFallbacks[ iconSet ] || ( iconSet === 'metals'
			? [ 'white-gold', 'yellow-gold', 'rose-gold', 'platinum', 'silver', 'gold', 'metal' ]
			: ( iconSet === 'diamond-shapes'
				? [ 'round', 'princess', 'cushion', 'emerald', 'oval', 'pear', 'marquise', 'asscher', 'radiant', 'heart' ]
				: [ 'solitaire', 'halo', 'three-stone', 'pave', 'vintage', 'bypass', 'bezel', 'cathedral', 'floral', 'nature', 'side-stone', 'claw-set', 'single-row', 'multi-row', 'accents', 'fancy' ] ) );
		var match = matchIconNameFromRules( value, activeRules );

		return match || fallbacks[ index % fallbacks.length ];
	}

	function getIconUrl( iconSet, iconName ) {
		var packs = window.kufsAdmin && window.kufsAdmin.iconPacks ? window.kufsAdmin.iconPacks : {};
		var baseUrl = window.kufsAdmin && window.kufsAdmin.iconBaseUrl ? window.kufsAdmin.iconBaseUrl : '';
		var safeSet = /^[a-z0-9_-]+$/.test( iconSet ) ? iconSet : defaultIconSet;
		var safeIcon = String( iconName || '' );
		var parts;

		if ( safeIcon.indexOf( '/' ) !== -1 ) {
			parts = safeIcon.split( '/' );
			safeSet = /^[a-z0-9_-]+$/.test( parts[ 0 ] ) ? parts[ 0 ] : safeSet;
			safeIcon = parts[ 1 ] || '';
		}

		if ( packs[ safeSet ] && packs[ safeSet ].icons && packs[ safeSet ].icons[ safeIcon ] && packs[ safeSet ].icons[ safeIcon ].url ) {
			return packs[ safeSet ].icons[ safeIcon ].url;
		}

		if ( packs[ safeSet ] && packs[ safeSet ].icons ) {
			var firstIconKey = Object.keys( packs[ safeSet ].icons )[ 0 ];

			if ( firstIconKey && packs[ safeSet ].icons[ firstIconKey ].url ) {
				return packs[ safeSet ].icons[ firstIconKey ].url;
			}
		}

		if ( packs[ defaultIconSet ] && packs[ defaultIconSet ].icons ) {
			var defaultIconKey = Object.keys( packs[ defaultIconSet ].icons )[ 0 ];

			if ( defaultIconKey && packs[ defaultIconSet ].icons[ defaultIconKey ].url ) {
				return packs[ defaultIconSet ].icons[ defaultIconKey ].url;
			}
		}

		return baseUrl + defaultIconSet + '/solitaire.svg';
	}

	function getIconReferenceUrl( iconReference, fallbackSet ) {
		var reference = String( iconReference || '' );
		var parts;

		if ( reference.indexOf( '/' ) === -1 ) {
			return getIconUrl( fallbackSet || defaultIconSet, reference );
		}

		parts = reference.split( '/' );
		return getIconUrl( parts[ 0 ] || fallbackSet || defaultIconSet, parts[ 1 ] || '' );
	}

	function createIconPreviewButton( term, index, showLabel, iconSet, isActive, iconOverride ) {
		var button = document.createElement( 'button' );
		var circle = document.createElement( 'span' );
		var image = document.createElement( 'img' );
		var safeSet = /^[a-z0-9_-]+$/.test( iconSet ) ? iconSet : defaultIconSet;
		var iconName = iconOverride || getIconName( term, index, safeSet );

		button.type = 'button';
		button.className = isActive ? 'is-active' : '';
		button.setAttribute( 'aria-label', term );
		button.title = term;
		circle.className = 'kufs-icon-preview__circle';
		image.src = getIconReferenceUrl( iconName, safeSet );
		image.alt = '';
		image.decoding = 'async';
		image.draggable = false;
		circle.appendChild( image );
		button.appendChild( circle );

		if ( showLabel ) {
			var label = document.createElement( 'span' );
			label.className = 'kufs-icon-preview__label';
			label.textContent = term;
			button.appendChild( label );
		}

		return button;
	}

	function getFilterKey( element, attr ) {
		return element ? element.getAttribute( attr ) || '' : '';
	}

	function getPreviewTerms( panel ) {
		try {
			return JSON.parse( panel.getAttribute( 'data-kufs-preview-terms' ) || '[]' );
		} catch ( error ) {
			return [];
		}
	}

	function getRangeValues( filterKey ) {
		var minInput = builder.querySelector( '[data-kufs-range-min="' + filterKey + '"]' );
		var maxInput = builder.querySelector( '[data-kufs-range-max="' + filterKey + '"]' );
		var min = minInput ? Number( minInput.value || minInput.defaultValue || 0 ) : 0;
		var max = maxInput ? Number( maxInput.value || maxInput.defaultValue || 100 ) : 100;

		if ( max <= min ) {
			max = min + 100;
		}

		return { min: min, max: max };
	}

	function formatRangeValue( filterKey, value ) {
		if ( filterKey === 'price' ) {
			return '$' + Number( value ).toLocaleString();
		}

		return String( value );
	}

		function getSelectionMode( filterKey, uiType ) {
		var select = builder.querySelector( '[data-kufs-selection-mode-select="' + filterKey + '"]' );
		var mode = select ? select.value : 'multiple';

		if ( uiTypeForcesSingleSelection( uiType ) ) {
			return 'single';
		}

			return mode === 'single' ? 'single' : 'multiple';
		}

		function getIconSet( filterKey ) {
			var select = builder.querySelector( '[data-kufs-icon-set-select="' + filterKey + '"]' );
			return select ? select.value : defaultIconSet;
		}

		function getTermKey( term ) {
			return String( term || '' ).toLowerCase().trim().replace( /[^a-z0-9]+/g, '-' ).replace( /^-+|-+$/g, '' );
		}

		function slugifyOptionValue( value ) {
			return getTermKey( value );
		}

		function normalizeTermOption( option ) {
			var label = '';
			var value = '';
			var sourceValue = '';

			if ( typeof option === 'string' ) {
				label = option.trim();
				value = slugifyOptionValue( label );
				sourceValue = value;
			} else if ( option && typeof option === 'object' ) {
				label = String( option.label || option.name || option.value || '' ).trim();
				value = String( option.value || option.slug || '' ).trim();
				sourceValue = String( option.source_value || option.sourceValue || option.slug || value || '' ).trim();
			}

			if ( ! label ) {
				return null;
			}

			value = value || slugifyOptionValue( label );
			sourceValue = sourceValue || value;

			return {
				label: label,
				value: value,
				sourceValue: sourceValue
			};
		}

		function normalizeTermOptions( options ) {
			var normalized = [];
			var seen = {};

			if ( ! Array.isArray( options ) ) {
				return normalized;
			}

			options.forEach( function ( option ) {
				var normalizedOption = normalizeTermOption( option );
				var key;

				if ( ! normalizedOption ) {
					return;
				}

				key = normalizedOption.sourceValue + '|' + normalizedOption.value;

				if ( seen[ key ] ) {
					return;
				}

				normalized.push( normalizedOption );
				seen[ key ] = true;
			} );

			return normalized;
		}

		function getTermOptionRows( filterKey ) {
			return Array.prototype.slice.call( builder.querySelectorAll( '[data-kufs-term-option-list="' + filterKey + '"] [data-kufs-term-option-row]' ) );
		}

		function enableSourceTermCreation( filterKey ) {
			var sourceTypeInput = builder.querySelector( '[data-kufs-source-type-input="' + filterKey + '"]' );
			var sourceType = sourceTypeInput ? sourceTypeInput.value : '';

			if ( [ 'attribute', 'taxonomy' ].indexOf( sourceType ) === -1 ) {
				return;
			}

			builder.querySelectorAll( 'input[name="items[' + filterKey + '][create_source_terms]"]' ).forEach( function ( input ) {
				input.checked = true;
			} );
		}

		function getTermOptionsFromRows( filterKey ) {
			return normalizeTermOptions( getTermOptionRows( filterKey ).map( function ( row ) {
				var labelInput = row.querySelector( '[data-kufs-term-option-label]' );
				var valueInput = row.querySelector( '[data-kufs-term-option-value]' );
				var sourceInput = row.querySelector( '[data-kufs-term-option-source-value]' );

				return normalizeTermOption( {
					label: labelInput ? labelInput.value : '',
					value: valueInput ? valueInput.value : '',
					sourceValue: sourceInput ? sourceInput.value : ''
				} );
			} ).filter( Boolean ) );
		}

		function syncTermOptionIndexes( filterKey ) {
			builder.querySelectorAll( '[data-kufs-term-option-list="' + filterKey + '"]' ).forEach( function ( list ) {
				Array.prototype.slice.call( list.querySelectorAll( '[data-kufs-term-option-row]' ) ).forEach( function ( row, index ) {
					row.querySelectorAll( '[data-kufs-term-option-label], [data-kufs-term-option-value], [data-kufs-term-option-source-value]' ).forEach( function ( input ) {
						var suffix = input.hasAttribute( 'data-kufs-term-option-label' ) ? 'label' : ( input.hasAttribute( 'data-kufs-term-option-value' ) ? 'value' : 'source_value' );
						input.name = 'items[' + filterKey + '][term_options][' + index + '][' + suffix + ']';
					} );
				} );
			} );
		}

		function syncTermOptionTextarea( filterKey ) {
			var textarea = builder.querySelector( '[data-kufs-term-values="' + filterKey + '"]' );
			var labels = getTermOptionsFromRows( filterKey ).map( function ( option ) {
				return option.label;
			} );

			if ( textarea ) {
				textarea.value = labels.join( "\n" );
			}

			setPreviewTerms( filterKey, labels );
		}

		function refreshTermOptionRow( row, filterKey ) {
			var labelInput = row.querySelector( '[data-kufs-term-option-label]' );
			var valueInput = row.querySelector( '[data-kufs-term-option-value]' );
			var labelText = row.querySelector( '[data-kufs-term-option-label-text]' );
			var valueText = row.querySelector( '[data-kufs-term-option-value-text]' );
			var orderInput = row.querySelector( '[data-kufs-term-option-order-input]' );
			var iconOverrideInput = row.querySelector( '[data-kufs-icon-override-input]' );
			var label = labelInput ? labelInput.value.trim() : '';
			var value = valueInput ? valueInput.value.trim() : '';

			if ( labelText ) {
				labelText.textContent = label || kufsText( 'uiUntitledItem', 'Untitled item' );
			}

			if ( valueText ) {
				valueText.textContent = value || slugifyOptionValue( label ) || 'value';
			}

			if ( orderInput ) {
				orderInput.value = label || orderInput.value;
			}

			if ( iconOverrideInput && filterKey ) {
				iconOverrideInput.name = 'items[' + filterKey + '][icon_overrides][' + getTermKey( label ) + ']';
			}
}

		function createTermOptionRow( filterKey, option, isNewOption ) {
			var normalizedOption = normalizeTermOption( option ) || { label: kufsText( 'uiNewItem', 'New item' ), value: 'new-item', sourceValue: 'new-item' };
			var row = document.createElement( 'div' );
			var summary = document.createElement( 'div' );
			var handle = document.createElement( 'button' );
			var handleIcon = document.createElement( 'span' );
			var copy = document.createElement( 'div' );
			var labelText = document.createElement( 'strong' );
			var valueText = document.createElement( 'code' );
			var actions = document.createElement( 'div' );
			var edit = document.createElement( 'button' );
			var remove = document.createElement( 'button' );
			var orderInput = document.createElement( 'input' );
			var panel = document.createElement( 'div' );
			var labelField = document.createElement( 'label' );
			var labelSpan = document.createElement( 'span' );
			var labelInput = document.createElement( 'input' );
			var valueField = document.createElement( 'label' );
			var valueSpan = document.createElement( 'span' );
			var valueInput = document.createElement( 'input' );
			var sourceInput = document.createElement( 'input' );
			var iconField = document.createElement( 'div' );
			var iconLabel = document.createElement( 'span' );
			var iconPicker = document.createElement( 'div' );
			var iconPreview = document.createElement( 'span' );
			var iconImage = document.createElement( 'img' );
			var iconOverrideInput = document.createElement( 'input' );
			var iconTrigger = document.createElement( 'button' );
			var iconTriggerLabel = document.createElement( 'span' );
			var currentUiSelect = builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' );
			var currentIconSet = getIconSet( filterKey );
			var currentIconName = getIconName( normalizedOption.label, getTermOptionRows( filterKey ).length, currentIconSet );

			row.className = 'kufs-term-editor-row';
			row.setAttribute( 'data-kufs-term-option-row', '' );
			if ( isNewOption ) {
				row.setAttribute( 'data-kufs-new-term-option', '1' );
			}
			summary.className = 'kufs-term-editor-row__summary';
			handle.type = 'button';
			handle.className = 'kufs-card-control kufs-term-editor-row__handle';
			handle.setAttribute( 'data-kufs-term-option-drag-handle', '' );
			handle.setAttribute( 'aria-label', kufsText( 'uiDragItemToReorder', 'Drag item to reorder' ) );
			handleIcon.className = 'kufs-ui-icon';
			handleIcon.setAttribute( 'aria-hidden', 'true' );
			handleIcon.innerHTML = '<svg viewBox="0 0 20 20" focusable="false"><path d="M7 5h.01M13 5h.01M7 10h.01M13 10h.01M7 15h.01M13 15h.01" /></svg>';
			handle.appendChild( handleIcon );
			copy.className = 'kufs-term-editor-row__copy';
			labelText.setAttribute( 'data-kufs-term-option-label-text', '' );
			labelText.textContent = normalizedOption.label;
			valueText.setAttribute( 'data-kufs-term-option-value-text', '' );
			valueText.textContent = normalizedOption.value;
			actions.className = 'kufs-term-editor-row__actions';

			edit.type = 'button';
			edit.className = 'kufs-icon-button';
			edit.setAttribute( 'data-kufs-edit-term-option', '' );
			edit.setAttribute( 'aria-label', kufsText( 'uiEditItemLabelAndValue', 'Edit item label and value' ) );
			edit.innerHTML = '<span class="dashicons dashicons-edit" aria-hidden="true"></span>';

			remove.type = 'button';
			remove.className = 'kufs-icon-button';
			remove.setAttribute( 'data-kufs-remove-term-option', '' );
			remove.setAttribute( 'aria-label', kufsText( 'uiRemoveItem', 'Remove item' ) );
			remove.innerHTML = '<span class="dashicons dashicons-no-alt" aria-hidden="true"></span>';

			panel.className = 'kufs-term-editor-row__panel is-hidden';
			panel.setAttribute( 'data-kufs-term-option-panel', '' );

			labelSpan.textContent = kufsText( 'uiLabel', 'Label' );
			labelInput.type = 'text';
			labelInput.value = normalizedOption.label;
			labelInput.setAttribute( 'data-kufs-term-option-label', '' );
			labelField.appendChild( labelSpan );
			labelField.appendChild( labelInput );

			valueSpan.textContent = kufsText( 'uiValueSlug', 'Value / slug' );
			valueInput.type = 'text';
			valueInput.value = normalizedOption.value;
			valueInput.setAttribute( 'data-kufs-term-option-value', '' );
			valueField.appendChild( valueSpan );
			valueField.appendChild( valueInput );

			sourceInput.type = 'hidden';
			sourceInput.value = normalizedOption.sourceValue;
			sourceInput.setAttribute( 'data-kufs-term-option-source-value', '' );

			iconField.className = 'kufs-term-editor-row__icon-field' + ( isIconUiType( currentUiSelect ? currentUiSelect.value : 'checkbox' ) ? '' : ' is-hidden' );
			iconField.setAttribute( 'data-kufs-term-option-icon-field', '' );
			iconLabel.textContent = kufsText( 'uiIcon', 'Icon' );
			iconPicker.className = 'kufs-term-editor-row__icon-picker';
			iconPreview.className = 'kufs-icon-term-row__preview';
			iconPreview.setAttribute( 'data-kufs-icon-row-preview', '' );
			iconImage.src = getIconReferenceUrl( currentIconName, currentIconSet );
			iconImage.alt = '';
			iconImage.decoding = 'async';
			iconPreview.appendChild( iconImage );
			iconOverrideInput.type = 'hidden';
			iconOverrideInput.name = 'items[' + filterKey + '][icon_overrides][' + getTermKey( normalizedOption.label ) + ']';
			iconOverrideInput.value = '';
			iconOverrideInput.setAttribute( 'data-kufs-icon-override-input', '' );
			iconTrigger.type = 'button';
			iconTrigger.className = 'button kufs-icon-gallery-trigger';
			iconTrigger.setAttribute( 'data-kufs-open-icon-gallery', '' );
			iconTriggerLabel.setAttribute( 'data-kufs-icon-choice-label', '' );
			iconTriggerLabel.textContent = kufsText( 'uiAutoMatch', 'Auto match' );
			iconTrigger.appendChild( iconTriggerLabel );
			iconPicker.appendChild( iconPreview );
			iconPicker.appendChild( iconOverrideInput );
			iconPicker.appendChild( iconTrigger );
			iconField.appendChild( iconLabel );
			iconField.appendChild( iconPicker );

			orderInput.type = 'hidden';
			orderInput.name = 'items[' + filterKey + '][term_order][]';
			orderInput.value = normalizedOption.label;
			orderInput.setAttribute( 'data-kufs-term-option-order-input', '' );
copy.appendChild( labelText );
			copy.appendChild( valueText );
			actions.appendChild( edit );
			actions.appendChild( remove );
			summary.appendChild( handle );
			summary.appendChild( copy );
			summary.appendChild( actions );
			panel.appendChild( labelField );
			panel.appendChild( valueField );
			panel.appendChild( iconField );
panel.appendChild( sourceInput );
			row.appendChild( summary );
			row.appendChild( orderInput );
			row.appendChild( panel );

			syncTermOptionIndexes( filterKey );

			return row;
		}

		function setTermOptions( filterKey, options ) {
			var lists = builder.querySelectorAll( '[data-kufs-term-option-list="' + filterKey + '"]' );
			var normalizedOptions = normalizeTermOptions( options );

			if ( ! lists.length ) {
				return;
			}

			lists.forEach( function ( list ) {
				var addRow = list.querySelector( '[data-kufs-term-option-add-row]' );

				list.querySelectorAll( '[data-kufs-term-option-row]' ).forEach( function ( row ) {
					row.remove();
				} );

				normalizedOptions.forEach( function ( option ) {
					var row = createTermOptionRow( filterKey, option );

					if ( addRow ) {
						list.insertBefore( row, addRow );
					} else {
						list.appendChild( row );
					}
				} );
			} );

			syncTermOptionIndexes( filterKey );
			syncTermOptionTextarea( filterKey );
		}

		function getIconOverrideMap( filterKey ) {
			var map = {};

			builder.querySelectorAll( '[data-kufs-term-option-list="' + filterKey + '"] [data-kufs-icon-override-input]' ).forEach( function ( input ) {
				var row = input.closest( '[data-kufs-term-option-row]' );
				var labelText = row ? row.querySelector( '[data-kufs-term-option-label-text]' ) : null;
				var term = labelText ? labelText.textContent : '';
				var key = getTermKey( term );

				if ( key && input.value ) {
					map[ key ] = input.value;
				}
			} );

			return map;
		}

		function getTermIconReference( filterKey, term, index ) {
			var override = getIconOverrideMap( filterKey )[ getTermKey( term ) ];
			return override || getIconName( term, index, getIconSet( filterKey ) );
		}

	function updateRangePreview( preview, filterKey ) {
		var minInput = preview ? preview.querySelector( '[data-kufs-preview-range="min"]' ) : null;
		var maxInput = preview ? preview.querySelector( '[data-kufs-preview-range="max"]' ) : null;
		var minLabel = preview ? preview.querySelector( '[data-kufs-range-min-label]' ) : null;
		var maxLabel = preview ? preview.querySelector( '[data-kufs-range-max-label]' ) : null;
		var track = preview ? preview.querySelector( '.kufs-range-preview__track' ) : null;
		var floor = minInput ? Number( minInput.min || 0 ) : 0;
		var ceiling = maxInput ? Number( maxInput.max || 100 ) : 100;
		var low = minInput ? Number( minInput.value || floor ) : floor;
		var high = maxInput ? Number( maxInput.value || ceiling ) : ceiling;
		var span = Math.max( 1, ceiling - floor );

		if ( ! minInput || ! maxInput ) {
			return;
		}

		if ( low > high ) {
			if ( document.activeElement === minInput ) {
				high = low;
			} else {
				low = high;
			}
		}

		minInput.value = String( low );
		maxInput.value = String( high );

		if ( minLabel ) {
			minLabel.textContent = formatRangeValue( filterKey, low );
		}

		if ( maxLabel ) {
			maxLabel.textContent = formatRangeValue( filterKey, high );
		}

		if ( track ) {
			track.style.setProperty( '--kufs-range-start', Math.max( 0, Math.min( 100, ( ( low - floor ) / span ) * 100 ) ) + '%' );
			track.style.setProperty( '--kufs-range-end', Math.max( 0, Math.min( 100, ( ( high - floor ) / span ) * 100 ) ) + '%' );
		}
	}

	function updateStepperPreview( preview ) {
		var minInput = preview ? preview.querySelector( '[data-kufs-stepper-preview-range="min"]' ) : null;
		var maxInput = preview ? preview.querySelector( '[data-kufs-stepper-preview-range="max"]' ) : null;
		var segments = preview ? preview.querySelectorAll( '[data-kufs-stepper-preview-segment-index]' ) : [];
		var labels = preview ? preview.querySelectorAll( '[data-kufs-stepper-preview-label-index]' ) : [];
		var maxIndex = maxInput ? Number( maxInput.max || 0 ) : 0;
		var low;
		var high;

		if ( ! minInput || ! maxInput ) {
			return;
		}

		low = Number( minInput.value || 0 );
		high = Number( maxInput.value || maxIndex );

		if ( low > high ) {
			if ( document.activeElement === minInput ) {
				high = low;
			} else {
				low = high;
			}
		}

		minInput.value = String( low );
		maxInput.value = String( high );

		segments.forEach( function ( segment ) {
			var index = Number( segment.getAttribute( 'data-kufs-stepper-preview-segment-index' ) );
			segment.classList.toggle( 'is-active', index >= low && index < high );
		} );

		labels.forEach( function ( label ) {
			var index = Number( label.getAttribute( 'data-kufs-stepper-preview-label-index' ) );
			label.classList.toggle( 'is-active', index >= low && index < high );
		} );
	}

	function renderPreviewControl( panel, uiType ) {
		var body = panel.querySelector( '.kufs-filter-preview-panel__body, .kufs-sidebar-preview__body' );
		var terms = getPreviewTerms( panel );
		var filterKey = panel.getAttribute( 'data-kufs-preview-filter' ) || panel.getAttribute( 'data-kufs-sidebar-preview-filter' ) || '';
		var selectionMode = getSelectionMode( filterKey, uiType );

		if ( ! body ) {
			return;
		}
if ( terms.length === 0 ) {
			terms = [ kufsText( 'uiOption1', 'Option 1' ), kufsText( 'uiOption2', 'Option 2' ), kufsText( 'uiOption3', 'Option 3' ) ];
		}

		if ( uiType === 'range' || uiType === 'range_nonlinear' ) {
			var range = getRangeValues( filterKey );
			var rangeWrap = document.createElement( 'div' );
			var values = document.createElement( 'div' );
			var minLabel = document.createElement( 'span' );
			var maxLabel = document.createElement( 'span' );
			var track = document.createElement( 'div' );
			var active = document.createElement( 'span' );
			var minRangeInput = document.createElement( 'input' );
			var maxRangeInput = document.createElement( 'input' );

			rangeWrap.className = 'kufs-range-preview';
			values.className = 'kufs-range-preview__values';
			track.className = 'kufs-range-preview__track';
			track.style.setProperty( '--kufs-range-start', '0%' );
			track.style.setProperty( '--kufs-range-end', '100%' );
			minLabel.setAttribute( 'data-kufs-range-min-label', '' );
			maxLabel.setAttribute( 'data-kufs-range-max-label', '' );
			minLabel.textContent = formatRangeValue( filterKey, range.min );
			maxLabel.textContent = formatRangeValue( filterKey, range.max );
			minRangeInput.type = 'range';
			minRangeInput.min = String( range.min );
			minRangeInput.max = String( range.max );
			minRangeInput.value = String( range.min );
			minRangeInput.setAttribute( 'data-kufs-preview-range', 'min' );
			minRangeInput.setAttribute( 'aria-label', kufsText( 'uiPreviewMinimumRangeValue', 'Preview minimum range value' ) );
			maxRangeInput.type = 'range';
			maxRangeInput.min = String( range.min );
			maxRangeInput.max = String( range.max );
			maxRangeInput.value = String( range.max );
			maxRangeInput.setAttribute( 'data-kufs-preview-range', 'max' );
			maxRangeInput.setAttribute( 'aria-label', kufsText( 'uiPreviewMaximumRangeValue', 'Preview maximum range value' ) );
			values.appendChild( minLabel );
			values.appendChild( maxLabel );
			track.appendChild( active );
			track.appendChild( minRangeInput );
			track.appendChild( maxRangeInput );
			rangeWrap.appendChild( values );
			rangeWrap.appendChild( track );
			body.replaceChildren( rangeWrap );
			return;
		}

		if ( uiType === 'stepper' ) {
			var stepTerms = terms.length >= 2 ? terms : [ kufsText( 'uiStep1', 'Step 1' ), kufsText( 'uiStep2', 'Step 2' ) ];
			var stepMaxIndex = stepTerms.length;
			var stepperWrap = document.createElement( 'div' );
			var stepperTrack = document.createElement( 'div' );
			var stepperMinInput = document.createElement( 'input' );
			var stepperMaxInput = document.createElement( 'input' );
			var stepperLabels = document.createElement( 'div' );

			stepperWrap.className = 'kufs-stepper-preview';
			stepperTrack.className = 'kufs-stepper-preview__track';
			stepperMinInput.type = 'range';
			stepperMinInput.min = '0';
			stepperMinInput.max = String( stepMaxIndex );
			stepperMinInput.step = '1';
			stepperMinInput.value = '0';
			stepperMinInput.setAttribute( 'data-kufs-stepper-preview-range', 'min' );
			stepperMinInput.setAttribute( 'aria-label', kufsText( 'uiPreviewMinimumStep', 'Preview minimum step' ) );
			stepperMaxInput.type = 'range';
			stepperMaxInput.min = '0';
			stepperMaxInput.max = String( stepMaxIndex );
			stepperMaxInput.step = '1';
			stepperMaxInput.value = String( stepMaxIndex );
			stepperMaxInput.setAttribute( 'data-kufs-stepper-preview-range', 'max' );
			stepperMaxInput.setAttribute( 'aria-label', kufsText( 'uiPreviewMaximumStep', 'Preview maximum step' ) );
			for ( var segmentIndex = 0; segmentIndex < stepMaxIndex; segmentIndex++ ) {
				var segment = document.createElement( 'span' );
				segment.className = 'kufs-stepper-preview__segment is-active';
				segment.setAttribute( 'data-kufs-stepper-preview-segment-index', String( segmentIndex ) );
				stepperTrack.appendChild( segment );
			}
			stepperTrack.appendChild( stepperMinInput );
			stepperTrack.appendChild( stepperMaxInput );
			stepperLabels.className = 'kufs-stepper-preview__labels';
			stepTerms.forEach( function ( term, index ) {
				var label = document.createElement( 'span' );
				label.className = 'kufs-stepper-preview__label is-active';
				label.setAttribute( 'data-kufs-stepper-preview-label-index', String( index ) );
				label.textContent = term;
				stepperLabels.appendChild( label );
			} );
			stepperWrap.appendChild( stepperTrack );
			stepperWrap.appendChild( stepperLabels );
			body.replaceChildren( stepperWrap );
			return;
		}
if ( uiType === 'select' || uiType === 'sort' ) {
			var select = document.createElement( 'select' );

			select.className = 'kufs-preview-select';

			if ( uiType === 'select' && selectionMode === 'multiple' ) {
				select.multiple = true;
				select.size = Math.min( 5, Math.max( 3, terms.length ) );
			} else {
				var placeholder = document.createElement( 'option' );
				placeholder.textContent = uiType === 'sort' ? kufsText( 'uiBestMatch', 'Best match' ) : kufsText( 'uiSelectAnOption', 'Select an option' );
				select.appendChild( placeholder );
			}

			terms.forEach( function ( term, index ) {
				var option = document.createElement( 'option' );
				option.textContent = term;
				option.selected = selectionMode === 'multiple' && index < 2;
				select.appendChild( option );
			} );

			body.replaceChildren( select );
			return;
		}
if ( isIconUiType( uiType ) ) {
				var iconWrap = document.createElement( 'div' );
				var showIconLabels = uiType !== 'icon_circles';

				iconWrap.className = 'kufs-icon-preview' + ( showIconLabels ? ' kufs-icon-preview--labels' : '' );
				iconWrap.setAttribute( 'data-kufs-selection-mode', selectionMode );
terms.slice( 0, 6 ).forEach( function ( term, index ) {
					var isActive = selectionMode === 'multiple' ? index < 2 : index === 0;
					iconWrap.appendChild( createIconPreviewButton( term, index, showIconLabels, getIconSet( filterKey ), isActive, getTermIconReference( filterKey, term, index ) ) );
				} );
				body.replaceChildren( iconWrap );
				return;
			}

			if ( uiType === 'pills' ) {
				var pillWrap = document.createElement( 'div' );

				pillWrap.className = 'kufs-pill-preview';
			pillWrap.setAttribute( 'data-kufs-selection-mode', selectionMode );

			terms.slice( 0, 5 ).forEach( function ( term, index ) {
				var pill = document.createElement( 'button' );

				pill.type = 'button';

				if ( selectionMode === 'multiple' ? index < 2 : index === 0 ) {
					pill.className = 'is-active';
				}

					pill.appendChild( document.createTextNode( term ) );
				pillWrap.appendChild( pill );
			} );

			body.replaceChildren( pillWrap );
			return;
		}

		if ( uiType === 'toggle' ) {
			var toggleWrap = document.createElement( 'button' );
			var toggleSwitch = document.createElement( 'span' );
			var knob = document.createElement( 'i' );
			var toggleText = document.createElement( 'span' );

			toggleWrap.type = 'button';
			toggleWrap.className = 'kufs-toggle-preview is-on';
			toggleWrap.setAttribute( 'aria-pressed', 'true' );
			toggleSwitch.className = 'kufs-toggle-preview__switch';
			toggleText.textContent = terms[ 0 ] || kufsText( 'uiEnabled', 'Enabled' );
			toggleSwitch.appendChild( knob );
			toggleWrap.appendChild( toggleSwitch );
			toggleWrap.appendChild( toggleText );
			body.replaceChildren( toggleWrap );
			return;
		}

		var list = document.createElement( 'div' );
		list.className = 'kufs-preview-options';

		terms.forEach( function ( term, index ) {
			var label = document.createElement( 'label' );
			var input = document.createElement( 'input' );
			var span = document.createElement( 'span' );

			input.type = selectionMode === 'single' ? 'radio' : 'checkbox';
			input.name = 'kufs-preview-' + filterKey;
			input.checked = selectionMode === 'multiple' ? index < 2 : index === 0;
			span.textContent = term;
			label.appendChild( input );
			label.appendChild( span );
			list.appendChild( label );
		} );

		body.replaceChildren( list );
	}

	function setPreviewTerms( filterKey, terms ) {
		var encoded = JSON.stringify( terms.length ? terms : [ kufsText( 'uiOption1', 'Option 1' ), kufsText( 'uiOption2', 'Option 2' ), kufsText( 'uiOption3', 'Option 3' ) ] );
		var uiSelect = builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' );
		var uiType = uiSelect ? uiSelect.value : 'checkbox';

		builder.querySelectorAll( '[data-kufs-preview-filter="' + filterKey + '"], [data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( panel ) {
			panel.setAttribute( 'data-kufs-preview-terms', encoded );
			renderPreviewControl( panel, uiType );
		} );
}
function refreshFilterUiType( filterKey, uiType ) {
		var selectedUiType = constrainUiTypeForFilter( filterKey, uiType || 'checkbox' );
		var selectedOption = null;
		var rangeEditor = builder.querySelector( '[data-kufs-range-editor="' + filterKey + '"]' );
		var termEditor = builder.querySelector( '[data-kufs-term-editor="' + filterKey + '"]' );
		var curveStrengthField = builder.querySelector( '[data-kufs-curve-strength-field="' + filterKey + '"]' );

		builder.querySelectorAll( '[data-kufs-ui-select="' + filterKey + '"]' ).forEach( function ( select ) {
			if ( ! selectedOption && select.options[ select.selectedIndex ] ) {
				selectedOption = select.options[ select.selectedIndex ];
			}
		} );

		if ( uiTypeForcesSingleSelection( selectedUiType ) ) {
			builder.querySelectorAll( '[data-kufs-selection-mode-select="' + filterKey + '"]' ).forEach( function ( selectionSelect ) {
				selectionSelect.value = 'single';
			} );
		}

		builder.querySelectorAll( '[data-kufs-set-filter="' + filterKey + '"] [data-kufs-ui-label], [data-kufs-library-item="' + filterKey + '"] [data-kufs-library-ui]' ).forEach( function ( target ) {
			target.textContent = selectedOption ? selectedOption.text : selectedUiType;
		} );

		if ( rangeEditor ) {
			rangeEditor.classList.toggle( 'is-hidden', [ 'range', 'range_nonlinear' ].indexOf( selectedUiType ) === -1 );
		}

		if ( termEditor ) {
			termEditor.classList.toggle( 'is-hidden', [ 'range', 'range_nonlinear', 'search' ].indexOf( selectedUiType ) !== -1 );
		}

		if ( curveStrengthField ) {
			curveStrengthField.classList.toggle( 'is-hidden', selectedUiType !== 'range_nonlinear' );
		}
builder.querySelectorAll( '[data-kufs-icon-set-field="' + filterKey + '"]' ).forEach( function ( field ) {
			field.classList.toggle( 'is-hidden', ! isIconUiType( selectedUiType ) );
		} );
builder.querySelectorAll( '[data-kufs-selection-mode-field="' + filterKey + '"]' ).forEach( function ( field ) {
			field.classList.toggle( 'is-hidden', uiTypeForcesSingleSelection( selectedUiType ) );
		} );

		builder.querySelectorAll( '[data-kufs-term-option-list="' + filterKey + '"] [data-kufs-term-option-icon-field]' ).forEach( function ( field ) {
			var showIcons = isIconUiType( selectedUiType );

			field.classList.toggle( 'is-hidden', ! showIcons );

			if ( showIcons ) {
				refreshTermOptionIconPreview( field, filterKey );
			}
		} );

		builder.querySelectorAll( '[data-kufs-preview-filter="' + filterKey + '"], [data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( panel ) {
			renderPreviewControl( panel, selectedUiType );
		} );
	}

	function getIconLabel( iconReference ) {
		var parts = String( iconReference || '' ).split( '/' );
		var iconKey = parts.length > 1 ? parts[ 1 ] : parts[ 0 ];

		return iconKey ? iconKey.replace( /[-_]+/g, ' ' ).replace( /\b\w/g, function ( character ) {
			return character.toUpperCase();
		} ) : kufsText( 'uiAutoMatch', 'Auto match' );
	}

	function ensureIconGalleryModal() {
		var existing = document.querySelector( '[data-kufs-icon-gallery-modal]' );

		if ( existing ) {
			bindIconGalleryModalActions( existing );
			return existing;
		}

		var modal = document.createElement( 'div' );
		var overlay = document.createElement( 'button' );
		var dialog = document.createElement( 'div' );
		var head = document.createElement( 'div' );
		var title = document.createElement( 'h3' );
		var close = document.createElement( 'button' );
		var body = document.createElement( 'div' );
		var grid = document.createElement( 'div' );
		var foot = document.createElement( 'div' );
		var cancel = document.createElement( 'button' );
		var ok = document.createElement( 'button' );

		modal.className = 'kufs-modal kufs-icon-gallery-modal is-hidden';
		modal.setAttribute( 'data-kufs-icon-gallery-modal', '' );
		modal.setAttribute( 'aria-hidden', 'true' );
		overlay.type = 'button';
		overlay.className = 'kufs-modal__overlay';
		overlay.setAttribute( 'data-kufs-close-icon-gallery', '' );
		dialog.className = 'kufs-modal__dialog';
		dialog.setAttribute( 'role', 'dialog' );
		dialog.setAttribute( 'aria-modal', 'true' );
		head.className = 'kufs-modal__head';
		title.textContent = kufsText( 'uiChooseIcon', 'Choose icon' );
		close.type = 'button';
		close.className = 'kufs-modal__close kufs-icon-gallery-close';
		close.setAttribute( 'data-kufs-close-icon-gallery', '' );
		close.setAttribute( 'aria-label', kufsText( 'uiCloseIconGallery', 'Close icon gallery' ) );
		close.innerHTML = '<span class="dashicons dashicons-no-alt"></span>';
		body.className = 'kufs-modal__body';
		grid.className = 'kufs-icon-gallery-grid';
		grid.setAttribute( 'data-kufs-icon-gallery-grid', '' );
		foot.className = 'kufs-modal__foot';
		cancel.type = 'button';
		cancel.className = 'kufs-btn-secondary';
		cancel.setAttribute( 'data-kufs-close-icon-gallery', '' );
		cancel.textContent = kufsText( 'uiCancel', 'Cancel' );
		ok.type = 'button';
		ok.className = 'kufs-btn-primary';
		ok.setAttribute( 'data-kufs-confirm-icon-gallery', '' );
		ok.textContent = kufsText( 'uiOK', 'OK' );
		head.appendChild( title );
		head.appendChild( close );
		body.appendChild( grid );
		foot.appendChild( cancel );
		foot.appendChild( ok );
		dialog.appendChild( head );
		dialog.appendChild( body );
		dialog.appendChild( foot );
		modal.appendChild( overlay );
		modal.appendChild( dialog );
		document.body.appendChild( modal );

		bindIconGalleryModalActions( modal );

		return modal;
	}

	function bindIconGalleryModalActions( modal ) {
		if ( ! modal || modal.getAttribute( 'data-kufs-icon-gallery-actions-bound' ) === '1' ) {
			return;
		}

		modal.setAttribute( 'data-kufs-icon-gallery-actions-bound', '1' );

		modal.querySelectorAll( '[data-kufs-close-icon-gallery]' ).forEach( function ( button ) {
			button.addEventListener( 'click', function ( event ) {
				event.preventDefault();
				event.stopPropagation();
				closeIconGallery();
			} );
		} );

		modal.querySelectorAll( '[data-kufs-confirm-icon-gallery]' ).forEach( function ( button ) {
			button.addEventListener( 'click', function ( event ) {
				event.preventDefault();
				event.stopPropagation();
				applyIconGalleryChoice( getPendingIconGalleryChoice( modal ) );
			} );
		} );

		modal.addEventListener( 'click', function ( event ) {
			var closeButton = event.target.closest( '[data-kufs-close-icon-gallery]' );
			var confirmButton = event.target.closest( '[data-kufs-confirm-icon-gallery]' );
			var iconButton = event.target.closest( '[data-kufs-gallery-icon]' );

			if ( closeButton ) {
				event.preventDefault();
				event.stopPropagation();
				closeIconGallery();
				return;
			}

			if ( confirmButton ) {
				event.preventDefault();
				event.stopPropagation();
				applyIconGalleryChoice( getPendingIconGalleryChoice( modal ) );
				return;
			}

			if ( iconButton ) {
				event.preventDefault();
				event.stopPropagation();
				selectIconGalleryChoice( modal, iconButton.getAttribute( 'data-kufs-gallery-icon' ) || '' );
				return;
			}
		} );

		document.addEventListener( 'keydown', function ( event ) {
			if ( event.key === 'Escape' && ! modal.classList.contains( 'is-hidden' ) ) {
				closeIconGallery();
			}
		} );
	}

	function getIconRowContext( row ) {
		if ( ! row ) {
			return null;
		}

		var list = row.closest( '[data-kufs-term-option-list]' );

		if ( list ) {
			var listRows = Array.prototype.slice.call( list.querySelectorAll( '[data-kufs-term-option-row]' ) );
			var labelText = row.querySelector( '[data-kufs-term-option-label-text]' );

			return {
				filterKey: list.getAttribute( 'data-kufs-term-option-list' ) || '',
				term: labelText ? labelText.textContent : '',
				index: listRows.indexOf( row )
			};
		}

		return null;
	}

	function refreshTermOptionIconPreview( field, filterKey ) {
		var row = field.closest( '[data-kufs-term-option-row]' );
		var override = field.querySelector( '[data-kufs-icon-override-input]' );
		var preview = field.querySelector( '[data-kufs-icon-row-preview]' );
		var context = getIconRowContext( row );

		if ( ! preview || ! context ) {
			return;
		}

		var iconSet = getIconSet( filterKey );
		var resolvedIcon = ( override && override.value ) || getIconName( context.term, context.index, iconSet );
		var previewImage = preview.querySelector( 'img' );
		var iconUrl = getIconReferenceUrl( resolvedIcon, iconSet );

		if ( previewImage ) {
			previewImage.src = iconUrl;
		} else {
			previewImage = document.createElement( 'img' );
			previewImage.src = iconUrl;
			previewImage.alt = '';
			previewImage.decoding = 'async';
			previewImage.loading = 'lazy';
			preview.innerHTML = '';
			preview.appendChild( previewImage );
		}
	}

	function bindIconGalleryTriggers() {
		builder.querySelectorAll( '[data-kufs-open-icon-gallery]' ).forEach( function ( trigger ) {
			if ( trigger.getAttribute( 'data-kufs-icon-gallery-bound' ) === '1' ) {
				return;
			}

			trigger.setAttribute( 'data-kufs-icon-gallery-bound', '1' );
			trigger.addEventListener( 'click', function ( event ) {
				var row = trigger.closest( '[data-kufs-term-option-row]' );

				if ( ! row ) {
					return;
				}

				event.preventDefault();
				event.stopPropagation();
				openIconGallery( row );
			} );
		} );
	}

	function selectIconGalleryChoice( modal, iconReference ) {
		var grid = modal ? modal.querySelector( '[data-kufs-icon-gallery-grid]' ) : null;

		if ( ! grid ) {
			return;
		}

		modal.kufsPendingIconReference = iconReference;
		grid.querySelectorAll( '[data-kufs-gallery-icon]' ).forEach( function ( button ) {
			var isSelected = ( button.getAttribute( 'data-kufs-gallery-icon' ) || '' ) === iconReference;

			button.classList.toggle( 'is-selected', isSelected );
			button.setAttribute( 'aria-pressed', isSelected ? 'true' : 'false' );
		} );
	}

	function getPendingIconGalleryChoice( modal ) {
		var selectedButton = modal ? modal.querySelector( '[data-kufs-gallery-icon].is-selected' ) : null;

		if ( modal && typeof modal.kufsPendingIconReference === 'string' ) {
			return modal.kufsPendingIconReference;
		}

		return selectedButton ? selectedButton.getAttribute( 'data-kufs-gallery-icon' ) || '' : '';
	}

	function openIconGallery( row ) {
		var packs = window.kufsAdmin && window.kufsAdmin.iconPacks ? window.kufsAdmin.iconPacks : {};
		var modal = ensureIconGalleryModal();
		var grid = modal.querySelector( '[data-kufs-icon-gallery-grid]' );
		var input = row ? row.querySelector( '[data-kufs-icon-override-input]' ) : null;
		var currentValue = input ? input.value : '';

		if ( ! grid || ! row ) {
			return;
		}

		modal.kufsTargetRow = row;
		modal.kufsPendingIconReference = currentValue;
		grid.replaceChildren();

		var autoButton = document.createElement( 'button' );
		autoButton.type = 'button';
		autoButton.className = 'kufs-gallery-icon kufs-gallery-icon--auto' + ( currentValue ? '' : ' is-selected' );
		autoButton.setAttribute( 'data-kufs-gallery-icon', '' );
		autoButton.setAttribute( 'aria-pressed', currentValue ? 'false' : 'true' );
		autoButton.textContent = kufsText( 'uiAutoMatch', 'Auto match' );
		grid.appendChild( autoButton );

		Object.keys( packs ).forEach( function ( packKey ) {
			var pack = packs[ packKey ];
			var heading = document.createElement( 'h4' );

			heading.textContent = pack.label || packKey;
			grid.appendChild( heading );

			Object.keys( pack.icons || {} ).forEach( function ( iconKey ) {
				var icon = pack.icons[ iconKey ];
				var value = packKey + '/' + iconKey;
				var button = document.createElement( 'button' );
				var circle = document.createElement( 'span' );
				var image = document.createElement( 'img' );
				var label = document.createElement( 'small' );

				button.type = 'button';
				button.className = 'kufs-gallery-icon' + ( currentValue === value ? ' is-selected' : '' );
				button.setAttribute( 'data-kufs-gallery-icon', value );
				button.setAttribute( 'aria-pressed', currentValue === value ? 'true' : 'false' );
				circle.className = 'kufs-gallery-icon__circle';
				image.src = icon.url || getIconUrl( packKey, iconKey );
				image.alt = '';
				image.decoding = 'async';
				label.textContent = icon.label || getIconLabel( value );
				circle.appendChild( image );
				button.appendChild( circle );
				button.appendChild( label );
				grid.appendChild( button );
			} );
		} );

		modal.classList.remove( 'is-hidden' );
		modal.setAttribute( 'aria-hidden', 'false' );
		document.body.classList.add( 'kufs-modal-open' );
	}

	function closeIconGallery() {
		var modal = document.querySelector( '[data-kufs-icon-gallery-modal]' );

		if ( ! modal ) {
			return;
		}

		modal.classList.add( 'is-hidden' );
		modal.setAttribute( 'aria-hidden', 'true' );
		modal.kufsTargetRow = null;
		modal.kufsPendingIconReference = '';

		if ( ! document.querySelector( '.kufs-modal:not(.kufs-icon-gallery-modal):not(.is-hidden)' ) ) {
			document.body.classList.remove( 'kufs-modal-open' );
		}
	}

	function updateIconChoiceRow( row, filterKey, iconReference ) {
		var context = getIconRowContext( row );
		var activeFilterKey = filterKey || ( context ? context.filterKey : '' );
		var label = row ? row.querySelector( '[data-kufs-icon-choice-label]' ) : null;
		var preview = row ? row.querySelector( '[data-kufs-icon-row-preview]' ) : null;

		if ( ! row || ! activeFilterKey ) {
			return;
		}

		if ( label ) {
			label.textContent = iconReference ? getIconLabel( iconReference ) : kufsText( 'uiAutoMatch', 'Auto match' );
		}

		if ( preview ) {
			var resolvedIcon = iconReference || ( context ? getIconName( context.term, context.index, getIconSet( activeFilterKey ) ) : '' );
			var iconUrl = getIconReferenceUrl( resolvedIcon, getIconSet( activeFilterKey ) );
			var previewImage = preview.querySelector( 'img' );

			if ( previewImage ) {
				previewImage.setAttribute( 'src', iconUrl );
				previewImage.src = iconUrl;
				previewImage.alt = '';
				previewImage.decoding = 'async';
				previewImage.loading = 'lazy';
			} else {
				previewImage = document.createElement( 'img' );
				previewImage.src = iconUrl;
				previewImage.alt = '';
				previewImage.decoding = 'async';
				previewImage.loading = 'lazy';
				preview.innerHTML = '';
				preview.appendChild( previewImage );
			}
		}
	}

	function applyIconGalleryChoice( iconReference ) {
		var modal = document.querySelector( '[data-kufs-icon-gallery-modal]' );
		var row = modal ? modal.kufsTargetRow : null;
		var context = getIconRowContext( row );
		var filterKey = context ? context.filterKey : '';
		var input = row ? row.querySelector( '[data-kufs-icon-override-input]' ) : null;
		var uiSelect = filterKey ? builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' ) : null;

		if ( ! row || ! input || ! filterKey ) {
			closeIconGallery();
			return;
		}

		builder.querySelectorAll( '[data-kufs-icon-override-input]' ).forEach( function ( syncInput ) {
			if ( syncInput.name === input.name ) {
				var syncRow = syncInput.closest( '[data-kufs-term-option-row]' );
				syncInput.value = iconReference;
				updateIconChoiceRow( syncRow, filterKey, iconReference );
			}
		} );

		builder.querySelectorAll( '[data-kufs-preview-filter="' + filterKey + '"], [data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( panel ) {
			renderPreviewControl( panel, uiSelect ? uiSelect.value : 'icon_labels' );
		} );

		closeIconGallery();
	}

	function dispatchFieldEvent( field, eventName ) {
		if ( field ) {
			field.dispatchEvent( new Event( eventName, { bubbles: true } ) );
		}
	}

	function isStructuredSourceType( sourceType ) {
		return [ 'attribute', 'taxonomy', 'system' ].indexOf( sourceType ) !== -1;
	}

	function getCurrentSourceType( filterKey ) {
		var input = builder.querySelector( '[data-kufs-source-type-input="' + filterKey + '"]' );

		return input ? input.value : '';
	}

	function getCurrentSourceKey( filterKey ) {
		var select = builder.querySelector( '[data-kufs-source-key-select="' + filterKey + '"]' );
		var text = builder.querySelector( '[data-kufs-source-key-text="' + filterKey + '"]' );

		if ( select && select.value && select.value !== '__custom__' ) {
			return select.value;
		}

		return text ? text.value.trim() : '';
	}

	function getLockedUiType( sourceType, sourceKey, filterKey ) {
		if ( sourceType === 'system' && sourceKey === 'sort' ) {
			return 'sort';
		}
if ( filterKey === 'availability' || sourceKey === '_stock_status' ) {
			return 'toggle';
		}

		if ( filterKey === 'rating' || sourceKey === '_wc_average_rating' ) {
			return 'radio';
		}

		return '';
	}

	function getAllowedUiTypesForFilter( sourceType, sourceKey, filterKey ) {
		if ( filterKey === 'price' || sourceKey === '_price' ) {
			return [ 'range', 'range_nonlinear' ];
		}
return null;
	}

	function constrainUiTypeForFilter( filterKey, requestedUiType ) {
		var sourceType = getCurrentSourceType( filterKey );
		var sourceKey = getCurrentSourceKey( filterKey );
		var lockedUiType = getLockedUiType( sourceType, sourceKey, filterKey );
		var restrictedUiTypes = getAllowedUiTypesForFilter( sourceType, sourceKey, filterKey );
		var selectedUiType = requestedUiType || 'checkbox';

		builder.querySelectorAll( '[data-kufs-ui-select="' + filterKey + '"]' ).forEach( function ( select ) {
			Array.prototype.slice.call( select.options ).forEach( function ( option ) {
				var isAllowed = ! lockedUiType || option.value === lockedUiType;

				if ( restrictedUiTypes ) {
					isAllowed = restrictedUiTypes.indexOf( option.value ) !== -1;
				}

				if ( option.value === 'stepper' && [ 'attribute', 'taxonomy' ].indexOf( sourceType ) === -1 ) {
					isAllowed = false;
				}
// Set both every time: a lock from the previous source (sort, search) must not stay behind.
				option.hidden = ! isAllowed;
				option.disabled = ! isAllowed;
			} );

			if ( lockedUiType ) {
				selectedUiType = lockedUiType;
			}

			if ( ! Array.prototype.slice.call( select.options ).some( function ( option ) {
				return option.value === selectedUiType && ! option.disabled && ! option.hidden;
			} ) ) {
				selectedUiType = Array.prototype.slice.call( select.options ).filter( function ( option ) {
					return ! option.disabled && ! option.hidden;
				} ).map( function ( option ) {
					return option.value;
				} )[ 0 ] || selectedUiType;
			}

			select.value = selectedUiType;
		} );

		return selectedUiType;
	}

	function updateSourceKeySummary( filterKey, value ) {
		builder.querySelectorAll( '[data-kufs-set-filter="' + filterKey + '"] [data-kufs-source-summary], [data-kufs-library-item="' + filterKey + '"] [data-kufs-library-source]' ).forEach( function ( target ) {
			target.textContent = value;
		} );
	}

	function getNamedItemControls( name ) {
		return Array.prototype.slice.call( builder.querySelectorAll( '[name]' ) ).filter( function ( field ) {
			return field.name === name;
		} );
	}

	function syncNamedItemControls( source ) {
		if ( ! source || ! source.name || source.name.indexOf( 'items[' ) !== 0 || source.name.indexOf( '][source_key]' ) !== -1 || source.type === 'radio' ) {
			return;
		}

		getNamedItemControls( source.name ).forEach( function ( target ) {
			if ( target === source ) {
				return;
			}

			if ( source.type === 'checkbox' || source.type === 'radio' ) {
				// Array-named checkboxes (name[]) share one name; only sync the copy with the same value.
				if ( target.value === source.value ) {
					target.checked = source.checked;
				}
			} else {
				target.value = source.value;
			}
		} );
	}

	function setSourceKeyValue( filterKey, value, source ) {
		builder.querySelectorAll( '[data-kufs-source-key-select="' + filterKey + '"]' ).forEach( function ( select ) {
			if ( select !== source ) {
				select.value = value;
			}
		} );

		builder.querySelectorAll( '[data-kufs-source-key-text="' + filterKey + '"]' ).forEach( function ( input ) {
			if ( input !== source ) {
				input.value = value;
			}
		} );

		updateSourceKeySummary( filterKey, value );
	}

	function getSourceKeyOption( filterKey, value ) {
		var option = null;

		builder.querySelectorAll( '[data-kufs-source-key-select="' + filterKey + '"] option' ).forEach( function ( candidate ) {
			if ( option || candidate.hasAttribute( 'data-kufs-custom-source-option' ) || candidate.value !== value ) {
				return;
			}

			option = candidate;
		} );

		return option;
	}

	function getSourceOptionTerms( option ) {
		if ( ! option ) {
			return [];
		}

		try {
			return JSON.parse( option.getAttribute( 'data-terms' ) || '[]' );
		} catch ( error ) {
			return [];
		}
	}

	function setCustomSourceKeyMode( filterKey, value ) {
		builder.querySelectorAll( '[data-kufs-source-key-select="' + filterKey + '"]' ).forEach( function ( select ) {
			var customOption = Array.prototype.slice.call( select.options ).find( function ( option ) {
				return option.hasAttribute( 'data-kufs-custom-source-option' );
			} );

			if ( customOption ) {
				select.value = customOption.value;
			}
		} );

		builder.querySelectorAll( '[data-kufs-source-key-text="' + filterKey + '"]' ).forEach( function ( input ) {
			input.value = value;
		} );

		updateSourceKeySummary( filterKey, value );
		syncSourceKeyControl( filterKey );
		enableSourceTermCreation( filterKey );
	}

	function applySourceKeyOption( filterKey, option, shouldUpdateLabel ) {
		var value = option ? option.value : '';
		var label = option ? option.getAttribute( 'data-label' ) || '' : '';
		var sourceType = option ? option.getAttribute( 'data-source-type' ) || '' : '';
		var terms = getSourceOptionTerms( option );

		if ( ! value || value === '__custom__' ) {
			return;
		}

		if ( shouldUpdateLabel && label ) {
			builder.querySelectorAll( '[data-kufs-label-input="' + filterKey + '"]' ).forEach( function ( input ) {
				input.value = label;
				dispatchFieldEvent( input, 'input' );
			} );
		}

		if ( sourceType ) {
			builder.querySelectorAll( '[data-kufs-source-type-input="' + filterKey + '"]' ).forEach( function ( input ) {
				input.value = sourceType;
			} );
		}

		setSourceKeyValue( filterKey, value, null );
		setTermOptions( filterKey, terms );
		syncSourceKeyControl( filterKey );
		enableSourceTermCreation( filterKey );
		refreshFilterUiType( filterKey, builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' ) ? builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' ).value : 'checkbox' );
	}

	function syncSourceKeyControl( filterKey ) {
		builder.querySelectorAll( '[data-kufs-source-type-input="' + filterKey + '"]' ).forEach( function ( sourceTypeInput ) {
			var editor = sourceTypeInput.closest( '.kufs-filter-editor' );
			var sourceKeySelect = editor ? editor.querySelector( '[data-kufs-source-key-select="' + filterKey + '"]' ) : null;
			var sourceKeyText = editor ? editor.querySelector( '[data-kufs-source-key-text="' + filterKey + '"]' ) : null;
			var sourceType = sourceTypeInput.value;
			var useSelect = isStructuredSourceType( sourceType );
			var useText = sourceType !== 'system' && ( ! useSelect || ! sourceKeySelect || ! sourceKeySelect.value || sourceKeySelect.value === '__custom__' );
			var selectedOption = sourceKeySelect ? sourceKeySelect.options[ sourceKeySelect.selectedIndex ] : null;

			if ( sourceKeySelect ) {
				Array.prototype.slice.call( sourceKeySelect.options ).forEach( function ( option ) {
					var optionType = option.getAttribute( 'data-source-type' ) || '';
					var isCustomOption = option.hasAttribute( 'data-kufs-custom-source-option' );

					option.hidden = isCustomOption ? sourceType === 'system' : !! option.value && optionType !== sourceType;
				} );

				if ( useSelect && selectedOption && selectedOption.hidden && ! selectedOption.hasAttribute( 'data-kufs-custom-source-option' ) ) {
					sourceKeySelect.value = '';
				}

				sourceKeySelect.disabled = ! useSelect;
				sourceKeySelect.classList.toggle( 'is-hidden', ! useSelect );
			}

			if ( sourceKeyText ) {
				sourceKeyText.disabled = false;
				sourceKeyText.classList.toggle( 'is-hidden', ! useText );
			}
		} );
	}

	function buildFilterSetFormData() {
		var formData = new FormData( builder );
		var itemFieldNames = [];

		formData.forEach( function ( value, name ) {
			if ( name.indexOf( 'items[' ) === 0 && itemFieldNames.indexOf( name ) === -1 ) {
				itemFieldNames.push( name );
			}
		} );

		itemFieldNames.forEach( function ( name ) {
			formData.delete( name );
		} );

		builder.querySelectorAll( '[data-kufs-sortable-card][data-kufs-set-filter]' ).forEach( function ( card ) {
			var filterKey = card.getAttribute( 'data-kufs-set-filter' ) || '';
			var fieldPrefix = 'items[' + filterKey + ']';

			if ( ! filterKey || card.classList.contains( 'is-not-generated' ) ) {
				return;
			}

			formData.append( fieldPrefix + '[enabled]', '1' );

			var selectedPlacement = builder.querySelector( '[data-kufs-placement-input="' + filterKey + '"]:checked' );

			if ( selectedPlacement ) {
				formData.append( fieldPrefix + '[placement]', selectedPlacement.value );
			}

			card.querySelectorAll( '[name]' ).forEach( function ( field ) {
				if ( field.disabled || field.name.indexOf( fieldPrefix + '[' ) !== 0 ) {
					return;
				}

				if ( field.name === fieldPrefix + '[placement]' ) {
					return;
				}

				if ( ( field.type === 'checkbox' || field.type === 'radio' ) && ! field.checked ) {
					return;
				}

				formData.append( field.name, field.value );
			} );
		} );

		packItemFields( formData );

		return formData;
	}

	// Large filter sets post thousands of item fields, past PHP's max_input_vars (1000 by default),
	// and PHP silently drops the rest. Send them as one JSON field instead; the server decodes it.
	function packItemFields( formData ) {
		var items = {};
		var names = [];

		formData.forEach( function ( value, name ) {
			var keys = [];
			var node = items;

			if ( name.indexOf( 'items[' ) !== 0 ) {
				return;
			}

			names.push( name );
			name.slice( 5 ).replace( /\[([^\]]*)\]/g, function ( match, key ) {
				keys.push( key );
				return match;
			} );

			keys.forEach( function ( key, index ) {
				var isLast = index === keys.length - 1;
				var nextIsList = ! isLast && keys[ index + 1 ] === '';

				if ( key === '' ) {
					if ( isLast ) {
						node.push( value );
						return;
					}

					node.push( nextIsList ? [] : {} );
					node = node[ node.length - 1 ];
					return;
				}

				if ( isLast ) {
					node[ key ] = value;
					return;
				}

				if ( typeof node[ key ] !== 'object' || node[ key ] === null ) {
					node[ key ] = nextIsList ? [] : {};
				}

				node = node[ key ];
			} );
		} );

		names.forEach( function ( name ) {
			formData.delete( name );
		} );

		formData.append( 'items_json', JSON.stringify( items ) );
	}

	function showAjaxNotice( message, type ) {
		var notice = builder.querySelector( '[data-kufs-ajax-notice]' );

		if ( ! notice ) {
			return;
		}

		notice.textContent = message || '';
		notice.classList.toggle( 'is-hidden', ! message );
		notice.classList.toggle( 'is-error', type === 'error' );
		notice.classList.toggle( 'is-success', type !== 'error' );
	}

	function setSavingState( isSaving ) {
		builder.classList.toggle( 'is-saving', isSaving );
		builder.setAttribute( 'aria-busy', isSaving ? 'true' : 'false' );

		builder.querySelectorAll( 'button, input, select, textarea' ).forEach( function ( field ) {
			if ( isSaving ) {
				field.setAttribute( 'data-kufs-was-disabled', field.disabled ? '1' : '0' );
				field.disabled = true;
				return;
			}

			if ( field.hasAttribute( 'data-kufs-was-disabled' ) ) {
				field.disabled = field.getAttribute( 'data-kufs-was-disabled' ) === '1';
				field.removeAttribute( 'data-kufs-was-disabled' );
			}
		} );
	}

	var addFilterModal = builder.querySelector( '[data-kufs-add-filter-modal]' );
	var suggestionsSidebar = builder.querySelector( '[data-kufs-suggestions-sidebar]' );
	var suggestionsScrim = builder.querySelector( '[data-kufs-suggestions-scrim]' );
	var categoryAssignment = builder.querySelector( '[data-kufs-category-assignment]' );
	var categoryMultiselect = builder.querySelector( '[data-kufs-category-multiselect]' );
	var categoryToggle = builder.querySelector( '[data-kufs-category-toggle]' );
	var categoryPanel = builder.querySelector( '[data-kufs-category-panel]' );
	var categorySummary = builder.querySelector( '[data-kufs-category-summary]' );
	var categoryChips = builder.querySelector( '[data-kufs-category-chips]' );
	var categoryControl = builder.querySelector( '[data-kufs-category-control]' );
	var categorySelectAll = builder.querySelector( '[data-kufs-category-select-all]' );
	var categoryOptions = Array.prototype.slice.call( builder.querySelectorAll( '[data-kufs-category-option]' ) );
	var paginationMode = builder.querySelector( '[data-kufs-pagination-mode]' );
	var paginationPerPageField = builder.querySelector( '[data-kufs-pagination-per-page-field]' );
	var activeAddFilterKey = '';

	function getAvailableCustomFilterKey() {
		var panels = addFilterModal ? Array.prototype.slice.call( addFilterModal.querySelectorAll( '[data-kufs-custom-filter-panel]' ) ) : [];
		var availablePanel = panels.find( function ( panel ) {
			var filterKey = panel.getAttribute( 'data-kufs-custom-filter-panel' ) || '';
			var toggle = builder.querySelector( '[data-kufs-set-filter-toggle="' + filterKey + '"]' );

			return toggle && ! toggle.checked;
		} );

		return availablePanel ? availablePanel.getAttribute( 'data-kufs-custom-filter-panel' ) || '' : ( panels[ 0 ] ? panels[ 0 ].getAttribute( 'data-kufs-custom-filter-panel' ) || '' : '' );
	}

	function showAddFilterPanel( filterKey ) {
		if ( ! addFilterModal ) {
			return null;
		}

		activeAddFilterKey = filterKey || getAvailableCustomFilterKey();

		var activePanel = null;

		addFilterModal.querySelectorAll( '[data-kufs-custom-filter-panel]' ).forEach( function ( panel ) {
			var isActive = panel.getAttribute( 'data-kufs-custom-filter-panel' ) === activeAddFilterKey;

			panel.classList.toggle( 'is-hidden', ! isActive );

			if ( isActive ) {
				activePanel = panel;
			}
		} );

		return activePanel;
	}

	function resetAddFilterModalScroll() {
		var modalBody = addFilterModal ? addFilterModal.querySelector( '.kufs-modal__body' ) : null;
		var modalDialog = addFilterModal ? addFilterModal.querySelector( '.kufs-modal__dialog' ) : null;

		if ( modalBody ) {
			modalBody.scrollTop = 0;
			modalBody.scrollLeft = 0;
		}

		if ( modalDialog ) {
			modalDialog.scrollTop = 0;
			modalDialog.scrollLeft = 0;
		}
	}

	function setQuickAddExpanded( quickAdd, isExpanded ) {
		var toggle = quickAdd ? quickAdd.querySelector( '[data-kufs-quick-add-toggle]' ) : null;
		var content = quickAdd ? quickAdd.querySelector( '[data-kufs-quick-add-content]' ) : null;

		if ( ! quickAdd || ! toggle || ! content ) {
			return;
		}

		quickAdd.classList.toggle( 'is-collapsed', ! isExpanded );
		toggle.setAttribute( 'aria-expanded', isExpanded ? 'true' : 'false' );
		content.hidden = ! isExpanded;
	}

	function focusWithoutScrolling( element ) {
		if ( ! element ) {
			return;
		}

		try {
			element.focus( { preventScroll: true } );
		} catch ( error ) {
			element.focus();
			resetAddFilterModalScroll();
		}
	}

	function openAddFilterModal( filterKey ) {
		if ( ! addFilterModal ) {
			return;
		}

		showAddFilterPanel( filterKey );

		if ( activeAddFilterKey ) {
			syncSourceKeyControl( activeAddFilterKey );
		}

		addFilterModal.querySelectorAll( '[data-kufs-quick-add]' ).forEach( function ( quickAdd ) {
			setQuickAddExpanded( quickAdd, false );
		} );

		resetAddFilterModalScroll();
		addFilterModal.classList.remove( 'is-hidden' );
		addFilterModal.setAttribute( 'aria-hidden', 'false' );
		document.body.classList.add( 'kufs-modal-open' );
		resetAddFilterModalScroll();

		window.setTimeout( function () {
			var focusTarget = addFilterModal.querySelector( '.kufs-modal__close[data-kufs-close-add-filter]' ) || addFilterModal.querySelector( '.kufs-modal__dialog' );

			resetAddFilterModalScroll();
			focusWithoutScrolling( focusTarget );
			resetAddFilterModalScroll();
		}, 40 );
	}

	function closeAddFilterModal() {
		if ( ! addFilterModal ) {
			return;
		}

		addFilterModal.classList.add( 'is-hidden' );
		addFilterModal.setAttribute( 'aria-hidden', 'true' );
		document.body.classList.remove( 'kufs-modal-open' );
	}

	function addCurrentFilterFromModal() {
		if ( ! activeAddFilterKey ) {
			activeAddFilterKey = getAvailableCustomFilterKey();
		}

		if ( ! activeAddFilterKey ) {
			return;
		}

		builder.querySelectorAll( '[data-kufs-set-filter-toggle="' + activeAddFilterKey + '"]' ).forEach( function ( input ) {
			if ( ! input.checked ) {
				input.checked = true;
				dispatchFieldEvent( input, 'change' );
			}
		} );

		setFilterVisible( activeAddFilterKey, true );

		builder.querySelectorAll( '[data-kufs-editor-tab]' ).forEach( function ( tab ) {
			tab.classList.toggle( 'is-active', tab.getAttribute( 'data-kufs-editor-tab' ) === 'filters' );
		} );

		builder.querySelectorAll( '[data-kufs-editor-tab-panel]' ).forEach( function ( panel ) {
			panel.classList.toggle( 'is-active', panel.getAttribute( 'data-kufs-editor-tab-panel' ) === 'filters' );
		} );

		closeAddFilterModal();
	}

	function applyFilterTemplate( filterKey, template ) {
		var labelInput = builder.querySelector( '[data-kufs-label-input="' + filterKey + '"]' );
		var sourceTypeInput = builder.querySelector( '[data-kufs-source-type-input="' + filterKey + '"]' );
		var sourceKeySelect = builder.querySelector( '[data-kufs-source-key-select="' + filterKey + '"]' );
		var sourceKeyText = builder.querySelector( '[data-kufs-source-key-text="' + filterKey + '"]' );
		var uiSelect = builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' );
		var termInput = builder.querySelector( '[data-kufs-term-values="' + filterKey + '"]' );
		var terms = Array.isArray( template.terms ) ? template.terms : [];

		if ( labelInput && template.label ) {
			labelInput.value = template.label;
			dispatchFieldEvent( labelInput, 'input' );
		}

		if ( sourceTypeInput && template.sourceType ) {
			sourceTypeInput.value = template.sourceType;
			dispatchFieldEvent( sourceTypeInput, 'change' );
		}

		if ( sourceKeySelect && template.sourceKey ) {
			sourceKeySelect.value = template.sourceKey;
			dispatchFieldEvent( sourceKeySelect, 'change' );
		}

		if ( sourceKeyText && template.sourceKey ) {
			sourceKeyText.value = template.sourceKey;
			dispatchFieldEvent( sourceKeyText, 'input' );
		}

		if ( uiSelect && template.uiType ) {
			uiSelect.value = template.uiType;
			dispatchFieldEvent( uiSelect, 'change' );
			refreshFilterUiType( filterKey, template.uiType );
		}

		enableSourceTermCreation( filterKey );

		if ( termInput ) {
			termInput.value = normalizeTermOptions( terms ).map( function ( option ) {
				return option.label;
			} ).join( "\n" );
			dispatchFieldEvent( termInput, 'input' );
		}

		setTermOptions( filterKey, terms );
		setPreviewTerms( filterKey, normalizeTermOptions( terms ).map( function ( option ) {
			return option.label;
		} ) );
		syncSourceKeyControl( filterKey );
	}

	function addExistingFilterFromQuickPick( filterKey ) {
		if ( ! filterKey ) {
			return;
		}

		builder.querySelectorAll( '[data-kufs-set-filter-toggle="' + filterKey + '"]' ).forEach( function ( input ) {
			if ( ! input.checked ) {
				input.checked = true;
				dispatchFieldEvent( input, 'change' );
			}
		} );

		setFilterVisible( filterKey, true );
		closeAddFilterModal();
	}

	function addTemplateFilterFromQuickPick( button ) {
		var filterKey = activeAddFilterKey || getAvailableCustomFilterKey();
		var terms = [];

		if ( ! filterKey ) {
			return;
		}

		try {
			terms = JSON.parse( button.getAttribute( 'data-terms' ) || '[]' );
		} catch ( error ) {
			terms = [];
		}

		showAddFilterPanel( filterKey );
		applyFilterTemplate( filterKey, {
			label: button.getAttribute( 'data-label' ) || '',
			sourceType: button.getAttribute( 'data-source-type' ) || 'attribute',
			sourceKey: button.getAttribute( 'data-source-key' ) || '',
			uiType: button.getAttribute( 'data-ui-type' ) || 'checkbox',
			terms: terms
		} );

		activeAddFilterKey = filterKey;
		addCurrentFilterFromModal();
	}

	function openSuggestionsSidebar() {
		if ( ! suggestionsSidebar ) {
			return;
		}

		suggestionsSidebar.classList.remove( 'is-hidden' );
		suggestionsSidebar.setAttribute( 'aria-hidden', 'false' );

		if ( suggestionsScrim ) {
			suggestionsScrim.classList.remove( 'is-hidden' );
		}

		document.body.classList.add( 'kufs-suggestions-open' );

		window.setTimeout( function () {
			var firstAction = suggestionsSidebar.querySelector( '[data-kufs-set-filter-toggle]' );

			if ( firstAction ) {
				firstAction.focus();
			}
		}, 40 );
	}

	function closeSuggestionsSidebar() {
		if ( ! suggestionsSidebar ) {
			return;
		}

		suggestionsSidebar.classList.add( 'is-hidden' );
		suggestionsSidebar.setAttribute( 'aria-hidden', 'true' );

		if ( suggestionsScrim ) {
			suggestionsScrim.classList.add( 'is-hidden' );
		}

		document.body.classList.remove( 'kufs-suggestions-open' );
	}

	function setCategoryPanelOpen( isOpen ) {
		if ( ! categoryPanel || ! categoryToggle ) {
			return;
		}

		categoryPanel.classList.toggle( 'is-hidden', ! isOpen );
		categoryToggle.setAttribute( 'aria-expanded', isOpen ? 'true' : 'false' );

		if ( isOpen ) {
			placeCategoryPanel();
		}
	}

	// The list always opens below the box. Scroll the page so its bottom stays above the sticky save bar.
	function placeCategoryPanel() {
		if ( ! categoryPanel || categoryPanel.classList.contains( 'is-hidden' ) ) {
			return;
		}

		var saveBar = builder.querySelector( '.kufs-filter-sets-form-actions' );
		var bottomLimit = saveBar ? Math.min( window.innerHeight, saveBar.getBoundingClientRect().top ) : window.innerHeight;
		var overflow = categoryPanel.getBoundingClientRect().bottom - ( bottomLimit - 12 );

		if ( overflow > 0 ) {
			window.scrollBy( { top: overflow, behavior: 'smooth' } );
		}
	}

	function getCategoryDescendants( parentId ) {
		var descendants = [];

		categoryOptions.forEach( function ( option ) {
			if ( option.getAttribute( 'data-kufs-category-parent' ) !== String( parentId ) ) {
				return;
			}

			descendants.push( option );
			descendants = descendants.concat( getCategoryDescendants( option.value ) );
		} );

		return descendants;
	}

	function refreshCategoryParents() {
		categoryOptions.forEach( function ( option ) {
			var children = getCategoryDescendants( option.value ).filter( function ( child ) {
				return child.getAttribute( 'data-kufs-category-parent' ) === option.value;
			} );
			var checkedChildren;

			if ( ! children.length ) {
				option.indeterminate = false;
				return;
			}

			checkedChildren = children.filter( function ( child ) {
				return child.checked;
			} );

			option.indeterminate = checkedChildren.length > 0 && checkedChildren.length < children.length;
		} );
	}

	function refreshCategorySummary() {
		var selected = categoryOptions.filter( function ( option ) {
			return option.checked;
		} );
		var label;

		if ( categorySelectAll ) {
			categorySelectAll.checked = categoryOptions.length > 0 && selected.length === categoryOptions.length;
			categorySelectAll.indeterminate = selected.length > 0 && selected.length < categoryOptions.length;
		}

		if ( ! categorySummary ) {
			return;
		}

		label = selected.length === 0 ? kufsText( 'uiSelectCategories', 'Select categories' ) : kufsText( 'uiAddMore', 'Add more' );

		categorySummary.textContent = label;
		refreshCategoryParents();
		renderCategoryChips();
	}

	// One removable chip per selected category. A selected parent stands for its selected children.
	function renderCategoryChips() {
		if ( ! categoryChips ) {
			return;
		}

		var checkedIds = {};

		categoryOptions.forEach( function ( option ) {
			if ( option.checked ) {
				checkedIds[ option.value ] = true;
			}
		} );

		categoryChips.textContent = '';

		categoryOptions.forEach( function ( option ) {
			var parentId = option.getAttribute( 'data-kufs-category-parent' ) || '0';

			if ( ! option.checked || checkedIds[ parentId ] ) {
				return;
			}

			var name = option.getAttribute( 'data-kufs-category-label' ) || option.value;
			var chip = document.createElement( 'li' );
			var text = document.createElement( 'span' );
			var remove = document.createElement( 'button' );

			chip.className = 'kufs-multiselect__chip';
			text.textContent = name;
			remove.type = 'button';
			remove.className = 'kufs-multiselect__chip-remove';
			remove.setAttribute( 'aria-label', kufsText( 'uiRemove', 'Remove %s' ).replace( '%s', name ) );
			remove.textContent = '\u00d7';
			remove.addEventListener( 'click', function ( event ) {
				event.stopPropagation();
				option.checked = false;
				option.dispatchEvent( new Event( 'change', { bubbles: true } ) );
			} );

			chip.appendChild( text );
			chip.appendChild( remove );
			categoryChips.appendChild( chip );
		} );

		categoryChips.hidden = ! categoryChips.children.length;
	}

	function refreshAssignmentFields() {
		if ( categoryAssignment ) {
			categoryAssignment.classList.add( 'is-assignment-active' );
			categoryAssignment.classList.remove( 'is-hidden' );
		}
	}

	function refreshPaginationFields() {
		if ( paginationPerPageField ) {
			paginationPerPageField.classList.toggle( 'is-hidden', ! paginationMode || [ 'plugin', 'infinite' ].indexOf( paginationMode.value ) === -1 );
		}
	}

	function updateSortOrders() {
		var sortable = builder.querySelector( '[data-kufs-sortable-filters]' );

		if ( ! sortable ) {
			return;
		}

		Array.prototype.slice.call( sortable.querySelectorAll( '[data-kufs-sortable-card]' ) ).filter( function ( card ) {
			return ! card.classList.contains( 'is-not-generated' );
		} ).forEach( function ( card, index ) {
			var filterKey = card.getAttribute( 'data-kufs-set-filter' ) || '';

			if ( ! filterKey ) {
				return;
			}

			builder.querySelectorAll( '[data-kufs-order-input="' + filterKey + '"]' ).forEach( function ( input ) {
				input.value = String( index );
			} );
		} );

		syncLivePreviewOrder( sortable );
	}

	// Move live preview rows to match the card order; rows are moved, not re-created, so their listeners stay.
	function syncLivePreviewOrder( sortable ) {
		var previewForm = builder.querySelector( '.kufs-filter-live-preview--filters .kufs-sidebar-preview__form' );

		if ( ! previewForm ) {
			return;
		}

		sortable.querySelectorAll( '[data-kufs-sortable-card]' ).forEach( function ( card ) {
			var filterKey = card.getAttribute( 'data-kufs-set-filter' ) || '';
			var row = filterKey ? previewForm.querySelector( '[data-kufs-sidebar-preview-filter="' + filterKey + '"]' ) : null;

			if ( row ) {
				previewForm.appendChild( row );
			}
		} );
	}

	function getDragAfterElement( container, y ) {
		var cards = Array.prototype.slice.call( container.querySelectorAll( '[data-kufs-sortable-card]:not(.is-dragging):not(.is-not-generated)' ) );

		return cards.reduce( function ( closest, child ) {
			var box = child.getBoundingClientRect();
			var offset = y - box.top - box.height / 2;

			if ( offset < 0 && offset > closest.offset ) {
				return { offset: offset, element: child };
			}

			return closest;
		}, { offset: Number.NEGATIVE_INFINITY, element: null } ).element;
	}

	function moveDraggingCard( sortable, dragging, clientY ) {
		var afterElement = getDragAfterElement( sortable, clientY );

		if ( afterElement ) {
			sortable.insertBefore( dragging, afterElement );
		} else {
			sortable.appendChild( dragging );
		}
	}

	function getSortableAnimationOptions( draggableSelector, handleSelector ) {
		var SortAnimation = window.Draggable && window.Draggable.Plugins && window.Draggable.Plugins.SortAnimation ? window.Draggable.Plugins.SortAnimation : null;
		var options = {
			draggable: draggableSelector,
			handle: handleSelector,
			mirror: {
				appendTo: document.body,
				constrainDimensions: true
			},
			sortAnimation: {
				duration: 180,
				easingFunction: 'cubic-bezier(0.2, 0, 0, 1)'
			}
		};

		if ( SortAnimation ) {
			options.plugins = [ SortAnimation ];
		}

		return options;
	}

	function collapseSortableMirror( event ) {
		var mirror = event && event.mirror ? event.mirror : null;
		var source = event && event.source ? event.source : null;
		var sourceRect = source && source.getBoundingClientRect ? source.getBoundingClientRect() : null;

		if ( ! mirror ) {
			return;
		}

		mirror.classList.add( 'kufs-sortable-mirror' );
		mirror.classList.remove( 'is-editing' );

		mirror.querySelectorAll( '[data-kufs-card-content], .kufs-filter-preview-panel__settings, .kufs-filter-preview-panel__body, [data-kufs-term-option-panel]' ).forEach( function ( element ) {
			element.classList.add( 'is-hidden' );
			element.setAttribute( 'aria-hidden', 'true' );
		} );

		if ( sourceRect ) {
			mirror.style.width = sourceRect.width + 'px';
		}

		mirror.style.height = 'auto';
		mirror.style.minHeight = '0';
	}

	function setSortableDragActive( source ) {
		document.body.classList.add( 'kufs-sortable-drag-active' );

		if ( source ) {
			source.classList.add( 'is-dragging' );
		}
	}

	function clearSortableDragActive( source ) {
		if ( source ) {
			source.classList.remove( 'is-dragging' );
		}

		document.body.classList.remove( 'kufs-sortable-drag-active' );
	}

	// Primary drag path uses Shopify Draggable; pointer handling below is only a last-resort fallback.
	function initTermOptionSortables() {
		var Sortable = window.Draggable && window.Draggable.Sortable ? window.Draggable.Sortable : null;

		if ( ! Sortable ) {
			return;
		}

		builder.querySelectorAll( '[data-kufs-term-option-list]' ).forEach( function ( list ) {
			if ( list.getAttribute( 'data-kufs-term-option-sortable-ready' ) === '1' ) {
				return;
			}

			list.setAttribute( 'data-kufs-term-option-sortable-ready', '1' );

			var filterKey = list.getAttribute( 'data-kufs-term-option-list' ) || '';

			var sortable = new Sortable( [ list ], getSortableAnimationOptions( '[data-kufs-term-option-row]', '[data-kufs-term-option-drag-handle]' ) );

			sortable.on( 'mirror:created', collapseSortableMirror );

			sortable.on( 'drag:start', function ( event ) {
				setSortableDragActive( event.source );
			} );

			sortable.on( 'drag:stop', function ( event ) {
				clearSortableDragActive( event.source );
			} );

			sortable.on( 'sortable:stop', function () {
				window.setTimeout( function () {
					syncTermOptionIndexes( filterKey );
					syncTermOptionTextarea( filterKey );
				}, 0 );
			} );
		} );
	}

	function isFilterActive( filterKey ) {
		var activeInput = builder.querySelector( '[data-kufs-filter-active-input="' + filterKey + '"]' );

		return ! activeInput || activeInput.value !== '0';
	}

	function refreshCount() {
		// Count filters that are in the set and switched on.
		var count = Array.prototype.filter.call( builder.querySelectorAll( '[data-kufs-set-filter-toggle]:checked' ), function ( input ) {
			return isFilterActive( getFilterKey( input, 'data-kufs-set-filter-toggle' ) );
		} ).length;

		builder.querySelectorAll( '[data-kufs-set-count]' ).forEach( function ( target ) {
			target.textContent = count;
		} );
	}

	function setFilterVisible( filterKey, isVisible ) {
		var panels = builder.querySelectorAll( '[data-kufs-set-filter="' + filterKey + '"]' );
		var libraryItem = builder.querySelector( '[data-kufs-library-item="' + filterKey + '"]' );

		panels.forEach( function ( panel ) {
			if ( panel.hasAttribute( 'data-kufs-custom-filter' ) ) {
				return;
			}

			panel.classList.toggle( 'is-not-generated', ! isVisible );
		} );

		builder.querySelectorAll( '[data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( preview ) {
			preview.classList.toggle( 'is-hidden', ! isVisible || ! isFilterActive( filterKey ) );
		} );

		if ( libraryItem ) {
			libraryItem.classList.toggle( 'is-active', isVisible );
		}

		builder.querySelectorAll( '[data-kufs-suggestion-action-label="' + filterKey + '"]' ).forEach( function ( label ) {
			label.textContent = isVisible ? kufsText( 'uiAdded', 'Added' ) : kufsText( 'uiAdd', 'Add' );
		} );

		builder.querySelectorAll( '[data-kufs-quick-add-existing="' + filterKey + '"]' ).forEach( function ( button ) {
			var label = button.querySelector( 'i' );

			button.classList.toggle( 'is-active', isVisible );

			if ( label ) {
				label.textContent = isVisible ? kufsText( 'uiAdded', 'Added' ) : kufsText( 'uiAdd', 'Add' );
			}
		} );

		builder.querySelectorAll( '[data-kufs-summary-chip="' + filterKey + '"]' ).forEach( function ( chip ) {
			chip.classList.toggle( 'is-hidden', ! isVisible );
		} );

		refreshCount();
		updateSortOrders();
	}

	builder.querySelectorAll( '[data-kufs-set-filter-toggle]' ).forEach( function ( input ) {
		input.addEventListener( 'change', function () {
			setFilterVisible( getFilterKey( input, 'data-kufs-set-filter-toggle' ), input.checked );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-edit-filter]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			var filterKey = getFilterKey( button, 'data-kufs-edit-filter' );
			var card = button.closest( '[data-kufs-sortable-card]' );
			var editor = builder.querySelector( '[data-kufs-filter-editor="' + filterKey + '"]' );
			var isOpen = editor ? editor.classList.contains( 'is-hidden' ) : false;

			if ( ! editor ) {
				return;
			}

			editor.classList.toggle( 'is-hidden', ! isOpen );
			if ( card ) {
				card.classList.toggle( 'is-editing', isOpen );
			}
			button.textContent = isOpen ? kufsText( 'uiDone', 'Done' ) : kufsText( 'uiEdit', 'Edit' );
		} );
	} );

	// On/off switch: an "off" filter stays in the set with its settings but is hidden on the storefront.
	function setFilterActive( filterKey, isActive ) {
		builder.querySelectorAll( '[data-kufs-filter-active-input="' + filterKey + '"]' ).forEach( function ( input ) {
			input.value = isActive ? '1' : '0';
		} );

		builder.querySelectorAll( '[data-kufs-filter-active-switch="' + filterKey + '"]' ).forEach( function ( toggle ) {
			var label = toggle.querySelector( '[data-kufs-filter-active-label]' );

			toggle.classList.toggle( 'is-active', isActive );
			toggle.setAttribute( 'aria-checked', isActive ? 'true' : 'false' );

			if ( label ) {
				label.textContent = isActive ? kufsText( 'uiOn', 'On' ) : kufsText( 'uiOff', 'Off' );
			}
		} );

		builder.querySelectorAll( '[data-kufs-sortable-card][data-kufs-set-filter="' + filterKey + '"]' ).forEach( function ( card ) {
			card.classList.toggle( 'is-inactive', ! isActive );
		} );

		builder.querySelectorAll( '[data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( preview ) {
			var card = builder.querySelector( '[data-kufs-sortable-card][data-kufs-set-filter="' + filterKey + '"]' );

			preview.classList.toggle( 'is-hidden', ! isActive || ( card && card.classList.contains( 'is-not-generated' ) ) );
		} );

		refreshCount();
	}

	builder.querySelectorAll( '[data-kufs-filter-active-switch]' ).forEach( function ( toggle ) {
		toggle.addEventListener( 'click', function () {
			var filterKey = getFilterKey( toggle, 'data-kufs-filter-active-switch' );

			setFilterActive( filterKey, ! isFilterActive( filterKey ) );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-remove-filter]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			var filterKey = getFilterKey( button, 'data-kufs-remove-filter' );

			builder.querySelectorAll( '[data-kufs-set-filter-toggle="' + filterKey + '"]' ).forEach( function ( input ) {
				input.checked = false;
			} );

			setFilterVisible( filterKey, false );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-source-template]' ).forEach( function ( select ) {
		select.addEventListener( 'change', function () {
			var filterKey = getFilterKey( select, 'data-kufs-source-template' );
			var option = select.options[ select.selectedIndex ];
			var labelInput = builder.querySelector( '[data-kufs-label-input="' + filterKey + '"]' );
			var sourceTypeInput = builder.querySelector( '[data-kufs-source-type-input="' + filterKey + '"]' );
			var sourceKeySelect = builder.querySelector( '[data-kufs-source-key-select="' + filterKey + '"]' );
			var sourceKeyText = builder.querySelector( '[data-kufs-source-key-text="' + filterKey + '"]' );
			var termInput = builder.querySelector( '[data-kufs-term-values="' + filterKey + '"]' );
			var toggleInput = builder.querySelector( '[data-kufs-set-filter-toggle="' + filterKey + '"]' );
			var terms = [];
			var sourceKey = '';

			if ( ! option || ! option.value ) {
				return;
			}

			sourceKey = option.getAttribute( 'data-source-key' ) || option.value;

			try {
				terms = JSON.parse( option.getAttribute( 'data-terms' ) || '[]' );
			} catch ( error ) {
				terms = [];
			}

			if ( labelInput ) {
				labelInput.value = option.getAttribute( 'data-label' ) || labelInput.value;
				dispatchFieldEvent( labelInput, 'input' );
			}

			if ( sourceTypeInput ) {
				sourceTypeInput.value = option.getAttribute( 'data-source-type' ) || sourceTypeInput.value;
				dispatchFieldEvent( sourceTypeInput, 'change' );
			}

			if ( sourceKeySelect ) {
				sourceKeySelect.value = sourceKey;
				dispatchFieldEvent( sourceKeySelect, 'change' );
			}

			if ( sourceKeyText ) {
				sourceKeyText.value = sourceKey;
				dispatchFieldEvent( sourceKeyText, 'input' );
			}

			enableSourceTermCreation( filterKey );

			if ( termInput ) {
				termInput.value = normalizeTermOptions( terms ).map( function ( option ) {
					return option.label;
				} ).join( "\n" );
				dispatchFieldEvent( termInput, 'input' );
			}

			setTermOptions( filterKey, terms );

			if ( toggleInput && ! toggleInput.checked ) {
				toggleInput.checked = true;
				dispatchFieldEvent( toggleInput, 'change' );
			}
		} );
	} );

	builder.querySelectorAll( '[data-kufs-open-add-filter]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			openAddFilterModal( button.getAttribute( 'data-kufs-focus-filter' ) || '' );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-close-add-filter]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			closeAddFilterModal();
		} );
	} );

	builder.querySelectorAll( '[data-kufs-add-current-filter]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			addCurrentFilterFromModal();
		} );
	} );

	builder.querySelectorAll( '[data-kufs-quick-add-toggle]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			var quickAdd = button.closest( '[data-kufs-quick-add]' );

			setQuickAddExpanded( quickAdd, button.getAttribute( 'aria-expanded' ) !== 'true' );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-quick-add-existing]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			addExistingFilterFromQuickPick( button.getAttribute( 'data-kufs-quick-add-existing' ) || '' );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-quick-add-template]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			addTemplateFilterFromQuickPick( button );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-open-suggestions]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			openSuggestionsSidebar();
		} );
	} );

	builder.querySelectorAll( '[data-kufs-close-suggestions]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			closeSuggestionsSidebar();
		} );
	} );

	if ( paginationMode ) {
		paginationMode.addEventListener( 'change', refreshPaginationFields );
		refreshPaginationFields();
	}

	builder.addEventListener( 'change', function ( event ) {
		var placementInput = event.target.closest( '[data-kufs-placement-input]' );
		var filterKey;

		if ( ! placementInput || ! placementInput.checked ) {
			return;
		}

		filterKey = getFilterKey( placementInput, 'data-kufs-placement-input' );

		builder.querySelectorAll( '[data-kufs-placement-input="' + filterKey + '"]' ).forEach( function ( input ) {
			if ( input.value === placementInput.value ) {
				input.checked = true;
			}
		} );
	} );

	// A click on the empty part of the box, around the chips, opens the list too.
	if ( categoryControl && categoryToggle ) {
		categoryControl.addEventListener( 'click', function ( event ) {
			if ( event.target === categoryControl || event.target === categoryChips ) {
				categoryToggle.click();
			}
		} );
	}

	if ( categoryToggle ) {
		categoryToggle.addEventListener( 'click', function () {
			setCategoryPanelOpen( categoryPanel ? categoryPanel.classList.contains( 'is-hidden' ) : false );
		} );
	}

	if ( categorySelectAll ) {
		categorySelectAll.addEventListener( 'change', function () {
			categoryOptions.forEach( function ( option ) {
				option.checked = categorySelectAll.checked;
				option.indeterminate = false;
			} );

			refreshCategorySummary();
		} );
	}

	builder.querySelectorAll( '[data-kufs-category-clear]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			categoryOptions.forEach( function ( option ) {
				option.checked = false;
				option.indeterminate = false;
			} );

			refreshCategorySummary();
			setCategoryPanelOpen( false );

			if ( categoryToggle ) {
				categoryToggle.focus();
			}
		} );
	} );

	categoryOptions.forEach( function ( option ) {
		option.addEventListener( 'change', function () {
			getCategoryDescendants( option.value ).forEach( function ( child ) {
				child.checked = option.checked;
				child.indeterminate = false;
			} );

			refreshCategorySummary();
		} );
	} );

	var sortableFilters = builder.querySelector( '[data-kufs-sortable-filters]' );

	if ( sortableFilters ) {
		var Sortable = window.Draggable && window.Draggable.Sortable ? window.Draggable.Sortable : null;

		if ( Sortable ) {
			var sortable = new Sortable( [ sortableFilters ], getSortableAnimationOptions( '[data-kufs-sortable-card]:not(.is-not-generated)', '[data-kufs-drag-handle]' ) );

			sortable.on( 'mirror:created', collapseSortableMirror );

			sortable.on( 'drag:start', function ( event ) {
				setSortableDragActive( event.source );
			} );

			sortable.on( 'drag:stop', function ( event ) {
				clearSortableDragActive( event.source );

				window.setTimeout( updateSortOrders, 0 );
			} );

			sortable.on( 'sortable:stop', function () {
				window.setTimeout( updateSortOrders, 0 );
			} );
		} else {
			var pointerDrag = {
				card: null,
				pointerId: null
			};

			sortableFilters.querySelectorAll( '[data-kufs-drag-handle]' ).forEach( function ( handle ) {
				handle.addEventListener( 'pointerdown', function ( event ) {
					var card = handle.closest( '[data-kufs-sortable-card]' );

					if ( ! card || card.classList.contains( 'is-not-generated' ) ) {
						return;
					}

					event.preventDefault();
					pointerDrag.card = card;
					pointerDrag.pointerId = event.pointerId;
					setSortableDragActive( card );

					if ( handle.setPointerCapture ) {
						handle.setPointerCapture( event.pointerId );
					}
				} );
			} );

			document.addEventListener( 'pointermove', function ( event ) {
				if ( ! pointerDrag.card || pointerDrag.pointerId !== event.pointerId ) {
					return;
				}

				event.preventDefault();
				moveDraggingCard( sortableFilters, pointerDrag.card, event.clientY );
			} );

			document.addEventListener( 'pointerup', function ( event ) {
				if ( ! pointerDrag.card || pointerDrag.pointerId !== event.pointerId ) {
					return;
				}

				clearSortableDragActive( pointerDrag.card );
				pointerDrag.card = null;
				pointerDrag.pointerId = null;
				updateSortOrders();
			} );

			document.addEventListener( 'pointercancel', function ( event ) {
				if ( ! pointerDrag.card || pointerDrag.pointerId !== event.pointerId ) {
					return;
				}

				clearSortableDragActive( pointerDrag.card );
				pointerDrag.card = null;
				pointerDrag.pointerId = null;
				updateSortOrders();
			} );
		}
	}

	initTermOptionSortables();
	bindIconGalleryTriggers();

	document.addEventListener( 'keydown', function ( event ) {
		if ( event.key === 'Escape' && addFilterModal && ! addFilterModal.classList.contains( 'is-hidden' ) ) {
			closeAddFilterModal();
		}

		if ( event.key === 'Escape' && suggestionsSidebar && ! suggestionsSidebar.classList.contains( 'is-hidden' ) ) {
			closeSuggestionsSidebar();
		}

		if ( event.key === 'Escape' && categoryPanel && ! categoryPanel.classList.contains( 'is-hidden' ) ) {
			setCategoryPanelOpen( false );
		}
	} );

	document.addEventListener( 'click', function ( event ) {
		if ( ! categoryMultiselect || ! categoryPanel || categoryPanel.classList.contains( 'is-hidden' ) ) {
			return;
		}

		if ( categoryMultiselect.contains( event.target ) ) {
			return;
		}

		setCategoryPanelOpen( false );
	} );
builder.querySelectorAll( '[data-kufs-editor-tab]' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			var target = getFilterKey( button, 'data-kufs-editor-tab' );

			builder.querySelectorAll( '[data-kufs-editor-tab]' ).forEach( function ( tab ) {
				tab.classList.toggle( 'is-active', tab === button );
			} );

			builder.querySelectorAll( '[data-kufs-editor-tab-panel]' ).forEach( function ( panel ) {
				panel.classList.toggle( 'is-active', panel.getAttribute( 'data-kufs-editor-tab-panel' ) === target );
			} );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-label-input]' ).forEach( function ( input ) {
		input.addEventListener( 'input', function () {
			var filterKey = getFilterKey( input, 'data-kufs-label-input' );
			var value = input.value.trim() || input.defaultValue;

			builder.querySelectorAll( '[data-kufs-set-filter="' + filterKey + '"] [data-kufs-preview-title], [data-kufs-sidebar-preview-filter="' + filterKey + '"] [data-kufs-preview-title]' ).forEach( function ( title ) {
				title.textContent = value;
			} );

			builder.querySelectorAll( '[data-kufs-library-item="' + filterKey + '"] [data-kufs-library-label]' ).forEach( function ( title ) {
				title.textContent = value;
			} );

			builder.querySelectorAll( '[data-kufs-summary-chip="' + filterKey + '"]' ).forEach( function ( chip ) {
				chip.textContent = value;
			} );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-source-type-input]' ).forEach( function ( select ) {
		select.addEventListener( 'change', function () {
			var filterKey = getFilterKey( select, 'data-kufs-source-type-input' );

			syncNamedItemControls( select );
			syncSourceKeyControl( filterKey );
			enableSourceTermCreation( filterKey );
			refreshFilterUiType( filterKey, builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' ) ? builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' ).value : 'checkbox' );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-source-key-text]' ).forEach( function ( input ) {
		input.addEventListener( 'input', function () {
			var filterKey = getFilterKey( input, 'data-kufs-source-key-text' );
			var value = input.value.trim() || input.defaultValue;
			var option = getSourceKeyOption( filterKey, value );

			if ( option ) {
				applySourceKeyOption( filterKey, option, true );
			} else {
				setCustomSourceKeyMode( filterKey, value );
				refreshFilterUiType( filterKey, builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' ) ? builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' ).value : 'checkbox' );
			}
		} );
	} );

	builder.querySelectorAll( '[data-kufs-source-key-select]' ).forEach( function ( select ) {
		syncSourceKeyControl( getFilterKey( select, 'data-kufs-source-key-select' ) );

		select.addEventListener( 'change', function () {
			var filterKey = getFilterKey( select, 'data-kufs-source-key-select' );
			var option = select.options[ select.selectedIndex ];
			var value = select.value;

			if ( value === '__custom__' ) {
				setCustomSourceKeyMode( filterKey, '' );
				builder.querySelectorAll( '[data-kufs-source-key-text="' + filterKey + '"]' ).forEach( function ( input ) {
					input.focus();
				} );
				return;
			}

			applySourceKeyOption( filterKey, option, true );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-term-values]' ).forEach( function ( input ) {
		input.addEventListener( 'input', function () {
			var filterKey = getFilterKey( input, 'data-kufs-term-values' );
			var terms = input.value.split( /[\n,]+/ ).map( function ( term ) {
				return term.trim();
			} ).filter( Boolean );

			setPreviewTerms( filterKey, terms );
		} );
	} );

	builder.addEventListener( 'click', function ( event ) {
		var addButton = event.target.closest( '[data-kufs-add-term-option]' );
		var editButton = event.target.closest( '[data-kufs-edit-term-option]' );
		var removeButton = event.target.closest( '[data-kufs-remove-term-option]' );
		var filterKey;
		var list;
		var row;
		var panel;
		var addRow;
		var sourceList;
		var sourceRowIndex;
		var nextItemIndex;
		var newOption;

		if ( addButton && builder.contains( addButton ) ) {
			filterKey = getFilterKey( addButton, 'data-kufs-add-term-option' );
			list = addButton.closest( '[data-kufs-term-option-list]' ) || builder.querySelector( '[data-kufs-term-option-list="' + filterKey + '"]' );

			if ( ! list ) {
				return;
			}

			event.preventDefault();
			nextItemIndex = Array.prototype.slice.call( list.querySelectorAll( '[data-kufs-term-option-row]' ) ).length + 1;
			newOption = {
				label: kufsText( 'uiNewItem', 'New item' ) + ' ' + nextItemIndex,
				value: 'new-item-' + nextItemIndex,
				sourceValue: 'new-item-' + nextItemIndex
			};
			builder.querySelectorAll( '[data-kufs-term-option-list="' + filterKey + '"]' ).forEach( function ( targetList ) {
				var targetRow = createTermOptionRow( filterKey, newOption, true );
				var targetAddRow = targetList.querySelector( '[data-kufs-term-option-add-row]' );

				if ( targetAddRow ) {
					targetList.insertBefore( targetRow, targetAddRow );
				} else {
					targetList.appendChild( targetRow );
				}

				if ( targetList === list ) {
					row = targetRow;
				}
			} );
			enableSourceTermCreation( filterKey );
			syncTermOptionIndexes( filterKey );
			panel = row.querySelector( '[data-kufs-term-option-panel]' );
			row.classList.add( 'is-open' );
			if ( panel ) {
				panel.classList.remove( 'is-hidden' );
			}
			syncTermOptionTextarea( filterKey );
			return;
		}

		row = ( editButton || removeButton ) ? event.target.closest( '[data-kufs-term-option-row]' ) : null;

		if ( ! row ) {
			return;
		}

		list = row.closest( '[data-kufs-term-option-list]' );
		filterKey = list ? getFilterKey( list, 'data-kufs-term-option-list' ) : '';

		if ( ! filterKey ) {
			return;
		}

		event.preventDefault();

		if ( editButton ) {
			panel = row.querySelector( '[data-kufs-term-option-panel]' );
			row.classList.toggle( 'is-open' );
			if ( panel ) {
				panel.classList.toggle( 'is-hidden' );
			}
			return;
		}

		if ( removeButton ) {
			sourceList = row.closest( '[data-kufs-term-option-list]' );
			sourceRowIndex = sourceList ? Array.prototype.slice.call( sourceList.querySelectorAll( '[data-kufs-term-option-row]' ) ).indexOf( row ) : -1;

			builder.querySelectorAll( '[data-kufs-term-option-list="' + filterKey + '"]' ).forEach( function ( targetList ) {
				var targetRows = Array.prototype.slice.call( targetList.querySelectorAll( '[data-kufs-term-option-row]' ) );

				if ( targetRows[ sourceRowIndex ] ) {
					targetRows[ sourceRowIndex ].remove();
				}
			} );
			syncTermOptionIndexes( filterKey );
			syncTermOptionTextarea( filterKey );
		}
	} );

	builder.addEventListener( 'input', function ( event ) {
		var input = event.target.closest( '[data-kufs-term-option-label], [data-kufs-term-option-value]' );
		var row = input ? input.closest( '[data-kufs-term-option-row]' ) : null;
		var list = row ? row.closest( '[data-kufs-term-option-list]' ) : null;
		var filterKey = list ? getFilterKey( list, 'data-kufs-term-option-list' ) : '';

		if ( ! input || ! row || ! filterKey ) {
			return;
		}

		refreshTermOptionRow( row, filterKey );
		// A meta field option matches the typed value, so its hidden source value follows it on saved rows too.
		if ( ( row.hasAttribute( 'data-kufs-new-term-option' ) || 'meta' === getCurrentSourceType( filterKey ) ) && input.hasAttribute( 'data-kufs-term-option-value' ) ) {
			var sourceInput = row.querySelector( '[data-kufs-term-option-source-value]' );
			if ( sourceInput ) {
				sourceInput.value = input.value;
			}
		}
		syncTermOptionTextarea( filterKey );
	} );

	// Meta field options: the hidden source value is never edited directly, so set it from each row's
	// value (or label) before saving. Rows made for another source type ("option-1") are corrected too.
	function syncMetaTermSourceValues() {
		builder.querySelectorAll( '[data-kufs-term-option-list]' ).forEach( function ( list ) {
			var filterKey = getFilterKey( list, 'data-kufs-term-option-list' );

			if ( ! filterKey || 'meta' !== getCurrentSourceType( filterKey ) ) {
				return;
			}

			list.querySelectorAll( '[data-kufs-term-option-row]' ).forEach( function ( row ) {
				var labelInput = row.querySelector( '[data-kufs-term-option-label]' );
				var valueInput = row.querySelector( '[data-kufs-term-option-value]' );
				var sourceInput = row.querySelector( '[data-kufs-term-option-source-value]' );
				var value = valueInput ? valueInput.value.trim() : '';

				if ( sourceInput ) {
					sourceInput.value = value || ( labelInput ? labelInput.value.trim() : '' );
				}
			} );
		} );
	}

	builder.addEventListener( 'submit', syncMetaTermSourceValues, true );
builder.addEventListener( 'input', function ( event ) {
		syncNamedItemControls( event.target );
	} );

	builder.addEventListener( 'change', function ( event ) {
		var uiSelect = event.target.closest( '[data-kufs-ui-select]' );

		syncNamedItemControls( event.target );

		if ( uiSelect && builder.contains( uiSelect ) ) {
			refreshFilterUiType( getFilterKey( uiSelect, 'data-kufs-ui-select' ), uiSelect.value );
		}
} );
builder.querySelectorAll( '[data-kufs-ui-select]' ).forEach( function ( select ) {
		refreshFilterUiType( getFilterKey( select, 'data-kufs-ui-select' ), select.value );
	} );

		builder.querySelectorAll( '[data-kufs-icon-set-select]' ).forEach( function ( select ) {
			select.addEventListener( 'change', function () {
				var filterKey = getFilterKey( select, 'data-kufs-icon-set-select' );
				var uiSelect = builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' );

				builder.querySelectorAll( '[data-kufs-preview-filter="' + filterKey + '"], [data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( panel ) {
					renderPreviewControl( panel, uiSelect ? uiSelect.value : 'icon_labels' );
				} );
				builder.querySelectorAll( '[data-kufs-term-option-list="' + filterKey + '"] [data-kufs-term-option-icon-field]' ).forEach( function ( field ) {
					refreshTermOptionIconPreview( field, filterKey );
				} );
			} );
		} );

		builder.addEventListener( 'click', function ( event ) {
			var trigger = event.target.closest( '[data-kufs-open-icon-gallery]' );
			var row = trigger ? trigger.closest( '[data-kufs-term-option-row]' ) : null;

			if ( ! trigger || ! row ) {
				return;
			}

			event.preventDefault();
			openIconGallery( row );
		} );

	builder.querySelectorAll( '[data-kufs-selection-mode-select]' ).forEach( function ( select ) {
		select.addEventListener( 'change', function () {
			var filterKey = getFilterKey( select, 'data-kufs-selection-mode-select' );
			var uiSelect = builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' );
			var uiType = uiSelect ? uiSelect.value : 'checkbox';

			builder.querySelectorAll( '[data-kufs-preview-filter="' + filterKey + '"], [data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( panel ) {
				renderPreviewControl( panel, uiType );
			} );
		} );
	} );

	builder.querySelectorAll( '[data-kufs-range-min], [data-kufs-range-max]' ).forEach( function ( input ) {
		input.addEventListener( 'input', function () {
			var filterKey = input.getAttribute( 'data-kufs-range-min' ) || input.getAttribute( 'data-kufs-range-max' );
			var uiSelect = builder.querySelector( '[data-kufs-ui-select="' + filterKey + '"]' );

			if ( ! uiSelect || uiSelect.value !== 'range' ) {
				return;
			}

			builder.querySelectorAll( '[data-kufs-preview-filter="' + filterKey + '"], [data-kufs-sidebar-preview-filter="' + filterKey + '"]' ).forEach( function ( panel ) {
				renderPreviewControl( panel, 'range' );
			} );
		} );
	} );

	var setNameInput = builder.querySelector( '[data-kufs-set-name-input]' );

	if ( setNameInput ) {
		setNameInput.addEventListener( 'input', function () {
			var value = setNameInput.value.trim() || setNameInput.defaultValue;

			builder.querySelectorAll( '[data-kufs-set-preview-name]' ).forEach( function ( target ) {
				target.textContent = value;
			} );
		} );
	}

	builder.addEventListener( 'submit', function ( event ) {
		var ajaxUrl = window.kufsAdmin && window.kufsAdmin.ajaxUrl ? window.kufsAdmin.ajaxUrl : window.ajaxurl;
		var messages = window.kufsAdmin && window.kufsAdmin.i18n ? window.kufsAdmin.i18n : {};
		var formData;

		if ( ! ajaxUrl || ! window.fetch || builder.classList.contains( 'is-saving' ) ) {
			return;
		}

		event.preventDefault();
		updateSortOrders();

		builder.querySelectorAll( '[data-kufs-source-key-select]' ).forEach( function ( select ) {
			var filterKey = getFilterKey( select, 'data-kufs-source-key-select' );

			if ( ! select.disabled && select.value && select.value !== '__custom__' ) {
				setSourceKeyValue( filterKey, select.value, select );
			}
		} );

		formData = buildFilterSetFormData();
		formData.set( 'action', 'kufs_ajax_save_filter_set' );

		setSavingState( true );
		showAjaxNotice( messages.saving || 'Saving filter set...', 'success' );

		window.fetch( ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			body: formData
		} ).then( function ( response ) {
			return response.json();
		} ).then( function ( payload ) {
			var data = payload && payload.data ? payload.data : {};
			var filterSetIdInput = builder.querySelector( '[data-kufs-filter-set-id]' );

			if ( ! payload || ! payload.success ) {
				throw new Error( data.message || messages.saveError || 'Could not save the filter set. Please try again.' );
			}

			if ( filterSetIdInput && data.filterSetId ) {
				filterSetIdInput.value = String( data.filterSetId );
			}

			if ( data.editUrl && window.history && window.history.replaceState ) {
				window.history.replaceState( null, '', data.editUrl );
			}

			showAjaxNotice( data.message || messages.saved || 'Filter set saved.', 'success' );
		} ).catch( function ( error ) {
			showAjaxNotice( error.message || messages.saveError || 'Could not save the filter set. Please try again.', 'error' );
		} ).finally( function () {
			setSavingState( false );
			builder.querySelectorAll( '[data-kufs-source-key-select]' ).forEach( function ( select ) {
				syncSourceKeyControl( getFilterKey( select, 'data-kufs-source-key-select' ) );
			} );
		} );
	} );

	builder.addEventListener( 'click', function ( event ) {
			var pill = event.target.closest( '.kufs-pill-preview button, .kufs-icon-preview button' );
		var toggle = event.target.closest( '.kufs-toggle-preview' );

		if ( pill && builder.contains( pill ) ) {
				var wrap = pill.closest( '.kufs-pill-preview, .kufs-icon-preview' );
			var selectionMode = wrap ? wrap.getAttribute( 'data-kufs-selection-mode' ) : 'single';

			if ( wrap && selectionMode !== 'multiple' ) {
				wrap.querySelectorAll( 'button' ).forEach( function ( button ) {
					button.classList.remove( 'is-active' );
				} );
			}

			if ( selectionMode === 'multiple' ) {
				pill.classList.toggle( 'is-active' );
			} else {
				pill.classList.add( 'is-active' );
			}
		}

		if ( toggle && builder.contains( toggle ) ) {
			var isOn = ! toggle.classList.contains( 'is-on' );

			toggle.classList.toggle( 'is-on', isOn );
			toggle.setAttribute( 'aria-pressed', isOn ? 'true' : 'false' );
		}
	} );

	builder.addEventListener( 'input', function ( event ) {
		var rangeInput = event.target.closest( '[data-kufs-preview-range]' );
		var stepperInput = event.target.closest( '[data-kufs-stepper-preview-range]' );

		if ( rangeInput && builder.contains( rangeInput ) ) {
			var preview = rangeInput.closest( '.kufs-range-preview' );
			var filterPanel = rangeInput.closest( '[data-kufs-preview-filter], [data-kufs-sidebar-preview-filter]' );
			var filterKey = filterPanel ? filterPanel.getAttribute( 'data-kufs-preview-filter' ) || filterPanel.getAttribute( 'data-kufs-sidebar-preview-filter' ) : '';
			updateRangePreview( preview, filterKey );
		}

		if ( stepperInput && builder.contains( stepperInput ) ) {
			updateStepperPreview( stepperInput.closest( '.kufs-stepper-preview' ) );
		}
	} );

	builder.querySelectorAll( '.kufs-range-preview' ).forEach( function ( preview ) {
		var filterPanel = preview.closest( '[data-kufs-preview-filter], [data-kufs-sidebar-preview-filter]' );
		var filterKey = filterPanel ? filterPanel.getAttribute( 'data-kufs-preview-filter' ) || filterPanel.getAttribute( 'data-kufs-sidebar-preview-filter' ) : '';

		updateRangePreview( preview, filterKey );
	} );

	builder.querySelectorAll( '.kufs-stepper-preview' ).forEach( function ( preview ) {
		updateStepperPreview( preview );
	} );

	refreshCount();
	refreshAssignmentFields();
	refreshCategorySummary();
}() );

( function () {
	document.querySelectorAll( '[data-kufs-guides-notification-toggle]' ).forEach( function ( toggle ) {
		toggle.addEventListener( 'click', function () {
			var notification = toggle.closest( '[data-kufs-guides-notification]' );
			var panelId = toggle.getAttribute( 'aria-controls' );
			var panel = panelId ? document.getElementById( panelId ) : null;

			if ( ! notification || ! panel ) {
				return;
			}

			var isExpanded = toggle.getAttribute( 'aria-expanded' ) === 'true';

			notification.classList.toggle( 'is-open', ! isExpanded );
			toggle.setAttribute( 'aria-expanded', isExpanded ? 'false' : 'true' );
			panel.hidden = isExpanded;
		} );
	} );
}() );


// Smart Search admin. Views (tabs, list, editor) are swapped over AJAX without reloading,
// so every handler is delegated from the page wrapper instead of bound to elements that get replaced.
( function () {
	var page = document.querySelector( '[data-kufs-smart-search-page]' );

	if ( ! page ) {
		return;
	}

	var settings = window.kufsAdmin || {};
	var messages = settings.i18n || {};
	var ajaxUrl = settings.ajaxUrl || window.ajaxurl;

	function post( fields ) {
		var formData = fields instanceof window.FormData ? fields : new window.FormData();

		if ( ! ( fields instanceof window.FormData ) ) {
			Object.keys( fields ).forEach( function ( key ) {
				formData.set( key, fields[ key ] );
			} );
		}

		return window.fetch( ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			body: formData
		} ).then( function ( response ) {
			return response.json();
		} ).then( function ( payload ) {
			var data = payload && payload.data ? payload.data : {};

			if ( ! payload || ! payload.success ) {
				var error = new Error( data.message || '' );

				error.data = data;
				throw error;
			}

			return data;
		} );
	}

	function showNotice( message, type ) {
		var notice = page.querySelector( '[data-kufs-ajax-notice]' );

		if ( ! notice ) {
			return;
		}

		notice.textContent = message || '';
		notice.classList.toggle( 'is-hidden', ! message );
		notice.classList.toggle( 'is-error', type === 'error' );
	}

	function setSwitch( button, isOn, onText, offText ) {
		var label = button.querySelector( '.kufs-status-switch__label' );

		button.classList.toggle( 'is-active', isOn );
		button.setAttribute( 'aria-checked', isOn ? 'true' : 'false' );

		if ( label ) {
			label.textContent = isOn ? onText : offText;
		}
	}

	function copyText( text ) {
		if ( window.navigator.clipboard && window.isSecureContext ) {
			return window.navigator.clipboard.writeText( text );
		}

		// Fallback for http:// admin screens, where the Clipboard API is unavailable.
		return new Promise( function ( resolve, reject ) {
			var field = document.createElement( 'textarea' );

			field.value = text;
			field.setAttribute( 'readonly', '' );
			field.style.position = 'fixed';
			field.style.opacity = '0';
			document.body.appendChild( field );
			field.select();

			try {
				document.execCommand( 'copy' ) ? resolve() : reject();
			} catch ( error ) {
				reject( error );
			}

			document.body.removeChild( field );
		} );
	}

	// Load another view (a top tab, the list or a form editor) and put its URL in the address bar.
	function loadView( url, pushHistory ) {
		var params = new window.URL( url, window.location.href ).searchParams;

		if ( ! ajaxUrl || ! window.fetch || ! window.history || ! settings.smartSearchViewNonce ) {
			window.location.href = url;
			return;
		}

		page.classList.add( 'is-loading' );

		post( {
			action: 'kufs_smart_search_view',
			_ajax_nonce: settings.smartSearchViewNonce,
			tab: params.get( 'tab' ) || '',
			form_id: params.get( 'form_id' ) || '',
			section: params.get( 'section' ) || '',
			item_id: params.get( 'item_id' ) || ''
		} ).then( function ( data ) {
			page.innerHTML = data.html;
			initView();

			if ( pushHistory ) {
				window.history.pushState( { kufsSmartSearch: true }, '', url );
			}

			window.scrollTo( 0, 0 );
		} ).catch( function () {
			window.location.href = url;
		} ).finally( function () {
			page.classList.remove( 'is-loading' );
		} );
	}

	window.addEventListener( 'popstate', function () {
		loadView( window.location.href, false );
	} );

	function showEditorTab( button ) {
		var editor = button.closest( '[data-kufs-search-form-editor]' );
		var key = button.getAttribute( 'data-kufs-search-editor-tab' );

		editor.querySelectorAll( '[data-kufs-search-editor-tab]' ).forEach( function ( tab ) {
			var isActive = tab === button;

			tab.classList.toggle( 'is-active', isActive );
			tab.setAttribute( 'aria-pressed', isActive ? 'true' : 'false' );
		} );

		editor.querySelectorAll( '[data-kufs-search-editor-panel]' ).forEach( function ( panel ) {
			panel.classList.toggle( 'is-active', panel.getAttribute( 'data-kufs-search-editor-panel' ) === key );
		} );
	}

	// Show only the chosen filter set's filters, and allow at most 3 of them.
	function syncFilterChoices( editor ) {
		var select = editor.querySelector( '[data-kufs-search-filter-set]' );
		var setId = select ? select.value : '0';
		var empty = editor.querySelector( '[data-kufs-search-filter-empty]' );
		var checked;

		if ( ! select ) {
			return;
		}

		editor.querySelectorAll( '[data-kufs-search-filter-items]' ).forEach( function ( group ) {
			var isCurrent = group.getAttribute( 'data-kufs-search-filter-items' ) === setId;

			group.classList.toggle( 'is-hidden', ! isCurrent );
			group.querySelectorAll( 'input' ).forEach( function ( input ) {
				input.disabled = ! isCurrent;
			} );
		} );

		if ( empty ) {
			empty.classList.toggle( 'is-hidden', setId !== '0' );
		}

		checked = editor.querySelectorAll( '[data-kufs-search-filter-items="' + setId + '"] [data-kufs-search-filter-item]:checked' ).length;
		editor.querySelectorAll( '[data-kufs-search-filter-items="' + setId + '"] [data-kufs-search-filter-item]' ).forEach( function ( input ) {
			input.disabled = ! input.checked && checked >= 3;
		} );
	}

	// Live preview: sample products searched in the preview's own search bar, redrawn from the unsaved form.
	var preview = { iconOpen: true, loading: false, timer: 0 };
	var sampleProducts = settings.searchPreviewProducts || [];
	var sampleSuggestions = settings.searchPreviewSuggest || {};

	function readSettings( editor ) {
		var value = function ( name, fallback ) {
			var field = editor.querySelector( '[name="' + name + '"]' );

			return field ? field.value : fallback;
		};
		var checked = function ( name ) {
			var field = editor.querySelector( '[name="' + name + '"]' );

			return !! ( field && field.checked );
		};
		var filterLabels = [];
		var terms = function ( name ) {
			return value( name, '' ).split( ',' ).map( function ( term ) {
				return term.trim().toLowerCase();
			} ).filter( Boolean );
		};

		editor.querySelectorAll( '[data-kufs-search-filter-item]:checked:not(:disabled)' ).forEach( function ( input ) {
			var label = input.parentNode.querySelector( 'span' );

			filterLabels.push( label ? label.textContent : '' );
		} );

		return {
			placeholder: value( 'placeholder', '' ),
			minChars: parseInt( value( 'min_chars', '2' ), 10 ) || 1,
			typingDelay: Math.min( 1500, Math.max( 100, parseInt( value( 'typing_delay', '300' ), 10 ) || 300 ) ),
			layout: value( 'layout', 'bar' ),
			maxResults: Math.min(
				Math.max( 1, parseInt( value( 'max_results', '5' ), 10 ) || 5 ),
				parseInt( ( editor.querySelector( '[name="max_results"]' ) || {} ).max || '5', 10 )
			),
			hideOutOfStock: checked( 'hide_out_of_stock' ),
			showImage: checked( 'show_image' ),
			showPrice: checked( 'show_price' ),
			showSku: checked( 'show_sku' ),
			showStock: checked( 'show_stock' ),
			showCategories: checked( 'show_categories' ),
			addToCart: checked( 'add_to_cart' ),
			highlight: checked( 'highlight' ),
			viewAll: checked( 'view_all' ),
			filters: checked( 'use_filters' ) ? filterLabels : [],
			resultsTarget: value( 'results_target', 'shop' ),
			noResults: value( 'no_results_message', '' ),
			showRecent: checked( 'show_recent' ),
			recentLimit: parseInt( value( 'recent_limit', '5' ), 10 ) || 5,
			showTrending: checked( 'show_trending' ),
			trendingLimit: parseInt( value( 'trending_limit', '5' ), 10 ) || 5,
			pinnedTerms: terms( 'pinned_terms' ),
			blockedTerms: terms( 'blocked_terms' ),
			showPopularCats: checked( 'show_popular_categories' ),
			emptyProducts: value( 'empty_products', 'none' )
		};
	}

	function el( tag, className, text ) {
		var node = document.createElement( tag );

		if ( className ) {
			node.className = className;
		}

		if ( typeof text === 'string' ) {
			node.textContent = text;
		}

		return node;
	}

	function searchIcon() {
		var svg = document.createElementNS( 'http://www.w3.org/2000/svg', 'svg' );

		svg.setAttribute( 'viewBox', '0 0 24 24' );
		svg.setAttribute( 'width', '16' );
		svg.setAttribute( 'height', '16' );
		svg.setAttribute( 'aria-hidden', 'true' );
		svg.innerHTML = '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"></circle><path d="M20 20l-3.5-3.5" fill="none" stroke="currentColor" stroke-width="2"></path>';
		return svg;
	}

	// Product name with the search words in bold.
	function highlighted( name, term, enabled ) {
		var wrap = el( 'span' );
		var words = term.split( /\s+/ ).filter( Boolean ).map( function ( word ) {
			return word.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );
		} );

		if ( ! enabled || ! words.length ) {
			wrap.textContent = name;
			return wrap;
		}

		name.split( new RegExp( '(' + words.join( '|' ) + ')', 'ig' ) ).forEach( function ( part, index ) {
			wrap.appendChild( index % 2 ? el( 'strong', '', part ) : document.createTextNode( part ) );
		} );

		return wrap;
	}

	// The header, body and search bar are built once, so typing in the bar never loses focus.
	function buildPreviewShell( frame ) {
		var header = el( 'div', 'kufs-search-preview__header' );
		var iconButton = el( 'button', 'kufs-search-preview__icon' );
		var body = el( 'div', 'kufs-search-preview__body' );
		var bar = el( 'label', 'kufs-search-preview__bar' );
		var input = el( 'input' );

		frame.textContent = '';
		iconButton.type = 'button';
		iconButton.setAttribute( 'aria-label', kufsText( 'uiOpenSearch', 'Open search' ) );
		iconButton.setAttribute( 'data-kufs-preview-icon', '' );
		iconButton.appendChild( searchIcon() );
		header.appendChild( iconButton );

		input.type = 'search';
		input.autocomplete = 'off';
		input.setAttribute( 'aria-label', kufsText( 'uiSearch', 'Search' ) );
		input.setAttribute( 'data-kufs-preview-input', '' );
		bar.appendChild( searchIcon() );
		bar.appendChild( input );
		body.setAttribute( 'data-kufs-preview-body', '' );
		body.appendChild( bar );
		body.appendChild( el( 'div', 'kufs-search-preview__results' ) );

		frame.appendChild( header );
		frame.appendChild( body );
	}

	function renderPreview( editor ) {
		var box = editor ? editor.querySelector( '[data-kufs-search-preview]' ) : null;
		var frame = box ? box.querySelector( '[data-kufs-preview-frame]' ) : null;
		var urlTarget = box ? box.querySelector( '[data-kufs-preview-url]' ) : null;
		var s;
		var input;
		var term;
		var body;
		var results;
		var products;
		var url;

		if ( ! frame ) {
			return;
		}

		if ( ! frame.querySelector( '[data-kufs-preview-input]' ) ) {
			buildPreviewShell( frame );
		}

		s = readSettings( editor );
		input = frame.querySelector( '[data-kufs-preview-input]' );
		input.placeholder = s.placeholder;
		term = input.value.trim();
		body = frame.querySelector( '[data-kufs-preview-body]' );
		results = frame.querySelector( '.kufs-search-preview__results' );

		// The header only holds the search icon, so it is shown only for the icon and overlay layouts.
		frame.querySelector( '.kufs-search-preview__header' ).hidden = s.layout === 'bar';
		body.hidden = s.layout !== 'bar' && ! preview.iconOpen;
		body.classList.toggle( 'is-overlay', s.layout === 'overlay' );
		results.textContent = '';

		if ( term.length >= s.minChars ) {
			var dropdown = el( 'div', 'kufs-search-preview__dropdown' );

			if ( s.filters.length ) {
				var chips = el( 'div', 'kufs-search-preview__chips' );

				s.filters.forEach( function ( label ) {
					chips.appendChild( el( 'span', '', label + ' ▾' ) );
				} );
				dropdown.appendChild( chips );
			}

			products = sampleProducts.filter( function ( product ) {
				return ! s.hideOutOfStock || product.inStock;
			} );

			if ( preview.loading ) {
				dropdown.appendChild( el( 'div', 'kufs-search-preview__note', messages.previewLoading || 'Searching...' ) );
			} else {
				if ( s.showCategories ) {
					var categories = products.map( function ( product ) {
						return product.category;
					} ).filter( function ( category, index, list ) {
						return list.indexOf( category ) === index;
					} );

					dropdown.appendChild( el( 'div', 'kufs-search-preview__cats', ( messages.previewCategories || 'Categories:' ) + ' ' + categories.join( ' · ' ) ) );
				}

				products.slice( 0, s.maxResults ).forEach( function ( product ) {
					var item = el( 'div', 'kufs-search-preview__item' );
					var info = el( 'span', 'kufs-search-preview__info' );
					var meta = [];

					if ( s.showImage ) {
						item.appendChild( el( 'span', 'kufs-search-preview__thumb' ) );
					}

					info.appendChild( highlighted( product.name, term, s.highlight ) );

					if ( s.showSku ) {
						meta.push( kufsText( 'uiSku', 'SKU: %s' ).replace( '%s', product.sku ) );
					}

					if ( s.showStock ) {
						meta.push( product.inStock ? ( messages.previewInStock || 'In stock' ) : ( messages.previewOutOfStock || 'Out of stock' ) );
					}

					if ( meta.length ) {
						info.appendChild( el( 'small', '', meta.join( ' · ' ) ) );
					}

					item.appendChild( info );

					if ( s.showPrice ) {
						item.appendChild( el( 'span', 'kufs-search-preview__price', product.price ) );
					}

					if ( s.addToCart ) {
						item.appendChild( el( 'span', 'kufs-search-preview__cart', '+' ) );
					}

					dropdown.appendChild( item );
				} );

				if ( s.viewAll ) {
					dropdown.appendChild( el( 'div', 'kufs-search-preview__all', ( messages.previewViewAll || 'View all %d results' ).replace( '%d', String( products.length ) ) + ' →' ) );
				}
			}

			results.appendChild( dropdown );
		} else if ( term ) {
			results.appendChild( el( 'div', 'kufs-search-preview__note', ( messages.previewTypeMore || 'Type at least %d characters to see results.' ).replace( '%d', String( s.minChars ) ) ) );
		} else {
			var suggestions = buildSuggestions( s );

			results.appendChild( suggestions || el( 'div', 'kufs-search-preview__note', messages.previewHint || 'Type in the search bar above to try it.' ) );
		}

		if ( urlTarget ) {
			if ( s.resultsTarget === 'woocommerce' ) {
				url = new window.URL( box.getAttribute( 'data-search-url' ) || '/', window.location.href );
				url.searchParams.set( 's', term );
				url.searchParams.set( 'post_type', 'product' );
			} else {
				url = new window.URL( box.getAttribute( 'data-shop-url' ) || '/', window.location.href );
				url.searchParams.set( 'kufs_search', term );
			}

			urlTarget.textContent = url.href;
		}
	}

	// What the empty search box offers: recent and trending searches, popular categories, products.
	function buildSuggestions( s ) {
		var dropdown = el( 'div', 'kufs-search-preview__dropdown kufs-search-preview__suggest' );
		var count = 0;
		var addGroup = function ( title, items ) {
			var group = el( 'div', 'kufs-search-preview__group' );
			var chips = el( 'div', 'kufs-search-preview__chips' );

			if ( ! items.length ) {
				return;
			}

			group.appendChild( el( 'strong', '', title ) );
			items.forEach( function ( item ) {
				var chip = el( 'button', '', item );

				chip.type = 'button';
				chip.setAttribute( 'data-kufs-preview-suggestion', item );
				chips.appendChild( chip );
			} );
			group.appendChild( chips );
			dropdown.appendChild( group );
			count++;
		};
		var trending;

		if ( s.showRecent ) {
			addGroup( messages.previewRecent || 'Recent searches', ( sampleSuggestions.recent || [] ).slice( 0, s.recentLimit ) );
		}

		if ( s.showTrending ) {
			trending = s.pinnedTerms.concat( sampleSuggestions.trending || [] ).filter( function ( term, index, list ) {
				return list.indexOf( term ) === index && s.blockedTerms.indexOf( term.toLowerCase() ) === -1;
			} );
			addGroup( messages.previewTrending || 'Trending', trending.slice( 0, s.trendingLimit ) );
		}

		if ( s.showPopularCats ) {
			addGroup( messages.previewPopularCats || 'Popular categories', sampleSuggestions.categories || [] );
		}

		if ( s.emptyProducts && s.emptyProducts !== 'none' ) {
			var group = el( 'div', 'kufs-search-preview__group' );
			var labels = messages.previewEmptyProducts || {};

			group.appendChild( el( 'strong', '', labels[ s.emptyProducts ] || '' ) );
			dropdown.appendChild( group );
			sampleProducts.filter( function ( product ) {
				return ! s.hideOutOfStock || product.inStock;
			} ).slice( 0, 2 ).forEach( function ( product ) {
				var item = el( 'div', 'kufs-search-preview__item' );
				var info = el( 'span', 'kufs-search-preview__info' );

				if ( s.showImage ) {
					item.appendChild( el( 'span', 'kufs-search-preview__thumb' ) );
				}

				info.appendChild( el( 'span', '', product.name ) );
				item.appendChild( info );

				if ( s.showPrice ) {
					item.appendChild( el( 'span', 'kufs-search-preview__price', product.price ) );
				}

				dropdown.appendChild( item );
			} );
			count++;
		}

		return count ? dropdown : null;
	}

	// Typing in the preview bar waits for the typing delay, like the real search box will.
	function refreshPreview( editor, fromTyping ) {
		var s;

		if ( ! fromTyping ) {
			renderPreview( editor );
			return;
		}

		s = readSettings( editor );
		window.clearTimeout( preview.timer );
		preview.loading = true;
		renderPreview( editor );
		preview.timer = window.setTimeout( function () {
			preview.loading = false;
			renderPreview( editor );
		}, s.typingDelay );
	}

	function initView() {
		var editor = page.querySelector( '[data-kufs-search-form-editor]' );

		if ( editor ) {
			syncFilterChoices( editor );
			preview.iconOpen = true;
			preview.loading = false;
			renderPreview( editor );
		}
}

	// Performance tab: save without reloading.
	page.addEventListener( 'submit', function ( event ) {
		var form = event.target;
		var formData;

		if ( ! form.matches( '[data-kufs-search-performance]' ) || ! ajaxUrl || ! window.fetch ) {
			return;
		}

		event.preventDefault();

		if ( form.getAttribute( 'aria-busy' ) === 'true' ) {
			return;
		}

		formData = new window.FormData( form );
		formData.set( 'action', 'kufs_save_smart_search_settings' );
		form.setAttribute( 'aria-busy', 'true' );
		form.querySelectorAll( 'button[type="submit"]' ).forEach( function ( button ) {
			button.disabled = true;
		} );
		showNotice( messages.searchFormWorking || 'Saving...', 'success' );

		post( formData ).then( function ( data ) {
showNotice( data.message, 'success' );
		} ).catch( function ( error ) {
			showNotice( error.message || messages.searchFormError || 'Something went wrong. Please try again.', 'error' );
		} ).finally( function () {
			form.removeAttribute( 'aria-busy' );
			form.querySelectorAll( 'button[type="submit"]' ).forEach( function ( button ) {
				button.disabled = false;
			} );
		} );
	} );

initView();

	page.addEventListener( 'click', function ( event ) {
		var nav = event.target.closest( '[data-kufs-smart-search-nav]' );
		var copy = event.target.closest( '[data-kufs-copy]' );
		var editorTab = event.target.closest( '[data-kufs-search-editor-tab]' );
		var siteSwitch = event.target.closest( '[data-kufs-smart-search-switch]' );
		var formSwitch = event.target.closest( '[data-kufs-search-form-status]' );

		if ( nav && ! event.ctrlKey && ! event.metaKey && ! event.shiftKey && 0 === event.button ) {
			event.preventDefault();
			loadView( nav.href, true );
			return;
		}

		if ( copy ) {
			var original = copy.textContent;

			copyText( copy.getAttribute( 'data-kufs-copy' ) || '' ).then( function () {
				copy.textContent = messages.copied || 'Copied';
				window.setTimeout( function () {
					copy.textContent = original;
				}, 1500 );
			} ).catch( function () {} );
			return;
		}

		if ( editorTab ) {
			showEditorTab( editorTab );
			return;
		}

		var device = event.target.closest( '[data-kufs-preview-device]' );
		var previewIcon = event.target.closest( '[data-kufs-preview-icon]' );

		if ( device ) {
			var stage = page.querySelector( '[data-kufs-preview-stage]' );

			page.querySelectorAll( '[data-kufs-preview-device]' ).forEach( function ( button ) {
				button.classList.toggle( 'is-active', button === device );
				button.setAttribute( 'aria-pressed', button === device ? 'true' : 'false' );
			} );

			if ( stage ) {
				stage.classList.toggle( 'is-mobile', device.getAttribute( 'data-kufs-preview-device' ) === 'mobile' );
			}

			return;
		}

		var suggestion = event.target.closest( '[data-kufs-preview-suggestion]' );

		if ( suggestion ) {
			var suggestEditor = suggestion.closest( '[data-kufs-search-form-editor]' );
			var suggestInput = suggestEditor.querySelector( '[data-kufs-preview-input]' );

			suggestInput.value = suggestion.getAttribute( 'data-kufs-preview-suggestion' );
			suggestInput.focus();
			refreshPreview( suggestEditor, true );
			return;
		}

		if ( previewIcon ) {
			preview.iconOpen = ! preview.iconOpen;
			renderPreview( previewIcon.closest( '[data-kufs-search-form-editor]' ) );

			if ( preview.iconOpen ) {
				page.querySelector( '[data-kufs-preview-input]' ).focus();
			}

			return;
		}

		if ( siteSwitch && ! siteSwitch.disabled && settings.smartSearchNonce ) {
			var wasOn = siteSwitch.getAttribute( 'aria-checked' ) === 'true';
			var offNotice = page.querySelector( '[data-kufs-smart-search-off-notice]' );
			var setSite = function ( isOn ) {
				setSwitch( siteSwitch, isOn, messages.smartSearchOn || 'On', messages.smartSearchOff || 'Off' );

				if ( offNotice ) {
					offNotice.classList.toggle( 'is-hidden', isOn );
				}
			};

			// Flip right away; roll back if the save fails.
			setSite( ! wasOn );
			siteSwitch.disabled = true;
			post( {
				action: 'kufs_toggle_smart_search',
				_ajax_nonce: settings.smartSearchNonce,
				enabled: wasOn ? '0' : '1'
			} ).then( function ( data ) {
				setSite( !! data.enabled );
			} ).catch( function () {
				setSite( wasOn );
				window.alert( messages.smartSearchError || 'Could not switch Smart Search. Please try again.' );
			} ).finally( function () {
				siteSwitch.disabled = false;
			} );
			return;
		}

		if ( formSwitch && ! formSwitch.disabled && settings.searchFormStatusNonce ) {
			var wasActive = formSwitch.getAttribute( 'aria-checked' ) === 'true';
			var row = formSwitch.closest( 'tr' );
			var setForm = function ( isActive ) {
				setSwitch( formSwitch, isActive, messages.active || 'Active', messages.inactive || 'Inactive' );
			};

			setForm( ! wasActive );
			formSwitch.disabled = true;
			post( {
				action: 'kufs_toggle_search_form_status',
				_ajax_nonce: settings.searchFormStatusNonce,
				form_id: formSwitch.getAttribute( 'data-form-id' ) || '',
				status: wasActive ? 'inactive' : 'active'
			} ).then( function ( data ) {
				var updatedAt = row ? row.querySelector( '[data-kufs-updated-at]' ) : null;

				setForm( data.status === 'active' );

				if ( updatedAt && data.updatedAt ) {
					updatedAt.textContent = data.updatedAt;
				}
			} ).catch( function () {
				setForm( wasActive );
				window.alert( messages.searchFormStatusError || 'Could not update the search form status. Please try again.' );
			} ).finally( function () {
				formSwitch.disabled = false;
			} );
		}
	} );

	page.addEventListener( 'change', function ( event ) {
		var editor = event.target.closest( '[data-kufs-search-form-editor]' );

		if ( editor && ( event.target.matches( '[data-kufs-search-filter-set]' ) || event.target.matches( '[data-kufs-search-filter-item]' ) ) ) {
			syncFilterChoices( editor );
		}

		if ( editor ) {
			refreshPreview( editor, false );
		}
	} );

	page.addEventListener( 'input', function ( event ) {
		var title = page.querySelector( '[data-kufs-search-form-title]' );

		if ( title && event.target.matches( '[data-kufs-search-form-name-input]' ) && event.target.value.trim() ) {
			title.textContent = event.target.value.trim();
		}

		var editor = event.target.closest( '[data-kufs-search-form-editor]' );

		if ( editor ) {
			refreshPreview( editor, event.target.matches( '[data-kufs-preview-input]' ) );
		}
	} );

	// Enter in the preview bar must not submit (and save) the editor form.
	page.addEventListener( 'keydown', function ( event ) {
		if ( event.key === 'Enter' && event.target.matches( '[data-kufs-preview-input]' ) ) {
			event.preventDefault();
		}
	} );

	page.addEventListener( 'submit', function ( event ) {
		var form = event.target;
		var list = form.closest( '[data-kufs-search-form-list]' );
		var isEditor = form.matches( '[data-kufs-search-form-editor]' );
		var formData;

		if ( ( ! list && ! isEditor ) || ! ajaxUrl || ! window.fetch ) {
			// Without fetch the form posts to admin-post.php and the page reloads.
			return;
		}

		if ( form.matches( '[data-kufs-search-form-delete]' ) && ! window.confirm( messages.searchFormDelete || 'Delete this search form?' ) ) {
			event.preventDefault();
			return;
		}

		event.preventDefault();

		if ( form.classList.contains( 'is-saving' ) || ( list && list.getAttribute( 'aria-busy' ) === 'true' ) ) {
			return;
		}

		formData = new window.FormData( form );
		formData.set( 'action', isEditor ? 'kufs_save_search_form' : 'kufs_search_form_action' );
		( isEditor ? form : list ).setAttribute( 'aria-busy', 'true' );
		form.classList.add( 'is-saving' );
		( isEditor ? form : list ).querySelectorAll( 'button' ).forEach( function ( button ) {
			button.disabled = true;
		} );
		showNotice( isEditor ? ( messages.searchFormSaving || 'Saving search form...' ) : ( messages.searchFormWorking || 'Saving...' ), 'success' );

		post( formData ).then( function ( data ) {
			if ( list && data.html ) {
				list.outerHTML = data.html;
			}

			if ( isEditor ) {
				var title = form.querySelector( '[data-kufs-search-form-title]' );
				var metric = function ( key, value ) {
					var target = form.querySelector( '[data-kufs-search-form-metric="' + key + '"]' );

					if ( target && value ) {
						target.textContent = value;
					}
				};

				if ( title && data.name ) {
					title.textContent = data.name;
				}

				metric( 'status', data.isActive ? ( messages.active || 'Active' ) : ( messages.inactive || 'Inactive' ) );
				metric( 'theme', data.isThemeReplacement ? ( messages.themeSearchOn || 'Replaces it' ) : ( messages.themeSearchOff || 'Not used' ) );
				metric( 'updated', data.updatedAt );

				// Show the values as saved; the server keeps numbers inside their allowed range.
				if ( data.config ) {
					[ [ 'placeholder', 'placeholder' ], [ 'min_chars', 'minChars' ], [ 'typing_delay', 'typingDelay' ], [ 'max_results', 'maxResults' ] ].forEach( function ( pair ) {
						var field = form.querySelector( '[name="' + pair[ 0 ] + '"]' );

						if ( field && typeof data.config[ pair[ 1 ] ] !== 'undefined' ) {
							field.value = data.config[ pair[ 1 ] ];
						}
					} );
				}
			}

			showNotice( data.message, 'success' );
		} ).catch( function ( error ) {
			if ( list && error.data && error.data.html ) {
				list.outerHTML = error.data.html;
			}

			showNotice( error.message || messages.searchFormError || 'Something went wrong. Please try again.', 'error' );
		} ).finally( function () {
			var busy = isEditor ? form : page.querySelector( '[data-kufs-search-form-list]' );

			form.classList.remove( 'is-saving' );

			if ( busy ) {
				busy.removeAttribute( 'aria-busy' );
				busy.querySelectorAll( 'button' ).forEach( function ( button ) {
					button.disabled = false;
				} );

				if ( isEditor ) {
					syncFilterChoices( busy );
				}
			}
		} );
	} );
}() );
