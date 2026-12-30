( function () {
	const fa = ( n ) => Number( n ).toLocaleString( 'fa-IR' );

	/* Home page budget slider. */
	const finder = document.querySelector( '.budget-finder' );
	if ( finder ) {
		const slider = finder.querySelector( 'input' );
		const rows = [ ...finder.querySelectorAll( '[data-price]' ) ];
		const update = () => {
			const limit = slider.value * 1e6;
			let shown = 0;
			rows.forEach( ( row ) => {
				const fits = Number( row.dataset.price ) <= limit && shown < 3;
				row.hidden = ! fits;
				if ( fits ) shown++;
			} );
			finder.querySelector( 'output' ).textContent = fa( slider.value );
			slider.setAttribute( 'aria-valuetext', 'تا ' + fa( slider.value ) + ' میلیون تومان' );
			const url = new URL( finder.dataset.url, location.href );
			url.searchParams.set( 'max_price', limit );
			finder.querySelector( '.more' ).href = url;
		};
		slider.addEventListener( 'input', update );
		update();
	}

	/* Variation dropdowns become colour swatches and pills; the select stays the source of truth. */
	const data = document.getElementById( 'alo-colors' );
	const jq = window.jQuery;
	if ( ! jq ) return;
	const colors = data ? JSON.parse( data.textContent ) : {};
	jq( '.variations_form' ).each( function () {
		const form = jq( this );
		/* The chosen variation shows its own price, so the “from” price steps aside. */
		const from = form.closest( '.summary' ).children( 'p.price' );
		form.on( 'show_variation', ( event, variation ) => from.prop( 'hidden', Boolean( variation.price_html ) ) );
		form.on( 'hide_variation', () => from.prop( 'hidden', false ) );
		form.find( '.variations select' ).each( function () {
			const select = this;
			const label = form.find( 'label[for="' + select.id + '"]' ).get( 0 );
			const group = document.createElement( 'div' );
			group.className = 'choices';
			group.setAttribute( 'role', 'radiogroup' );
			if ( label ) group.setAttribute( 'aria-label', label.textContent.trim() );
			const current = document.createElement( 'span' );
			current.className = 'current';
			const choices = [ ...select.options ].filter( ( o ) => o.value ).map( ( o ) => ( { value: o.value, text: o.text } ) );
			choices.forEach( ( choice ) => {
				const wrap = document.createElement( 'label' );
				const input = document.createElement( 'input' );
				const face = document.createElement( 'span' );
				input.type = 'radio';
				input.name = 'alo-' + select.id;
				input.value = choice.value;
				face.textContent = choice.text;
				if ( colors[ choice.value ] ) {
					wrap.className = 'swatch';
					wrap.title = choice.text;
					face.style.background = colors[ choice.value ];
				}
				input.addEventListener( 'change', () => jq( select ).val( choice.value ).trigger( 'change' ) );
				wrap.append( input, face );
				group.append( wrap );
			} );
			const sync = () => {
				const open = new Set( [ ...select.options ].map( ( o ) => o.value ) );
				group.querySelectorAll( 'input' ).forEach( ( input ) => {
					input.checked = input.value === select.value;
					input.disabled = ! open.has( input.value );
				} );
				const chosen = choices.find( ( c ) => c.value === select.value );
				current.textContent = chosen && colors[ chosen.value ] ? chosen.text : '';
			};
			select.hidden = true;
			select.after( group );
			if ( label ) label.append( current );
			form.on( 'woocommerce_update_variation_values change reset_data', () => setTimeout( sync ) );
			sync();
		} );
	} );
} )();
