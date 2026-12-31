<?php
defined( 'ABSPATH' ) || exit;

get_header();

/** Prints a row of product cards. */
function bq_row( $title, $link, $args ) {
	$query = new WP_Query( array_merge( array(
		'post_type'      => 'product',
		'post_status'    => 'publish',
		'posts_per_page' => 4,
		'no_found_rows'  => true,
		'tax_query'      => array( array( 'taxonomy' => 'product_visibility', 'field' => 'name', 'terms' => 'exclude-from-catalog', 'operator' => 'NOT IN' ) ),
	), $args ) );
	if ( ! $query->have_posts() ) {
		return;
	}
	echo '<section class="bq-section woocommerce"><div class="bq-section-head"><h2>' . esc_html( $title ) . '</h2><a href="' . esc_url( $link ) . '">مشاهده همه</a></div><ul class="products bq-grid">';
	while ( $query->have_posts() ) {
		$query->the_post();
		wc_get_template_part( 'content', 'product' );
	}
	echo '</ul></section>';
	wp_reset_postdata();
}

$bq_catalog = json_decode( file_get_contents( get_theme_file_path( 'demo/catalog.json' ) ), true );
?>
<main class="bq-wrap">
	<section class="bq-hero">
		<div class="bq-hero-text">
			<h1><?php echo esc_html( bq_text( 'hero_title' ) ); ?></h1>
			<p><?php echo esc_html( bq_text( 'hero_text' ) ); ?></p>
			<div class="bq-actions">
				<a class="bq-btn" href="<?php echo esc_url( bq_shop_url() ); ?>">دیدن محصولات</a>
				<a class="bq-btn bq-btn-ghost" href="<?php echo esc_url( bq_shop_url( array( 'bq_weight' => 'heavy' ) ) ); ?>">لوازم سنگین</a>
			</div>
		</div>
		<div class="bq-hero-art">
			<img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/tv.jpg' ) ); ?>" alt="تلویزیون">
			<img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/fridge.jpg' ) ); ?>" alt="یخچال فریزر">
			<img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/washer.jpg' ) ); ?>" alt="ماشین لباسشویی">
			<img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/vacuum.jpg' ) ); ?>" alt="جاروبرقی">
		</div>
	</section>

	<nav class="bq-cats" aria-label="خرید بر اساس دسته">
		<?php
		foreach ( $bq_catalog['categories'] as $bq_cat ) :
			$bq_term = taxonomy_exists( 'product_cat' ) ? get_term_by( 'slug', $bq_cat['slug'], 'product_cat' ) : false;
			$bq_link = $bq_term ? get_term_link( $bq_term ) : bq_shop_url();
			?>
			<a class="bq-cat" href="<?php echo esc_url( $bq_link ); ?>">
				<img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/' . $bq_cat['image'] . '.jpg' ) ); ?>" alt="">
				<?php echo esc_html( $bq_term ? $bq_term->name : $bq_cat['name'] ); ?>
			</a>
		<?php endforeach; ?>
	</nav>

	<?php
	if ( class_exists( 'WooCommerce' ) ) {
		$bq_sale = wc_get_product_ids_on_sale();
		if ( $bq_sale ) {
			bq_row( 'تخفیف‌دارها', bq_shop_url(), array( 'post__in' => $bq_sale ) );
		}
	}
	?>

	<section class="bq-section bq-split">
		<div class="bq-door bq-door-heavy">
			<h3>لوازم سنگین</h3>
			<ul>
				<li>حمل با باربری تا داخل خانه</li>
				<li>نصب و راه‌اندازی رایگان</li>
				<li>تلویزیون، یخچال، لباسشویی و کولر</li>
			</ul>
			<a class="bq-btn bq-btn-amber" href="<?php echo esc_url( bq_shop_url( array( 'bq_weight' => 'heavy' ) ) ); ?>">خرید کالای سنگین</a>
		</div>
		<div class="bq-door bq-door-light">
			<h3>لوازم سبک</h3>
			<ul>
				<li>ارسال پستی</li>
				<li>رایگان برای خرید بالای ۵ میلیون تومان</li>
				<li>جارو، اتو، پنکه، تصفیه هوا و ساندبار</li>
			</ul>
			<a class="bq-btn" href="<?php echo esc_url( bq_shop_url( array( 'bq_weight' => 'light' ) ) ); ?>">خرید کالای سبک</a>
		</div>
	</section>

	<?php
	if ( class_exists( 'WooCommerce' ) ) {
		foreach ( array( 'heavy' => 'پرفروش‌های سنگین', 'light' => 'سبک و کاربردی' ) as $bq_weight => $bq_title ) {
			bq_row( $bq_title, bq_shop_url( array( 'bq_weight' => $bq_weight ) ), array(
				'meta_query' => array( array( 'key' => '_bq_weight_class', 'value' => $bq_weight ) ),
			) );
		}
	}
	?>

	<section class="bq-section bq-services">
		<div><b>ضمانت اصالت</b><span>همه کالاها با گارانتی شرکتی</span></div>
		<div><b>نصب در محل</b><span>برای لوازم سنگین</span></div>
		<div><b>۷ روز بازگشت</b><span>در صورت ایراد فنی</span></div>
		<div><b>پرداخت در محل</b><span>هنگام تحویل کالا</span></div>
	</section>
</main>
<?php
get_footer();
