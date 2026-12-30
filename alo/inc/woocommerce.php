<?php
/**
 * WooCommerce integration.
 *
 * @package Alo
 */

defined( 'ABSPATH' ) || exit;

/* The theme lays out products itself; WooCommerce's float layout is not needed. */
add_filter(
	'woocommerce_enqueue_styles',
	function ( $styles ) {
		unset( $styles['woocommerce-layout'] );
		return $styles;
	}
);

/* Phones are tall, so thumbnails keep their shape instead of being cropped square. */
add_filter(
	'woocommerce_get_image_size_thumbnail',
	function ( $size ) {
		return array( 'width' => $size['width'], 'height' => '', 'crop' => 0 );
	}
);

add_filter(
	'formatted_woocommerce_price',
	function ( $price ) {
		return is_admin() && ! wp_doing_ajax() ? $price : alo_digits( $price );
	}
);

/* Variable products show «از» plus the lowest price instead of a long range. */
add_filter(
	'woocommerce_variable_price_html',
	function ( $html, $product ) {
		$prices = $product->get_variation_prices( true );
		if ( empty( $prices['price'] ) ) {
			return $html;
		}
		$low     = (float) current( $prices['price'] );
		$regular = (float) $prices['regular_price'][ key( $prices['price'] ) ];
		$out     = $regular > $low ? wc_format_sale_price( wc_price( $regular ), wc_price( $low ) ) : wc_price( $low );
		$prefix  = (float) end( $prices['price'] ) > $low ? '<span class="from">از</span> ' : '';
		return $prefix . $out;
	},
	10,
	2
);

add_filter( 'loop_shop_per_page', fn() => 12 );
add_filter( 'woocommerce_output_related_products_args', fn( $args ) => array_merge( $args, array( 'posts_per_page' => 4, 'columns' => 4 ) ) );
add_filter( 'woocommerce_product_related_products_heading', fn() => 'گوشی‌ها و لوازم مشابه' );

/* Percent badge in place of the generic “Sale!” label. */
add_filter(
	'woocommerce_sale_flash',
	function ( $html, $post, $product ) {
		$regular = (float) ( $product->is_type( 'variable' ) ? $product->get_variation_regular_price( 'min' ) : $product->get_regular_price() );
		$price   = (float) ( $product->is_type( 'variable' ) ? $product->get_variation_sale_price( 'min' ) : $product->get_price() );
		if ( $regular <= $price || $regular <= 0 ) {
			return '';
		}
		$percent = max( 1, (int) round( ( 1 - $price / $regular ) * 100 ) );
		return '<span class="onsale">' . esc_html( alo_digits( $percent ) . '٪ کمتر' ) . '</span>';
	},
	10,
	3
);

/* Specifications come first; the long description follows. */
add_filter(
	'woocommerce_product_tabs',
	function ( $tabs ) {
		if ( isset( $tabs['additional_information'] ) ) {
			$tabs['additional_information']['title']    = 'مشخصات';
			$tabs['additional_information']['priority'] = 5;
		}
		return $tabs;
	},
	98
);
add_filter( 'woocommerce_product_additional_information_heading', '__return_empty_string' );
add_filter( 'woocommerce_product_description_heading', '__return_empty_string' );

add_action(
	'woocommerce_single_product_summary',
	function () {
		$terms = array_filter( array_map( 'trim', explode( "\n", get_theme_mod( 'alo_terms', '' ) ) ) );
		if ( $terms ) {
			echo '<ul class="terms"><li>' . implode( '</li><li>', array_map( 'esc_html', $terms ) ) . '</li></ul>';
		}
	},
	35
);

add_filter( 'woocommerce_product_single_add_to_cart_text', fn() => 'افزودن به سبد' );

add_action(
	'woocommerce_after_shop_loop_item_title',
	function () {
		global $product;
		if ( $product && ! $product->is_in_stock() ) {
			echo '<span class="soldout">ناموجود</span>';
		}
	},
	12
);

/* Colour dots on product cards. */
add_action(
	'woocommerce_after_shop_loop_item_title',
	function () {
		global $product;
		$colors = alo_product_colors( $product );
		if ( ! $colors ) {
			return;
		}
		echo '<span class="dots">';
		foreach ( $colors as $color ) {
			printf( '<span style="background:%s"><span class="screen-reader-text">%s</span></span>', esc_attr( $color['hex'] ), esc_html( $color['name'] ) );
		}
		echo '</span>';
	},
	4
);

/** Colours of a product as slug => [name, hex]. */
function alo_product_colors( $product ) {
	$colors = array();
	if ( ! $product || ! taxonomy_exists( 'pa_color' ) ) {
		return $colors;
	}
	foreach ( wc_get_product_terms( $product->get_id(), 'pa_color', array( 'fields' => 'all' ) ) as $term ) {
		$hex = sanitize_hex_color( get_term_meta( $term->term_id, 'alo_hex', true ) );
		if ( $hex ) {
			$colors[ $term->slug ] = array( 'name' => $term->name, 'hex' => $hex );
		}
	}
	return $colors;
}

/* Gives theme.js the colour of each option so selects can become swatches. */
add_action(
	'woocommerce_before_variations_form',
	function () {
		global $product;
		$colors = array_map( fn( $c ) => $c['hex'], alo_product_colors( $product ) );
		printf( '<script type="application/json" id="alo-colors">%s</script>', wp_json_encode( (object) $colors, JSON_HEX_TAG | JSON_HEX_AMP ) );
	}
);

/* Colour field on Products > Attributes > Color. */
function alo_color_field( $term = null ) {
	$hex = $term instanceof WP_Term ? get_term_meta( $term->term_id, 'alo_hex', true ) : '';
	$input = sprintf( '<input type="color" name="alo_hex" id="alo_hex" value="%s">', esc_attr( $hex ? $hex : '#8a9099' ) );
	if ( $term instanceof WP_Term ) {
		echo '<tr class="form-field"><th scope="row"><label for="alo_hex">رنگ دایره</label></th><td>' . $input . '</td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
	} else {
		echo '<div class="form-field"><label for="alo_hex">رنگ دایره</label>' . $input . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
}
add_action( 'pa_color_add_form_fields', fn() => alo_color_field() );
add_action( 'pa_color_edit_form_fields', 'alo_color_field' );

function alo_save_color( $term_id ) {
	// WordPress has already checked the nonce of the term form at this point.
	if ( isset( $_POST['alo_hex'] ) && current_user_can( 'edit_term', $term_id ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		update_term_meta( $term_id, 'alo_hex', sanitize_hex_color( wp_unslash( $_POST['alo_hex'] ) ) ); // phpcs:ignore WordPress.Security.NonceVerification
	}
}
add_action( 'created_pa_color', 'alo_save_color' );
add_action( 'edited_pa_color', 'alo_save_color' );

/** Cart button in the header; refreshed by WooCommerce after AJAX adds. */
function alo_cart_link() {
	$count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
	printf(
		'<a class="cart-link" href="%s">سبد خرید%s</a>',
		esc_url( wc_get_cart_url() ),
		$count ? '<span class="count">' . esc_html( alo_digits( $count ) ) . '</span>' : ''
	);
}
add_filter(
	'woocommerce_add_to_cart_fragments',
	function ( $fragments ) {
		ob_start();
		alo_cart_link();
		$fragments['a.cart-link'] = ob_get_clean();
		return $fragments;
	}
);

/** Budget and brand links beside the product list. */
function alo_shop_filters() {
	$object = get_queried_object();
	$base   = $object instanceof WP_Term ? get_term_link( $object ) : alo_shop_url();
	if ( ! is_string( $base ) ) {
		$base = alo_shop_url();
	}
	$min    = isset( $_GET['min_price'] ) ? absint( $_GET['min_price'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification
	$max    = isset( $_GET['max_price'] ) ? absint( $_GET['max_price'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification
	$ranges = array(
		array( 'همه‌ی قیمت‌ها', 0, 0 ),
		array( 'تا ۲۰ میلیون', 0, 20000000 ),
		array( '۲۰ تا ۴۰ میلیون', 20000000, 40000000 ),
		array( '۴۰ تا ۸۰ میلیون', 40000000, 80000000 ),
		array( 'بالای ۸۰ میلیون', 80000000, 0 ),
	);
	echo '<h2>بودجه</h2><ul>';
	foreach ( $ranges as list( $label, $from, $to ) ) {
		$url = add_query_arg( array_filter( array( 'min_price' => $from, 'max_price' => $to ) ), $base );
		printf( '<li><a href="%s"%s>%s</a></li>', esc_url( $url ), $min === $from && $max === $to ? ' aria-current="true"' : '', esc_html( $label ) );
	}
	echo '</ul>';

	$brands = alo_brands();
	if ( $brands ) {
		echo '<h2>برند</h2><ul>';
		foreach ( $brands as $brand ) {
			$current = $object instanceof WP_Term && $object->term_id === $brand->term_id;
			printf( '<li><a href="%s"%s>%s</a></li>', esc_url( get_term_link( $brand ) ), $current ? ' aria-current="true"' : '', esc_html( $brand->name ) );
		}
		echo '</ul>';
	}
}

/** @return WP_Term[] Brands that have products; empty on WooCommerce versions without brands. */
function alo_brands() {
	if ( ! taxonomy_exists( 'product_brand' ) ) {
		return array();
	}
	$terms = get_terms( array( 'taxonomy' => 'product_brand', 'hide_empty' => true, 'orderby' => 'count', 'order' => 'DESC' ) );
	return is_wp_error( $terms ) ? array() : $terms;
}
