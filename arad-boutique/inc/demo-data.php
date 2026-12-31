<?php
/**
 * Catalog helper reading inc/catalog.json so the theme displays the full
 * ARAD showcase immediately even before importing products into WooCommerce.
 *
 * @package Arad_Boutique
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function arad_get_catalog() {
	static $cache = null;
	if ( null !== $cache ) {
		return $cache;
	}
	$path = ARAD_DIR . '/inc/catalog.json';
	if ( ! file_exists( $path ) ) {
		$cache = array( 'categories' => array(), 'products' => array(), 'coupons' => array(), 'posts' => array() );
		return $cache;
	}
	$decoded = json_decode( file_get_contents( $path ), true );
	$cache   = is_array( $decoded ) ? $decoded : array();
	return $cache;
}

function arad_format_toman( $amount ) {
	return number_format( (int) $amount ) . ' تومان';
}

function arad_free_shipping_threshold() {
	return 5000000;
}
