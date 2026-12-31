<?php
/**
 * Negineh Gold Atelier functions and definitions.
 *
 * @package Negineh_Gold_Atelier
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'NG_VERSION', '1.0.0' );
define( 'NG_DIR', get_template_directory() );
define( 'NG_URI', get_template_directory_uri() );

require_once NG_DIR . '/inc/gold-rates.php';
require_once NG_DIR . '/inc/demo-import.php';

add_action( 'after_setup_theme', function () {
	load_theme_textdomain( 'negineh-gold-atelier', NG_DIR . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'custom-logo', array( 'height' => 80, 'width' => 220, 'flex-height' => true, 'flex-width' => true ) );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'woocommerce', array(
		'thumbnail_image_width' => 600,
		'single_image_width'    => 900,
		'product_grid'          => array( 'default_rows' => 3, 'min_rows' => 1, 'default_columns' => 4, 'min_columns' => 2, 'max_columns' => 4 ),
	) );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );

	register_nav_menus( array(
		'primary' => 'منوی اصلی فروشگاه',
		'footer'  => 'منوی فوتر',
	) );
	add_image_size( 'ng-product', 720, 720, true );
} );

add_filter( 'document_title_parts', function ( $parts ) {
	$parts['site'] = 'گالری طلا نگین';
	return $parts;
} );

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'ng-vazirmatn', 'https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css', array(), '33.003' );
	wp_enqueue_style( 'ng-style', get_stylesheet_uri(), array( 'ng-vazirmatn' ), NG_VERSION );
	wp_enqueue_script( 'ng-theme', NG_URI . '/assets/js/theme.js', array(), NG_VERSION, true );
	wp_localize_script( 'ng-theme', 'NG_SHOP', array(
		'ajaxUrl' => admin_url( 'admin-ajax.php' ),
		'nonce'   => wp_create_nonce( 'ng_shop_nonce' ),
		'restUrl' => esc_url_raw( rest_url( 'negineh/v1/rates' ) ),
		'cartUrl' => ng_shop_url( 'cart' ),
	) );
	if ( class_exists( 'WooCommerce' ) ) {
		wp_enqueue_script( 'wc-cart-fragments' );
	}
} );

add_action( 'widgets_init', function () {
	register_sidebar( array(
		'name'          => 'ستون کناری فروشگاه',
		'id'            => 'ng-shop-sidebar',
		'before_widget' => '<div class="ng-widget">',
		'after_widget'  => '</div>',
		'before_title'  => '<h3>',
		'after_title'   => '</h3>',
	) );
} );

/* ---------- Formatting & rate helpers ---------- */

function ng_fa( $value ) {
	return strtr( (string) $value, array( '0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴', '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹' ) );
}

function ng_toman( $amount ) {
	return ng_fa( number_format( (int) round( (float) $amount ), 0, '.', ',' ) );
}

function ng_shop_url( $page = 'shop', $args = array() ) {
	if ( function_exists( 'wc_get_page_permalink' ) ) {
		$url = wc_get_page_permalink( $page );
		if ( $url ) {
			return $args ? add_query_arg( $args, $url ) : $url;
		}
	}
	return home_url( $args ? '/?' . http_build_query( $args ) : '/' );
}

function ng_get_catalog() {
	$path = NG_DIR . '/inc/catalog.json';
	if ( ! file_exists( $path ) ) {
		return array( 'categories' => array(), 'products' => array(), 'posts' => array() );
	}
	$data = json_decode( file_get_contents( $path ), true );
	return is_array( $data ) ? $data : array( 'categories' => array(), 'products' => array(), 'posts' => array() );
}

function ng_catalog_product_price( $product ) {
	$rates = ng_get_gold_rates();
	$karat = max( 1, (int) $product['karat'] );
	$per_gram = 18 === $karat ? $rates['gram18'] : ( 21 === $karat ? $rates['gram21'] : ( 24 === $karat ? $rates['gram24'] : round( $rates['gram18'] * $karat / 18 ) ) );
	$weight = (float) $product['weight'];
	$gold   = $per_gram * $weight;
	$wage   = $gold * ( (float) $product['wagePercent'] / 100 );
	$stone  = (int) $product['stonePrice'];
	$making = (int) $product['makingFee'];
	$tax    = ( $wage + $making ) * 0.09;
	$total  = round( ( $gold + $wage + $stone + $making + $tax ) / 1000 ) * 1000;
	return array( 'perGram' => $per_gram, 'gold' => $gold, 'wage' => $wage, 'stone' => $stone, 'making' => $making, 'tax' => $tax, 'total' => $total );
}

/* Customizer */
add_action( 'customize_register', function ( $wp_customize ) {
	$wp_customize->add_section( 'ng_shop_contact', array( 'title' => 'اطلاعات گالری نگین', 'priority' => 30 ) );
	$fields = array(
		'ng_phone'    => array( 'شماره تماس', '۰۲۱-۵۵۶۶۷۷۸۸', 'text' ),
		'ng_address'  => array( 'نشانی فروشگاه', 'تهران، بازار طلای عباس‌آباد، پلاک ۱۱۲', 'text' ),
		'ng_whatsapp' => array( 'شماره واتس‌اپ', '09123456789', 'text' ),
	);
	foreach ( $fields as $id => $config ) {
		$wp_customize->add_setting( $id, array( 'default' => $config[1], 'sanitize_callback' => 'sanitize_text_field' ) );
		$wp_customize->add_control( $id, array( 'label' => $config[0], 'section' => 'ng_shop_contact', 'type' => $config[2] ) );
	}
} );

/* ---------- WooCommerce customizations ---------- */

add_filter( 'woocommerce_currency', function () { return 'IRT'; } );
add_filter( 'woocommerce_currency_symbol', function () { return 'تومان'; } );
add_filter( 'woocommerce_price_num_decimals', function () { return 0; } );
add_filter( 'woocommerce_add_to_cart_text', function () { return 'افزودن به سبد'; } );
add_filter( 'woocommerce_single_add_to_cart_text', function () { return 'افزودن به سبد خرید'; } );
add_filter( 'woocommerce_product_single_add_to_cart_text', function () { return 'افزودن به سبد خرید'; } );
add_filter( 'woocommerce_output_related_products_args', function () {
	return array( 'posts_per_page' => 4, 'columns' => 4 );
} );

add_action( 'woocommerce_before_shop_loop_item_title', function () {
	global $product;
	if ( ! $product ) { return; }
	$karat = $product->get_meta( '_ng_karat' ) ?: '۱۸';
	$weight = $product->get_meta( '_ng_weight' );
	echo '<span class="ng-product-badges"><span class="ng-badge ng-badge-dark">طلا ' . esc_html( ng_fa( $karat ) ) . ' عیار</span></span>';
	if ( $product->is_on_sale() ) {
		echo '<span class="ng-badge ng-badge-sale">تخفیف</span>';
	}
	echo '<span class="ng-product-karat">' . esc_html( ng_fa( $karat ) ) . ' عیار · ' . esc_html( ng_fa( $weight ) ) . ' گرم</span>';
}, 9 );

add_action( 'woocommerce_before_single_product_summary', function () {
	global $product;
	if ( ! $product ) { return; }
	$karat = $product->get_meta( '_ng_karat' ) ?: '18';
	$weight = (float) $product->get_meta( '_ng_weight' );
	$wage = (float) $product->get_meta( '_ng_wage_percent' );
	$rates = ng_get_gold_rates();
	$per_gram = '24' === (string) $karat ? $rates['gram24'] : ( '21' === (string) $karat ? $rates['gram21'] : $rates['gram18'] );
	$gold_value = $weight * $per_gram;
	$wage_value = $gold_value * $wage / 100;
	$stone = (float) $product->get_meta( '_ng_stone_price' );
	$making = (float) $product->get_meta( '_ng_making_fee' );
	$tax = ( $wage_value + $making ) * 0.09;
	$total = round( ( $gold_value + $wage_value + $stone + $making + $tax ) / 1000 ) * 1000;
	echo '<div class="ng-breakdown"><h3>تفکیک شفاف قیمت طلا</h3><dl>';
	$lines = array(
		'ارزش طلای خام (' . ng_fa( $weight ) . ' گرم × ' . ng_toman( $per_gram ) . ')' => ng_toman( $gold_value ) . ' تومان',
		'اجرت ساخت (' . ng_fa( $wage ) . '٪)' => ng_toman( $wage_value ) . ' تومان',
		'قیمت نگین و جواهر' => $stone ? ng_toman( $stone ) . ' تومان' : 'بدون نگین',
		'دستمزد ثابت' => $making ? ng_toman( $making ) . ' تومان' : '—',
		'مالیات ۹٪ روی اجرت' => ng_toman( $tax ) . ' تومان',
	);
	foreach ( $lines as $label => $value ) {
		echo '<div><dt>' . esc_html( $label ) . '</dt><dd>' . esc_html( $value ) . '</dd></div>';
	}
	echo '<div class="ng-total"><span>قیمت نهایی با نرخ امروز</span><span>' . esc_html( ng_toman( $total ) ) . ' تومان</span></div></dl></div>';
}, 25 );

// Recalculate WooCommerce product price dynamically when live pricing is enabled on the product.
add_filter( 'woocommerce_get_price_html', function ( $html, $product ) {
	if ( ! $product || $product->is_type( 'variable' ) ) { return $html; }
	$id = $product->get_id();
	if ( 'yes' !== get_post_meta( $id, '_ng_live_price', true ) ) { return $html; }
	$karat  = (int) ( $product->get_meta( '_ng_karat' ) ?: 18 );
	$weight = (float) $product->get_meta( '_ng_weight' );
	$wage   = (float) $product->get_meta( '_ng_wage_percent' );
	$stone  = (float) $product->get_meta( '_ng_stone_price' );
	$making = (float) $product->get_meta( '_ng_making_fee' );
	if ( $weight <= 0 ) { return $html; }
	$rates = ng_get_gold_rates();
	$per_gram = 18 === $karat ? $rates['gram18'] : ( 21 === $karat ? $rates['gram21'] : ( 24 === $karat ? $rates['gram24'] : round( $rates['gram18'] * $karat / 18 ) ) );
	$gold = $weight * $per_gram;
	$tax = ( ( $gold * $wage / 100 ) + $making ) * 0.09;
	$total = round( ( $gold + ( $gold * $wage / 100 ) + $stone + $making + $tax ) / 1000 ) * 1000;
	return '<span class="ng-price">' . esc_html( ng_toman( $total ) ) . ' تومان</span><small class="ng-muted" style="display:block">شامل اجرت و مالیات</small>';
}, 20, 2 );

add_action( 'woocommerce_before_mini_cart', function () {
	if ( ! WC()->cart ) { return; }
	$subtotal = (float) WC()->cart->get_subtotal();
	$threshold = 80000000;
	$remaining = max( 0, $threshold - $subtotal );
	$percent = min( 100, ( $subtotal / $threshold ) * 100 );
	echo '<div class="ng-notice">';
	if ( $remaining > 0 ) {
		echo 'برای ارسال رایگان، ' . esc_html( ng_toman( $remaining ) ) . ' تومان دیگر خرید کنید.';
	} else {
		echo 'تبریک! سفارش شما مشمول ارسال رایگان بیمه‌شده است.';
	}
	echo '<div style="height:6px;background:#e4d3b3;border-radius:99px;margin-top:8px;overflow:hidden"><div style="height:100%;width:' . esc_attr( $percent ) . '%;background:#a97622"></div></div></div>';
} );

// Cart drawer data for demo catalog storefront (works even without WooCommerce).
add_action( 'wp_ajax_ng_add_cart', 'ng_ajax_add_cart' );
add_action( 'wp_ajax_nopriv_ng_add_cart', 'ng_ajax_add_cart' );
function ng_ajax_add_cart() {
	check_ajax_referer( 'ng_shop_nonce', 'nonce' );
	$slug = sanitize_title( wp_unslash( $_POST['slug'] ?? '' ) );
	$catalog = ng_get_catalog();
	$product = null;
	foreach ( $catalog['products'] as $item ) {
		if ( $item['slug'] === $slug ) { $product = $item; break; }
	}
	if ( ! $product ) { wp_send_json_error( array( 'message' => 'محصول پیدا نشد.' ), 404 ); }
	$pricing = ng_catalog_product_price( $product );
	$cart = isset( $_COOKIE['ng_cart'] ) ? json_decode( wp_unslash( $_COOKIE['ng_cart'] ), true ) : array();
	if ( ! is_array( $cart ) ) { $cart = array(); }
	if ( isset( $cart[ $slug ] ) ) {
		$cart[ $slug ]['qty'] = min( 20, (int) $cart[ $slug ]['qty'] + 1 );
	} else {
		$cart[ $slug ] = array( 'slug' => $slug, 'title' => $product['title'], 'image' => $product['images'][0], 'price' => $pricing['total'], 'qty' => 1 );
	}
	setcookie( 'ng_cart', wp_json_encode( $cart ), time() + DAY_IN_SECONDS * 7, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), false );
	$count = array_sum( array_column( $cart, 'qty' ) );
	wp_send_json_success( array( 'count' => $count, 'item' => $cart[ $slug ], 'cart' => $cart ) );
}

add_action( 'wp_ajax_ng_remove_cart', 'ng_ajax_remove_cart' );
add_action( 'wp_ajax_nopriv_ng_remove_cart', 'ng_ajax_remove_cart' );
function ng_ajax_remove_cart() {
	check_ajax_referer( 'ng_shop_nonce', 'nonce' );
	$slug = sanitize_title( wp_unslash( $_POST['slug'] ?? '' ) );
	$cart = isset( $_COOKIE['ng_cart'] ) ? json_decode( wp_unslash( $_COOKIE['ng_cart'] ), true ) : array();
	if ( is_array( $cart ) ) { unset( $cart[ $slug ] ); }
	setcookie( 'ng_cart', wp_json_encode( $cart ), time() + DAY_IN_SECONDS * 7, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), false );
	$count = is_array( $cart ) ? array_sum( array_column( $cart, 'qty' ) ) : 0;
	wp_send_json_success( array( 'count' => $count, 'cart' => $cart ) );
}

add_shortcode( 'negineh_catalog', function ( $atts ) {
	$atts = shortcode_atts( array( 'category' => '', 'limit' => 12 ), $atts, 'negineh_catalog' );
	$catalog = ng_get_catalog();
	$items = $catalog['products'];
	if ( $atts['category'] ) {
		$items = array_values( array_filter( $items, function ( $item ) use ( $atts ) { return $item['category'] === $atts['category']; } ) );
	}
	$items = array_slice( $items, 0, max( 1, (int) $atts['limit'] ) );
	ob_start();
	echo '<div class="ng-products">';
	foreach ( $items as $item ) {
		get_template_part( 'template-parts/product-card', null, array( 'product' => $item ) );
	}
	echo '</div>';
	return ob_get_clean();
} );

add_shortcode( 'negineh_gold_rates', function () {
	return ng_render_gold_rates_card();
} );

/* Newsletter sign-up stored in WordPress options. */
add_action( 'admin_post_ng_subscribe', 'ng_handle_subscribe' );
add_action( 'admin_post_nopriv_ng_subscribe', 'ng_handle_subscribe' );
function ng_handle_subscribe() {
	check_admin_referer( 'ng_subscribe_action' );
	$email = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
	if ( ! is_email( $email ) ) {
		wp_die( 'ایمیل معتبر وارد کنید.' );
	}
	$subscribers = get_option( 'ng_subscribers', array() );
	if ( ! is_array( $subscribers ) ) {
		$subscribers = array();
	}
	if ( ! in_array( $email, $subscribers, true ) ) {
		$subscribers[] = $email;
		update_option( 'ng_subscribers', $subscribers );
	}
	$redirect = wp_get_referer() ?: home_url( '/' );
	wp_safe_redirect( add_query_arg( 'subscribed', '1', $redirect ) );
	exit;
}
