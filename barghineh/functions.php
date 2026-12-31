<?php
/**
 * Barghineh theme functions.
 */

defined( 'ABSPATH' ) || exit;

define( 'BQ_VERSION', '1.0.0' );

require get_theme_file_path( 'inc/demo-import.php' );
require get_theme_file_path( 'inc/shipping.php' );

add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'woocommerce', array( 'thumbnail_image_width' => 600, 'single_image_width' => 800 ) );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );
	register_nav_menus( array( 'primary' => 'منوی اصلی' ) );
} );

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'barghineh-shop', get_theme_file_uri( 'assets/css/shop.css' ), array(), BQ_VERSION );
	if ( class_exists( 'WooCommerce' ) ) {
		wp_enqueue_script( 'wc-cart-fragments' );
	}
}, 20 );

// The theme lays out the product grid itself.
add_filter( 'woocommerce_enqueue_styles', function ( $styles ) {
	unset( $styles['woocommerce-layout'], $styles['woocommerce-smallscreen'] );
	return $styles;
} );

/* ---------- Helpers ---------- */

function bq_fa( $value ) {
	return strtr( (string) $value, array( '0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴', '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹' ) );
}

function bq_is_heavy( $product ) {
	$id = $product->is_type( 'variation' ) ? $product->get_parent_id() : $product->get_id();
	return 'heavy' === get_post_meta( $id, '_bq_weight_class', true );
}

function bq_energy_badge( $product ) {
	$energy = $product->get_meta( '_bq_energy' );
	if ( $energy ) {
		echo '<span class="bq-energy">انرژی <bdi>' . esc_html( $energy ) . '</bdi></span>';
	}
}

function bq_discount( $product ) {
	$regular = (float) $product->get_regular_price();
	$sale    = (float) $product->get_sale_price();
	if ( $product->is_on_sale() && $regular > 0 && $sale > 0 ) {
		echo '<span class="bq-off">٪' . esc_html( bq_fa( round( ( 1 - $sale / $regular ) * 100 ) ) ) . '</span>';
	}
}

function bq_shop_url( $args = array() ) {
	$url = class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
	return $args ? add_query_arg( $args, $url ) : $url;
}

/* ---------- Toman and Persian digits ---------- */

add_filter( 'woocommerce_currencies', function ( $currencies ) {
	$currencies['IRT'] = 'تومان';
	return $currencies;
} );

add_filter( 'woocommerce_currency_symbol', function ( $symbol, $currency ) {
	return 'IRT' === $currency ? 'تومان' : $symbol;
}, 10, 2 );

add_filter( 'formatted_woocommerce_price', 'bq_fa' );

/* ---------- Extra product fields: delivery class and energy label ---------- */

add_action( 'woocommerce_product_options_general_product_data', function () {
	woocommerce_wp_select( array(
		'id'      => '_bq_weight_class',
		'label'   => 'نوع ارسال',
		'options' => array( 'light' => 'کالای سبک (پست)', 'heavy' => 'کالای سنگین (باربری و نصب)' ),
	) );
	woocommerce_wp_text_input( array(
		'id'          => '_bq_energy',
		'label'       => 'برچسب انرژی',
		'placeholder' => 'A++',
	) );
} );

// WooCommerce verifies the nonce before this hook runs.
add_action( 'woocommerce_admin_process_product_object', function ( $product ) {
	$weight = isset( $_POST['_bq_weight_class'] ) ? sanitize_key( wp_unslash( $_POST['_bq_weight_class'] ) ) : 'light'; // phpcs:ignore WordPress.Security.NonceVerification.Missing
	$energy = isset( $_POST['_bq_energy'] ) ? sanitize_text_field( wp_unslash( $_POST['_bq_energy'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing
	$product->update_meta_data( '_bq_weight_class', 'heavy' === $weight ? 'heavy' : 'light' );
	$product->update_meta_data( '_bq_energy', $energy );
} );

/* ---------- Shop behaviour ---------- */

add_action( 'woocommerce_product_query', function ( $query ) {
	$weight = isset( $_GET['bq_weight'] ) ? sanitize_key( wp_unslash( $_GET['bq_weight'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( in_array( $weight, array( 'heavy', 'light' ), true ) ) {
		$meta   = (array) $query->get( 'meta_query' );
		$meta[] = array( 'key' => '_bq_weight_class', 'value' => $weight );
		$query->set( 'meta_query', $meta );
	}
} );

add_filter( 'loop_shop_per_page', function () {
	return 16;
} );

add_filter( 'woocommerce_product_add_to_cart_text', function ( $text, $product ) {
	return $product->is_type( 'simple' ) && $product->is_in_stock() ? 'افزودن به سبد' : $text;
}, 10, 2 );

add_filter( 'woocommerce_product_single_add_to_cart_text', function () {
	return 'افزودن به سبد خرید';
} );

remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );

add_action( 'woocommerce_before_main_content', function () {
	echo '<main class="bq-wrap bq-page">';
}, 10 );

add_action( 'woocommerce_after_main_content', function () {
	echo '</main>';
}, 10 );

function bq_cart_count() {
	$count = ( function_exists( 'WC' ) && WC()->cart ) ? WC()->cart->get_cart_contents_count() : 0;
	return '<span class="bq-count">' . esc_html( bq_fa( $count ) ) . '</span>';
}

add_filter( 'woocommerce_add_to_cart_fragments', function ( $fragments ) {
	$fragments['span.bq-count'] = bq_cart_count();
	return $fragments;
} );

/* ---------- Editable texts (Appearance > Customize) ---------- */

function bq_defaults() {
	return array(
		'topbar'     => 'حمل و نصب رایگان لوازم سنگین',
		'phone'      => '۰۲۱-۰۰۰۰۰۰۰۰',
		'hero_title' => 'برای هر گوشه‌ی خانه، دستگاه درست',
		'hero_text'  => 'از یخچال و لباسشویی تا جارو و تصفیه هوا. کالای سنگین را تا داخل خانه می‌آوریم و نصب می‌کنیم؛ کالای سبک با پست می‌رسد.',
	);
}

function bq_text( $key ) {
	$defaults = bq_defaults();
	return get_theme_mod( 'bq_' . $key, $defaults[ $key ] );
}

add_action( 'customize_register', function ( $wp_customize ) {
	$wp_customize->add_section( 'bq_texts', array( 'title' => 'متن‌های فروشگاه', 'priority' => 30 ) );
	$labels = array( 'topbar' => 'نوار بالای سایت', 'phone' => 'تلفن پشتیبانی', 'hero_title' => 'تیتر صفحه اصلی', 'hero_text' => 'توضیح صفحه اصلی' );
	foreach ( bq_defaults() as $key => $default ) {
		$wp_customize->add_setting( 'bq_' . $key, array( 'default' => $default, 'sanitize_callback' => 'sanitize_text_field' ) );
		$wp_customize->add_control( 'bq_' . $key, array(
			'section' => 'bq_texts',
			'label'   => $labels[ $key ],
			'type'    => 'hero_text' === $key ? 'textarea' : 'text',
		) );
	}
} );
