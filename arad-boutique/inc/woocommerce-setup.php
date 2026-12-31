<?php
/**
 * WooCommerce hooks and boutique customizations.
 *
 * @package Arad_Boutique
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Display percentage discount badge on sale products.
 */
function arad_sale_flash_badge( $html, $post, $product ) {
	$percentage = 0;
	if ( $product && $product->is_type( 'simple' ) && $product->is_on_sale() ) {
		$regular = (float) $product->get_regular_price();
		$sale    = (float) $product->get_sale_price();
		if ( $regular > 0 && $sale > 0 && $sale < $regular ) {
			$percentage = (int) round( ( ( $regular - $sale ) / $regular ) * 100 );
		}
	}
	if ( $percentage > 0 ) {
		return '<span class="arad-badge">' . esc_html( $percentage ) . '٪-</span>';
	}
	return '<span class="arad-badge">' . esc_html__( 'حراج', 'arad-boutique' ) . '</span>';
}
add_filter( 'woocommerce_sale_flash', 'arad_sale_flash_badge', 10, 3 );

/**
 * Free shipping progress bar inside WooCommerce mini-cart widget.
 */
function arad_mini_cart_free_shipping_bar() {
	if ( ! function_exists( 'WC' ) || ! WC()->cart ) {
		return;
	}
	$threshold = arad_free_shipping_threshold();
	$subtotal  = (float) WC()->cart->get_subtotal();
	$remaining = max( 0, $threshold - $subtotal );
	$progress  = min( 100, ( $subtotal / $threshold ) * 100 );
	?>
	<div class="arad-shipping-bar" style="background:#f7f4ee;padding:12px 16px;border-radius:10px;margin-bottom:14px;font-size:13px;">
		<?php if ( $remaining > 0 ) : ?>
			<p style="margin:0;"><?php esc_html_e( 'تنها', 'arad-boutique' ); ?> <strong><?php echo esc_html( arad_format_toman( $remaining ) ); ?></strong> <?php esc_html_e( 'تا ارسال رایگان!', 'arad-boutique' ); ?></p>
		<?php else : ?>
			<p style="margin:0;color:#15803d;font-weight:700;"><?php esc_html_e( 'تبریک! ارسال پستی سفارش شما رایگان است.', 'arad-boutique' ); ?></p>
		<?php endif; ?>
		<div style="height:6px;background:#e7e5e4;border-radius:999px;overflow:hidden;margin-top:8px;">
			<div style="height:100%;width:<?php echo esc_attr( $progress ); ?>%;background:#b5874a;"></div>
		</div>
	</div>
	<?php
}
add_action( 'woocommerce_before_mini_cart', 'arad_mini_cart_free_shipping_bar' );
