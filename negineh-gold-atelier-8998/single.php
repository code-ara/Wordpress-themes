<?php
/**
 * Single post and jewelry item template.
 *
 * @package Negineh_Gold_Atelier
 */

get_header();
?>

<main class="container ng-section">
	<?php while ( have_posts() ) : the_post();
		if ( 'ng_jewelry' === get_post_type() ) :
			$karat  = (int) ( get_post_meta( get_the_ID(), '_ng_karat', true ) ?: 18 );
			$weight = (float) get_post_meta( get_the_ID(), '_ng_weight', true );
			$wage   = (float) get_post_meta( get_the_ID(), '_ng_wage_percent', true );
			$stone  = (float) get_post_meta( get_the_ID(), '_ng_stone_price', true );
			$making = (float) get_post_meta( get_the_ID(), '_ng_making_fee', true );
			$rates  = ng_get_gold_rates();
			$per_gram = 24 === $karat ? $rates['gram24'] : ( 21 === $karat ? $rates['gram21'] : $rates['gram18'] );
			$gold_value = $weight * $per_gram;
			$wage_value = $gold_value * $wage / 100;
			$tax = ( $wage_value + $making ) * 0.09;
			$total = round( ( $gold_value + $wage_value + $stone + $making + $tax ) / 1000 ) * 1000;
			$image_url = get_post_meta( get_the_ID(), '_ng_image_url', true ) ?: wp_get_attachment_image_url( get_post_thumbnail_id(), 'large' );
			?>
			<div class="ng-single-grid">
				<div class="ng-single-gallery">
					<?php if ( $image_url ) : ?><img src="<?php echo esc_url( $image_url ); ?>" alt="<?php the_title_attribute(); ?>"><?php else : the_post_thumbnail( 'large' ); endif; ?>
				</div>
				<div>
					<span class="ng-badge ng-badge-gold"><?php echo esc_html( ng_fa( $karat ) ); ?> عیار</span>
					<h1 style="font-size:26px;margin:10px 0"><?php the_title(); ?></h1>
					<p class="ng-muted"><?php echo esc_html( get_the_excerpt() ); ?></p>
					<div class="ng-price" style="font-size:24px;margin:12px 0"><?php echo esc_html( ng_toman( $total ) ); ?> تومان</div>
					<div class="ng-breakdown">
						<h3>جزئیات محاسبه قیمت طلا</h3>
						<dl>
							<div><dt>وزن</dt><dd><?php echo esc_html( ng_fa( $weight ) ); ?> گرم</dd></div>
							<div><dt>ارزش طلای خام</dt><dd><?php echo esc_html( ng_toman( $gold_value ) ); ?> تومان</dd></div>
							<div><dt>اجرت <?php echo esc_html( ng_fa( $wage ) ); ?>٪</dt><dd><?php echo esc_html( ng_toman( $wage_value ) ); ?> تومان</dd></div>
							<div><dt>نگین</dt><dd><?php echo $stone ? esc_html( ng_toman( $stone ) ) . ' تومان' : 'بدون نگین'; ?></dd></div>
							<div><dt>مالیات</dt><dd><?php echo esc_html( ng_toman( $tax ) ); ?> تومان</dd></div>
							<div class="ng-total"><span>قیمت نهایی</span><span><?php echo esc_html( ng_toman( $total ) ); ?> تومان</span></div>
						</dl>
					</div>
					<?php if ( class_exists( 'WooCommerce' ) ) { woocommerce_template_single_add_to_cart(); } ?>
					<div class="ng-page-content" style="margin-top:20px"><?php the_content(); ?></div>
				</div>
			</div>
		<?php else : ?>
			<article class="ng-widget ng-page-content" style="max-width:860px;margin-inline:auto">
				<?php if ( has_post_thumbnail() ) { the_post_thumbnail( 'large', array( 'style' => 'width:100%;max-height:420px;object-fit:cover;border-radius:14px;margin-bottom:22px' ) ); } ?>
				<span class="ng-badge ng-badge-gold"><?php echo esc_html( get_the_date() ); ?> · <?php echo esc_html( get_the_category_list( ' / ' ) ); ?></span>
				<h1 style="font-size:28px;line-height:1.45"><?php the_title(); ?></h1>
				<div><?php the_content(); ?></div>
			</article>
		<?php endif; ?>
	<?php endwhile; ?>
</main>
<?php get_footer(); ?>
