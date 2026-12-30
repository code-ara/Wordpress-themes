<!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="theme-color" content="#ffc800">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip screen-reader-text" href="#main">رفتن به محتوا</a>
<header class="site-header">
	<div class="shell">
		<?php alo_logo(); ?>
		<nav class="main-nav" aria-label="اصلی"><?php alo_menu( 'primary' ); ?></nav>
		<?php get_search_form(); ?>
		<?php
		if ( alo_has_shop() ) {
			alo_cart_link();
		}
		?>
	</div>
</header>
<main id="main">
