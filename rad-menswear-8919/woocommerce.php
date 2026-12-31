<?php /** WooCommerce fallback template (uses the plugin's own loops). @package Rad */ ?>
<?php get_header(); ?>
<div class="rad-wc-wrap shell">
	<?php woocommerce_content(); ?>
</div>
<?php get_footer(); ?>
