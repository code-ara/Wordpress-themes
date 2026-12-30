<?php
/**
 * Home page: the shelf, the budget slider, discounts, brands and accessories.
 *
 * @package Alo
 */

get_header();

$alo_phone_args = array( 'status' => 'publish', 'limit' => 60, 'stock_status' => 'instock' );
if ( alo_has_shop() && term_exists( 'phone', 'product_cat' ) ) {
	$alo_phone_args['category'] = array( 'phone' );
}
$alo_phones = alo_has_shop() ? wc_get_products( $alo_phone_args ) : array();
$alo_shelf  = alo_has_shop() ? wc_get_products( array_merge( $alo_phone_args, array( 'limit' => 6, 'featured' => true, 'orderby' => 'date', 'order' => 'ASC' ) ) ) : array();
if ( ! $alo_shelf ) {
	$alo_shelf = array_slice( $alo_phones, 0, 6 );
}
usort( $alo_phones, fn( $a, $b ) => (float) $b->get_price() <=> (float) $a->get_price() );
?>
<section class="hero">
	<div class="shell">
		<h1><?php echo nl2br( esc_html( get_theme_mod( 'alo_hero', "الو؟\nگوشی نو می‌خوای؟" ) ) ); ?></h1>
		<div>
			<p><?php echo esc_html( get_theme_mod( 'alo_hero_text', 'از ویترین انتخاب کن، قیمتش زیر همان گوشی نوشته.' ) ); ?></p>
			<a class="btn" href="<?php echo esc_url( alo_category_url( 'phone' ) ); ?>">دیدن همه‌ی گوشی‌ها</a>
		</div>
	</div>
	<?php if ( $alo_shelf ) : ?>
		<div class="shelf">
			<ul aria-label="ویترین">
				<?php foreach ( $alo_shelf as $alo_item ) : ?>
					<li>
						<a href="<?php echo esc_url( $alo_item->get_permalink() ); ?>">
							<?php echo $alo_item->get_image( 'woocommerce_single', array( 'alt' => '', 'loading' => 'eager' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
							<span class="tag"><span><?php echo esc_html( $alo_item->get_name() ); ?></span><strong><?php echo esc_html( alo_short_price( $alo_item->get_price() ) ); ?></strong></span>
						</a>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	<?php endif; ?>
</section>

<?php if ( ! $alo_phones && current_user_can( 'manage_options' ) ) : ?>
	<section class="shell block">
		<h2>ویترین هنوز خالی است</h2>
		<p>ووکامرس را فعال کنید و از <a href="<?php echo esc_url( admin_url( 'themes.php?page=alo-demo' ) ); ?>">کالاهای نمونه</a> شروع کنید. این پیام را فقط مدیر سایت می‌بیند.</p>
	</section>
<?php endif; ?>

<?php
if ( count( $alo_phones ) > 1 ) :
	$alo_high   = (int) ceil( (float) $alo_phones[0]->get_price() / 5000000 ) * 5;
	$alo_low    = (int) ceil( (float) end( $alo_phones )->get_price() / 5000000 ) * 5;
	$alo_high   = max( $alo_high, $alo_low + 5 );
	$alo_budget = min( max( 50, $alo_low ), $alo_high );
	?>
	<section class="shell block budget-finder" data-url="<?php echo esc_url( alo_category_url( 'phone' ) ); ?>">
		<div>
			<h2>چقدر می‌خوای خرج کنی؟</h2>
			<p class="mute">دسته را بکش؛ بهترین گوشی‌هایی که با این بودجه می‌شود خرید را نشان می‌دهیم.</p>
			<label for="alo-budget"><span class="screen-reader-text">بودجه به میلیون تومان</span>
				<span class="big" aria-hidden="true">تا <output><?php echo esc_html( alo_digits( $alo_budget ) ); ?></output> <small>میلیون تومان</small></span>
			</label>
			<input class="budget" id="alo-budget" type="range" min="<?php echo (int) $alo_low; ?>" max="<?php echo (int) $alo_high; ?>" step="5" value="<?php echo (int) $alo_budget; ?>">
			<a class="btn more" href="<?php echo esc_url( add_query_arg( 'max_price', $alo_budget * 1000000, alo_category_url( 'phone' ) ) ); ?>">دیدن همه‌ی این گوشی‌ها</a>
		</div>
		<ul aria-live="polite">
			<?php
			$alo_shown = 0;
			foreach ( $alo_phones as $alo_item ) :
				$alo_fits   = (float) $alo_item->get_price() <= $alo_budget * 1000000 && $alo_shown < 3;
				$alo_shown += $alo_fits ? 1 : 0;
				?>
				<li data-price="<?php echo esc_attr( $alo_item->get_price() ); ?>"<?php echo $alo_fits ? '' : ' hidden'; ?>>
					<span class="pic"><?php echo $alo_item->get_image( 'woocommerce_thumbnail', array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
					<span>
						<a href="<?php echo esc_url( $alo_item->get_permalink() ); ?>"><?php echo esc_html( $alo_item->get_name() ); ?></a>
						<span class="price"><?php echo wp_kses_post( $alo_item->get_price_html() ); ?></span>
					</span>
				</li>
			<?php endforeach; ?>
		</ul>
	</section>
<?php endif; ?>

<?php if ( alo_has_shop() && wc_get_product_ids_on_sale() ) : ?>
	<section class="shell block">
		<h2>ارزان‌تر شده‌ها</h2>
		<?php echo do_shortcode( '[sale_products limit="4" columns="4" orderby="popularity"]' ); ?>
	</section>
<?php endif; ?>

<?php $alo_brands = alo_has_shop() ? alo_brands() : array(); ?>
<?php if ( $alo_brands ) : ?>
	<section class="shell block">
		<h2>برندها</h2>
		<ul class="brands">
			<?php foreach ( $alo_brands as $alo_brand ) : ?>
				<li><a href="<?php echo esc_url( get_term_link( $alo_brand ) ); ?>"><strong><?php echo esc_html( $alo_brand->name ); ?></strong><span><?php echo esc_html( alo_digits( $alo_brand->count ) ); ?> کالا</span></a></li>
			<?php endforeach; ?>
		</ul>
	</section>
<?php endif; ?>

<?php if ( alo_has_shop() && term_exists( 'accessory', 'product_cat' ) ) : ?>
	<section class="shell block">
		<h2>شارژر، هدفون، کابل</h2>
		<?php echo do_shortcode( '[products limit="4" columns="4" category="accessory"]' ); ?>
	</section>
<?php endif; ?>
<?php
get_footer();
