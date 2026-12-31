<?php
/**
 * Fallback Product Card for catalog showcase
 *
 * @package Arad_Boutique
 */
$product = $args['product'] ?? array();
if ( empty( $product ) ) {
	return;
}
$img   = $product['images'][0] ?? ( ARAD_URI . '/public/images/placeholder.svg' );
$price = (int) ( $product['price'] ?? 0 );
$sale  = isset( $product['salePrice'] ) ? (int) $product['salePrice'] : 0;
$off   = ( $sale > 0 && $sale < $price ) ? (int) round( ( ( $price - $sale ) / $price ) * 100 ) : 0;
?>
<article class="arad-product-card">
	<div class="arad-product-media">
		<img src="<?php echo esc_url( $img ); ?>" alt="<?php echo esc_attr( $product['name'] ?? '' ); ?>" loading="lazy" />
		<?php if ( $off > 0 ) : ?>
			<span class="arad-badge"><?php echo esc_html( $off ); ?>٪-</span>
		<?php endif; ?>
	</div>
	<h3 class="arad-product-title"><?php echo esc_html( $product['name'] ?? '' ); ?></h3>
	<div class="arad-price">
		<?php if ( $off > 0 ) : ?>
			<del><?php echo esc_html( arad_format_toman( $price ) ); ?></del>
			<span><?php echo esc_html( arad_format_toman( $sale ) ); ?></span>
		<?php else : ?>
			<span><?php echo esc_html( arad_format_toman( $price ) ); ?></span>
		<?php endif; ?>
	</div>
</article>
