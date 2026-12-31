<?php
/**
 * Single product page.
 *
 * @version 3.6.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

do_action( 'woocommerce_before_single_product' );

if ( post_password_required() ) {
	echo get_the_password_form(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
?>
<div id="product-<?php the_ID(); ?>" <?php wc_product_class( '', $product ); ?>>
	<div class="bq-product">
		<div class="bq-gallery"><?php woocommerce_show_product_images(); ?></div>
		<div class="bq-summary summary entry-summary">
			<div class="bq-meta">
				<span><?php echo wp_kses_post( wc_get_product_category_list( $product->get_id(), '، ' ) ); ?></span>
				<?php bq_energy_badge( $product ); ?>
			</div>
			<h1 class="product_title"><?php the_title(); ?></h1>
			<?php woocommerce_template_single_excerpt(); ?>
			<div class="bq-buybox">
				<div class="bq-price"><?php echo $product->get_price_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
				<?php
				woocommerce_template_single_add_to_cart();
				?>
				<div class="bq-ship">
					<?php echo bq_is_heavy( $product ) ? 'کالای سنگین: حمل باربری و نصب رایگان' : 'کالای سبک: ارسال پستی، رایگان برای خرید بالای ۵ میلیون تومان'; ?>
				</div>
			</div>
		</div>
	</div>

	<?php if ( $product->has_attributes() ) : ?>
		<section class="bq-section">
			<div class="bq-section-head"><h2>مشخصات فنی</h2></div>
			<table class="bq-specs">
				<?php foreach ( $product->get_attributes() as $bq_attr ) : ?>
					<?php if ( $bq_attr->get_visible() ) : ?>
						<tr>
							<th scope="row"><?php echo esc_html( wc_attribute_label( $bq_attr->get_name(), $product ) ); ?></th>
							<td><?php echo esc_html( $product->get_attribute( $bq_attr->get_name() ) ); ?></td>
						</tr>
					<?php endif; ?>
				<?php endforeach; ?>
			</table>
		</section>
	<?php endif; ?>

	<?php if ( get_the_content() ) : ?>
		<section class="bq-section bq-content"><?php the_content(); ?></section>
	<?php endif; ?>

	<?php
	if ( comments_open() || get_comments_number() ) {
		echo '<section class="bq-section bq-content">';
		comments_template();
		echo '</section>';
	}
	?>
	<div class="bq-section"><?php woocommerce_output_related_products(); ?></div>
</div>
<?php do_action( 'woocommerce_after_single_product' ); ?>
