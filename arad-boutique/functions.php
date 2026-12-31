<?php
/**
 * ARAD Men's Boutique functions and definitions
 *
 * @package Arad_Boutique
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ARAD_VERSION', '1.0.0' );
define( 'ARAD_DIR', get_template_directory() );
define( 'ARAD_URI', get_template_directory_uri() );

/**
 * Sets up theme defaults and WooCommerce support.
 */
function arad_boutique_setup() {
	load_theme_textdomain( 'arad-boutique', ARAD_DIR . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'custom-logo', array(
		'height'      => 80,
		'width'       => 220,
		'flex-height' => true,
		'flex-width'  => true,
	) );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'woocommerce', array(
		'thumbnail_image_width' => 600,
		'single_image_width'    => 900,
		'product_grid'          => array(
			'default_rows'    => 3,
			'min_rows'        => 1,
			'default_columns' => 4,
			'min_columns'     => 2,
			'max_columns'     => 4,
		),
	) );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );

	register_nav_menus( array(
		'primary' => __( 'منوی اصلی فروشگاه', 'arad-boutique' ),
		'footer'  => __( 'دسترسی سریع فوتر', 'arad-boutique' ),
	) );
}
add_action( 'after_setup_theme', 'arad_boutique_setup' );

/**
 * Enqueues Vazirmatn Persian font and theme stylesheet.
 */
function arad_boutique_scripts() {
	wp_enqueue_style(
		'arad-vazirmatn',
		'https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css',
		array(),
		'33.003'
	);
	wp_enqueue_style(
		'arad-boutique-style',
		get_stylesheet_uri(),
		array( 'arad-vazirmatn' ),
		ARAD_VERSION
	);
}
add_action( 'wp_enqueue_scripts', 'arad_boutique_scripts' );

require_once ARAD_DIR . '/inc/demo-data.php';
require_once ARAD_DIR . '/inc/woocommerce-setup.php';
