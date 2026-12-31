<?php
/**
 * Site Header
 *
 * @package Arad_Boutique
 */
$catalog = arad_get_catalog();
?><!doctype html>
<html <?php language_attributes(); ?> dir="rtl">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<div class="arad-topbar">
	<div class="arad-container arad-topbar-inner">
		<span>ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان به سراسر ایران</span>
		<div class="arad-topbar-links">
			<span dir="ltr">۰۲۱-۸۸۶۵۴۳۲۱</span>
			<a href="<?php echo esc_url( home_url( '/track' ) ); ?>">پیگیری سفارش</a>
		</div>
	</div>
</div>

<header class="arad-header">
	<div class="arad-container arad-header-main">
		<a class="arad-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>">
			<span class="arad-logo-latin" dir="ltr">ARAD</span>
			<span class="arad-logo-sub">بوتیک مردانه</span>
		</a>
		<div class="arad-search">
			<?php get_search_form(); ?>
		</div>
		<div class="arad-header-actions">
			<?php if ( function_exists( 'WC' ) && WC()->cart ) : ?>
				<a class="arad-btn arad-btn-outline" href="<?php echo esc_url( wc_get_cart_url() ); ?>">
					سبد خرید (<?php echo esc_html( WC()->cart->get_cart_contents_count() ); ?>)
				</a>
			<?php endif; ?>
		</div>
	</div>
	<nav class="arad-nav-bar" aria-label="منوی اصلی">
		<div class="arad-container">
			<?php
			if ( has_nav_menu( 'primary' ) ) {
				wp_nav_menu( array(
					'theme_location' => 'primary',
					'menu_class'     => 'arad-nav-list',
					'container'      => false,
				) );
			} else {
				?>
				<ul class="arad-nav-list">
					<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>">خانه</a></li>
					<li><a href="<?php echo esc_url( home_url( '/shop' ) ); ?>">فروشگاه</a></li>
					<?php foreach ( array_slice( $catalog['categories'] ?? array(), 0, 5 ) as $cat ) : ?>
						<li><a href="<?php echo esc_url( home_url( '/shop?category=' . $cat['slug'] ) ); ?>"><?php echo esc_html( $cat['name'] ); ?></a></li>
					<?php endforeach; ?>
					<li><a href="<?php echo esc_url( home_url( '/blog' ) ); ?>">مجله آراد</a></li>
				</ul>
				<?php
			}
			?>
		</div>
	</nav>
</header>
<main class="arad-main">
