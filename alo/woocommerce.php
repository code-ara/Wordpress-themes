<?php
/**
 * Wrapper for shop, category, brand and product pages.
 *
 * @package Alo
 */

get_header();
$alo_list = ! is_product();
?>
<div class="shell page-body<?php echo $alo_list ? ' shop-layout' : ''; ?>">
	<?php if ( $alo_list ) : ?>
		<aside class="filters" aria-label="فیلترها"><?php alo_shop_filters(); ?></aside>
	<?php endif; ?>
	<div class="shop-main"><?php woocommerce_content(); ?></div>
</div>
<?php
get_footer();
