<?php
/**
 * راد — theme bootstrap.
 *
 * A WooCommerce theme for a menswear boutique. The theme gracefully falls back
 * to the demo catalogue in inc/catalog.json when WooCommerce is not installed.
 *
 * @package Rad
 */

define( 'RAD_VERSION', '1.0.0' );
define( 'RAD_DIR', get_template_directory() );
define( 'RAD_URI', get_template_directory_uri() );

require_once RAD_DIR . '/inc/helpers.php';
require_once RAD_DIR . '/inc/woocommerce.php';
require_once RAD_DIR . '/inc/customizer.php';

add_action( 'after_setup_theme', 'rad_setup' );
function rad_setup() {
	load_theme_textdomain( 'rad', RAD_DIR . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'custom-logo', array( 'height' => 80, 'width' => 200, 'flex-width' => true ) );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'woocommerce', array(
		'thumbnail_image_width' => 600,
		'single_image_width'    => 900,
		'product_grid'          => array( 'default_rows' => 3, 'min_rows' => 1, 'default_columns' => 4, 'min_columns' => 2, 'max_columns' => 4 ),
	) );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );

	register_nav_menus( array(
		'primary' => __( 'فهرست اصلی', 'rad' ),
		'footer'  => __( 'فهرست پایین صفحه', 'rad' ),
	) );
}

add_action( 'wp_enqueue_scripts', 'rad_enqueue' );
function rad_enqueue() {
	wp_enqueue_style( 'rad-fonts', 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@100..900&family=Markazi+Text:wght@400..700&display=swap', array(), null );
	wp_enqueue_style( 'rad-style', get_stylesheet_uri(), array( 'rad-fonts' ), RAD_VERSION );
	wp_enqueue_script( 'rad-theme', RAD_URI . '/assets/theme.js', array(), RAD_VERSION, true );
	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
}

/** Fallback menu when no menu is assigned yet. */
function rad_default_menu() {
	$items = array(
		array( 'url' => esc_url( home_url( '/' ) ), 'label' => __( 'همه', 'rad' ) ),
		array( 'url' => esc_url( rad_shop_url() ), 'label' => __( 'فروشگاه', 'rad' ) ),
		array( 'url' => esc_url( home_url( '/?post_type=product' ) ), 'label' => __( 'محصولات', 'rad' ) ),
	);
	echo '<ul class="menu">';
	foreach ( $items as $item ) {
		printf( '<li><a href="%1$s">%2$s</a></li>', $item['url'], esc_html( $item['label'] ) );
	}
	echo '</ul>';
}
