<?php
/**
 * Site header.
 *
 * @package Negineh_Gold_Atelier
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }
$rates = ng_get_gold_rates();
$cart_cookie = isset( $_COOKIE['ng_cart'] ) ? json_decode( wp_unslash( $_COOKIE['ng_cart'] ), true ) : array();
$cart_count = 0;
if ( is_array( $cart_cookie ) ) {
	foreach ( $cart_cookie as $cart_entry ) {
		if ( is_array( $cart_entry ) && isset( $cart_entry['qty'] ) ) {
			$cart_count += (int) $cart_entry['qty'];
		}
	}
}
?>
<!doctype html>
<html <?php language_attributes(); ?> dir="rtl">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<div class="ng-rate-bar">
	<div class="container ng-rate-inner">
		<strong class="ng-rate-title">نرخ لحظه‌ای طلا</strong>
		<div class="ng-rate-list">
			<span>۱۸ عیار: <strong><?php echo esc_html( ng_toman( $rates['gram18'] ) ); ?></strong> تومان/گرم</span>
			<span>۲۴ عیار: <strong><?php echo esc_html( ng_toman( $rates['gram24'] ) ); ?></strong> تومان/گرم</span>
			<span>مثقال: <strong><?php echo esc_html( ng_toman( $rates['mesghal'] ) ); ?></strong> تومان</span>
			<span>سکه تمام: <strong><?php echo esc_html( ng_toman( $rates['coin'] ) ); ?></strong> تومان</span>
		</div>
		<button type="button" class="ng-rate-refresh" data-ng-rate-refresh>به‌روزرسانی نرخ ↻</button>
	</div>
</div>

<header class="ng-header">
	<div class="container ng-header-top">
		<a class="ng-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
			<span class="ng-brand-mark">ن</span>
			<span>
				<span class="ng-brand-name">گالری طلا نگین</span>
				<span class="ng-brand-sub">NEGINEH GOLD &amp; JEWELRY</span>
			</span>
		</a>

		<nav class="ng-nav" aria-label="منوی اصلی">
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>">خانه</a>
			<a href="<?php echo esc_url( ng_shop_url( 'shop' ) ); ?>">فروشگاه</a>
			<a href="<?php echo esc_url( home_url( '/?category=angoshtar' ) ); ?>">انگشتر</a>
			<a href="<?php echo esc_url( home_url( '/?category=gardanband' ) ); ?>">گردنبند</a>
			<a href="<?php echo esc_url( home_url( '/?category=dastband' ) ); ?>">دستبند</a>
			<a href="<?php echo esc_url( home_url( '/?category=seke' ) ); ?>">سکه و شمش</a>
			<a href="<?php echo esc_url( get_permalink( get_option( 'page_for_posts' ) ) ?: home_url( '/#journal' ) ); ?>">مجله طلا</a>
			<a href="<?php echo esc_url( home_url( '/#contact' ) ); ?>">تماس با ما</a>
		</nav>

		<div class="ng-header-actions">
			<button type="button" class="ng-icon-btn" data-ng-search-toggle aria-label="جستجو">🔍</button>
			<button type="button" class="ng-icon-btn ng-cart-pill" data-ng-open-cart>🛒 سبد (<span data-ng-cart-count><?php echo esc_html( ng_fa( $cart_count ) ); ?></span>)</button>
			<button type="button" class="ng-menu-toggle" data-ng-menu-toggle aria-expanded="false" aria-label="منو">☰</button>
		</div>
	</div>

	<div class="ng-mobile-menu container" data-ng-mobile-menu>
		<a href="<?php echo esc_url( home_url( '/' ) ); ?>">خانه</a>
		<a href="<?php echo esc_url( ng_shop_url( 'shop' ) ); ?>">همه محصولات</a>
		<a href="<?php echo esc_url( home_url( '/?category=angoshtar' ) ); ?>">انگشتر</a>
		<a href="<?php echo esc_url( home_url( '/?category=gardanband' ) ); ?>">گردنبند</a>
		<a href="<?php echo esc_url( home_url( '/?category=dastband' ) ); ?>">دستبند</a>
		<a href="<?php echo esc_url( home_url( '/?category=gooshvare' ) ); ?>">گوشواره</a>
		<a href="<?php echo esc_url( home_url( '/?category=service' ) ); ?>">سرویس و نیم‌ست</a>
		<a href="<?php echo esc_url( home_url( '/?category=seke' ) ); ?>">سکه و شمش</a>
		<a href="<?php echo esc_url( home_url( '/#journal' ) ); ?>">مجله طلا</a>
		<a href="<?php echo esc_url( home_url( '/#contact' ) ); ?>">تماس با ما</a>
	</div>

	<div class="ng-search-box container" data-ng-search-box>
		<?php get_search_form(); ?>
	</div>
</header>

<div class="ng-cart-overlay" data-ng-cart-overlay></div>
<aside class="ng-cart-drawer" data-ng-cart-drawer aria-label="سبد خرید">
	<div class="ng-cart-header">
		<h2>سبد خرید طلا</h2>
		<button type="button" class="ng-cart-close" data-ng-close-cart aria-label="بستن">×</button>
	</div>
	<div class="ng-cart-items" data-ng-cart-items>
		<p class="ng-muted">سبد خرید خالی است.</p>
	</div>
	<div class="ng-cart-footer">
		<div style="display:flex;justify-content:space-between;margin-bottom:12px;font-size:13px;font-weight:800">
			<span>جمع کالاها</span><span class="ng-price" data-ng-cart-total>۰ تومان</span>
		</div>
		<a class="ng-btn ng-btn-gold" href="<?php echo esc_url( ng_shop_url( 'checkout' ) ); ?>">تکمیل خرید</a>
	</div>
</aside>
