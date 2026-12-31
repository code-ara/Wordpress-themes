<?php
/**
 * Shop, category and search listing.
 *
 * @version 8.6.0
 */

defined( 'ABSPATH' ) || exit;

get_header( 'shop' );

do_action( 'woocommerce_before_main_content' );

$bq_weight = isset( $_GET['bq_weight'] ) ? sanitize_key( wp_unslash( $_GET['bq_weight'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
$bq_base   = is_product_taxonomy() ? get_term_link( get_queried_object() ) : bq_shop_url();
if ( is_search() ) {
	$bq_base = add_query_arg( array( 's' => rawurlencode( get_search_query( false ) ), 'post_type' => 'product' ), home_url( '/' ) );
}
?>
<h1 class="bq-page-title"><?php woocommerce_page_title(); ?></h1>
<?php do_action( 'woocommerce_archive_description' ); ?>
<div class="bq-filters">
	<?php foreach ( array( '' => 'همه', 'heavy' => 'سنگین', 'light' => 'سبک' ) as $bq_key => $bq_label ) : ?>
		<a class="bq-chip <?php echo $bq_key === $bq_weight ? 'is-active' : ''; ?>" href="<?php echo esc_url( $bq_key ? add_query_arg( 'bq_weight', $bq_key, $bq_base ) : $bq_base ); ?>"><?php echo esc_html( $bq_label ); ?></a>
	<?php endforeach; ?>
</div>
<?php
if ( woocommerce_product_loop() ) {
	do_action( 'woocommerce_before_shop_loop' );
	woocommerce_product_loop_start();
	if ( wc_get_loop_prop( 'total' ) ) {
		while ( have_posts() ) {
			the_post();
			do_action( 'woocommerce_shop_loop' );
			wc_get_template_part( 'content', 'product' );
		}
	}
	woocommerce_product_loop_end();
	do_action( 'woocommerce_after_shop_loop' );
} else {
	do_action( 'woocommerce_no_products_found' );
}

do_action( 'woocommerce_after_main_content' );

get_footer( 'shop' );
