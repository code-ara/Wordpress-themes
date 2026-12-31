<?php
/**
 * WooCommerce Main Wrapper
 *
 * @package Arad_Boutique
 */
get_header();
?>
<div class="arad-container arad-section">
	<?php woocommerce_content(); ?>
</div>
<?php
get_footer();
