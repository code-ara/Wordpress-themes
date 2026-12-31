<?php /** Site header. @package Rad */ ?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main"><?php esc_html_e( 'پرش به محتوای اصلی', 'rad' ); ?></a>

<div class="rad-topbar on-dark">
	<div class="shell">
		<p><?php echo esc_html( rad_option( 'rad_announcement', 'ارسال رایگان برای خریدهای بالای ۵ میلیون تومان | ۱۰٪ تخفیف با کد RAD10' ) ); ?></p>
		<nav aria-label="<?php echo esc_attr__( 'پیوندهای کمکی', 'rad' ); ?>">
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'خانه', 'rad' ); ?></a>
			<a href="<?php echo esc_url( rad_shop_url() ); ?>"><?php esc_html_e( 'فروشگاه', 'rad' ); ?></a>
			<a href="tel:<?php echo esc_attr( preg_replace( '/[^0-9+]/', '', rad_option( 'rad_phone', '02155500142' ) ) ); ?>"><?php echo esc_html( rad_option( 'rad_phone', '۰۲۱-۵۵۵۰۰۱۴۲' ) ); ?></a>
		</nav>
	</div>
</div>

<header class="site-header">
	<div class="shell">
		<p class="site-logo"><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'راد', 'rad' ); ?></a><small><?php esc_html_e( 'بوتیک مردانه', 'rad' ); ?></small></p>
		<nav class="main-nav" aria-label="<?php echo esc_attr__( 'فهرست اصلی', 'rad' ); ?>">
			<?php
			wp_nav_menu( array(
				'theme_location' => 'primary',
				'container'      => false,
				'items_wrap'     => '<ul class="menu">%3$s</ul>',
				'fallback_cb'    => 'rad_default_menu',
				'depth'          => 1,
			) );
			?>
		</nav>
		<div class="header-tools">
			<a href="<?php echo esc_url( rad_shop_url() ); ?>" aria-label="<?php echo esc_attr__( 'جستجو', 'rad' ); ?>"><span aria-hidden="true">&#128269;</span></a>
			<?php rad_cart_link(); ?>
			<button class="rad-menu-toggle" type="button" aria-expanded="false" aria-controls="rad-mobile-nav" aria-label="<?php echo esc_attr__( 'باز کردن فهرست', 'rad' ); ?>"><span aria-hidden="true">&#9776;</span></button>
		</div>
	</div>
	<nav class="rad-mobile-nav" id="rad-mobile-nav" aria-label="<?php echo esc_attr__( 'فهرست موبایل', 'rad' ); ?>" hidden>
		<?php rad_default_menu(); ?>
	</nav>
</header>
<main id="main">
