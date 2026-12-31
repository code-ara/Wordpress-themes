<?php
/** WooCommerce integration. @package Rad */

if ( ! function_exists( 'rad_wrapper_start' ) ) {
	function rad_wrapper_start() {
		echo '<div class="rad-wc-wrap shell"><div class="rad-page">';
	}
	function rad_wrapper_end() {
		echo '</div></div>';
	}
}

remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
add_action( 'woocommerce_before_main_content', 'rad_wrapper_start', 10 );
add_action( 'woocommerce_after_main_content', 'rad_wrapper_end', 10 );

add_filter( 'loop_shop_columns', function () { return 4; } );
add_filter( 'loop_shop_per_page', function () { return 12; } );

add_filter( 'woocommerce_sale_flash', function ( $html, $post, $product ) {
	if ( ! $product->is_on_sale() ) {
		return '';
	}
	return '<span class="onsale">' . esc_html__( 'حراج', 'rad' ) . '</span>';
}, 10, 3 );

add_filter( 'woocommerce_product_add_to_cart_text', function ( $text, $product ) {
	return $product->is_purchasable() ? esc_html__( 'افزودن به سبد خرید', 'rad' ) : esc_html__( 'مشاهده', 'rad' );
}, 10, 2 );

add_filter( 'woocommerce_breadcrumb_defaults', function ( $defaults ) {
	$defaults['delimiter'] = ' <span aria-hidden="true">/</span> ';
	$defaults['wrap_before'] = '<nav class="woocommerce-breadcrumb" aria-label="' . esc_attr__( 'مسیر', 'rad' ) . '">';
	return $defaults;
} );

/** Small cart-fragment free counter (no AJAX dependency for the demo). */
add_filter( 'woocommerce_add_to_cart_fragments', function ( $fragments ) {
	$count = function_exists( 'WC' ) && WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
	$fragments['span.rad-cart-count'] = '<span class="rad-cart-count">' . esc_html( rad_fa( $count ) ) . '</span>';
	return $fragments;
} );
