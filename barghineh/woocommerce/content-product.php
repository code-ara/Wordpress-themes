<?php
/**
 * Product card.
 *
 * @version 9.4.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

if ( ! is_a( $product, WC_Product::class ) || ! $product->is_visible() ) {
	return;
}
$bq_terms = get_the_terms( $product->get_id(), 'product_cat' );
?>
<li <?php wc_product_class( 'bq-card', $product ); ?>>
	<?php bq_discount( $product ); ?>
	<a class="bq-card-media" href="<?php the_permalink(); ?>">
		<?php echo $product->get_image( 'woocommerce_thumbnail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</a>
	<div class="bq-card-body">
		<div class="bq-meta">
			<span><?php echo esc_html( $bq_terms && ! is_wp_error( $bq_terms ) ? $bq_terms[0]->name : '' ); ?></span>
			<?php bq_energy_badge( $product ); ?>
		</div>
		<h3><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
		<div class="bq-tags">
			<span class="bq-tag"><?php echo bq_is_heavy( $product ) ? 'باربری و نصب رایگان' : 'ارسال پستی'; ?></span>
		</div>
		<div class="bq-price"><?php echo $product->get_price_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
		<?php woocommerce_template_loop_add_to_cart(); ?>
	</div>
</li>
