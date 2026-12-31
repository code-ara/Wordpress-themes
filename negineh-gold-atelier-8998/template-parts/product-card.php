<?php
/**
 * Product card template part.
 *
 * @package Negineh_Gold_Atelier
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }
$product = $args['product'] ?? null;
if ( ! $product ) { return; }
$pricing = ng_catalog_product_price( $product );
$existing = get_page_by_path( $product['slug'], OBJECT, 'ng_jewelry' );
$url = $existing ? get_permalink( $existing ) : home_url( '/?ng_item=' . $product['slug'] );
?>
<article class="ng-product">
	<a class="ng-product-media" href="<?php echo esc_url( $url ); ?>">
		<img src="<?php echo esc_url( $product['images'][0] ); ?>" alt="<?php echo esc_attr( $product['title'] ); ?>" loading="lazy">
		<span class="ng-product-badges">
			<?php if ( ! empty( $product['new'] ) ) : ?><span class="ng-badge ng-badge-dark">جدید</span><?php endif; ?>
			<?php if ( ! empty( $product['featured'] ) ) : ?><span class="ng-badge ng-badge-gold">ویژه</span><?php endif; ?>
		</span>
		<span class="ng-product-karat"><?php echo esc_html( ng_fa( $product['karat'] ) ); ?> عیار · <?php echo esc_html( ng_fa( $product['weight'] ) ); ?> گرم</span>
	</a>
	<div class="ng-product-body">
		<a href="<?php echo esc_url( $url ); ?>"><h3 class="ng-product-title"><?php echo esc_html( $product['title'] ); ?></h3></a>
		<p class="ng-product-desc"><?php echo esc_html( $product['shortDesc'] ); ?></p>
		<div class="ng-product-meta"><span>اجرت <?php echo esc_html( ng_fa( $product['wagePercent'] ) ); ?>٪</span><span><?php echo esc_html( ng_fa( $product['weight'] ) ); ?> گرم</span></div>
		<div class="ng-product-bottom">
			<div class="ng-product-price ng-price"><?php echo esc_html( ng_toman( $pricing['total'] ) ); ?><small>تومان</small></div>
			<button type="button" class="ng-add-btn" data-ng-add-cart="<?php echo esc_attr( $product['slug'] ); ?>">🛒 افزودن</button>
		</div>
	</div>
</article>
