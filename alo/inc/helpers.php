<?php
/**
 * Small helpers used by the templates.
 *
 * @package Alo
 */

defined( 'ABSPATH' ) || exit;

/** Converts ASCII digits and separators to Persian ones. */
function alo_digits( $value ) {
	return strtr(
		(string) $value,
		array( '0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴', '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹' )
	);
}

/** 43500000 becomes «۴۳٫۵ میلیون». */
function alo_short_price( $price ) {
	$price = (float) $price;
	if ( $price >= 1000000 ) {
		return alo_digits( str_replace( '.', '٫', (string) round( $price / 1000000, 1 ) ) ) . ' میلیون';
	}
	return alo_digits( (string) round( $price / 1000 ) ) . ' هزار';
}

function alo_has_shop() {
	return class_exists( 'WooCommerce' );
}

function alo_shop_url() {
	return alo_has_shop() ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
}

/** Link to a product category, or the shop page when the category is missing. */
function alo_category_url( $slug ) {
	$link = alo_has_shop() ? get_term_link( $slug, 'product_cat' ) : '';
	return is_string( $link ) && $link ? $link : alo_shop_url();
}

/** Menu shown until the owner builds one in the dashboard. */
function alo_default_menu() {
	$links = array( alo_shop_url() => 'فروشگاه' );
	if ( alo_has_shop() ) {
		foreach ( array( 'phone' => 'گوشی‌ها', 'accessory' => 'لوازم جانبی' ) as $slug => $label ) {
			if ( term_exists( $slug, 'product_cat' ) ) {
				$links[ alo_category_url( $slug ) ] = $label;
			}
		}
		$links[ wc_get_page_permalink( 'myaccount' ) ] = 'حساب من';
	}
	echo '<ul class="menu">';
	foreach ( $links as $url => $label ) {
		printf( '<li><a href="%s">%s</a></li>', esc_url( $url ), esc_html( $label ) );
	}
	echo '</ul>';
}

function alo_menu( $location ) {
	wp_nav_menu(
		array(
			'theme_location' => $location,
			'container'      => false,
			'depth'          => 1,
			'fallback_cb'    => 'alo_default_menu',
		)
	);
}

function alo_logo() {
	if ( has_custom_logo() ) {
		the_custom_logo();
		return;
	}
	printf( '<a class="logo" href="%s" rel="home">%s</a>', esc_url( home_url( '/' ) ), esc_html( get_theme_mod( 'alo_name', 'الو' ) ) );
}
