<?php
/**
 * WooCommerce integration template.
 *
 * @package Negineh_Gold_Atelier
 */

get_header();
?>
<main class="container ng-section woocommerce-page">
	<div class="ng-layout">
		<div class="ng-page-content">
			<?php woocommerce_content(); ?>
		</div>
		<aside class="ng-sidebar">
			<?php echo ng_render_gold_rates_card(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php if ( is_active_sidebar( 'ng-shop-sidebar' ) ) { dynamic_sidebar( 'ng-shop-sidebar' ); } else : ?>
				<div class="ng-widget">
					<h3>دسته‌بندی طلا</h3>
					<ul>
						<?php
						$cats = get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => false, 'number' => 8 ) );
						if ( ! is_wp_error( $cats ) ) :
							foreach ( $cats as $cat ) :
								?>
								<li><a href="<?php echo esc_url( get_term_link( $cat ) ); ?>"><?php echo esc_html( $cat->name ); ?></a></li>
							<?php endforeach; endif; ?>
					</ul>
				</div>
			<?php endif; ?>
		</aside>
	</div>
</main>
<?php get_footer(); ?>
