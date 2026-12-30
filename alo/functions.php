<?php
/**
 * Alo theme setup.
 *
 * @package Alo
 */

defined( 'ABSPATH' ) || exit;

define( 'ALO_VERSION', '1.0.0' );

require get_template_directory() . '/inc/helpers.php';
require get_template_directory() . '/inc/customizer.php';
require get_template_directory() . '/inc/woocommerce.php';
if ( is_admin() ) {
	require get_template_directory() . '/inc/demo.php';
}

add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'custom-logo', array( 'flex-width' => true, 'flex-height' => true ) );
		add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
		add_theme_support( 'automatic-feed-links' );
		add_theme_support(
			'woocommerce',
			array(
				'thumbnail_image_width' => 480,
				'single_image_width'    => 800,
				'product_grid'          => array( 'default_columns' => 3, 'default_rows' => 4 ),
			)
		);
		add_theme_support( 'wc-product-gallery-zoom' );
		add_theme_support( 'wc-product-gallery-lightbox' );
		add_theme_support( 'wc-product-gallery-slider' );
		register_nav_menus( array( 'primary' => 'منوی اصلی', 'footer' => 'منوی پایین صفحه' ) );
	}
);

add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style( 'alo', get_stylesheet_uri(), array(), ALO_VERSION );
		wp_enqueue_script( 'alo', get_theme_file_uri( 'assets/theme.js' ), array(), ALO_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	},
	20
);

/* The theme's own text is Persian, so pages stay right-to-left in every site language. */
add_filter(
	'language_attributes',
	function ( $attributes ) {
		return is_rtl() || is_admin() ? $attributes : 'dir="rtl" lang="fa-IR"';
	}
);
