<?php
/**
 * Front Page Template
 *
 * @package Arad_Boutique
 */
get_header();
$catalog  = arad_get_catalog();
$products = array_slice( $catalog['products'] ?? array(), 0, 8 );
?>

<section class="arad-hero">
	<img class="arad-hero-bg" src="<?php echo esc_url( ARAD_URI . '/public/images/hero-1.jpg' ); ?>" alt="بوتیک مردانه آراد" />
	<div class="arad-hero-overlay"></div>
	<div class="arad-container">
		<div class="arad-hero-content">
			<span class="arad-eyebrow">کالکشن جدید فصل</span>
			<h1>استایل مردانه، با امضای آراد</h1>
			<p style="color:#e7e5e4;margin-bottom:28px;">کت و شلوار، پیراهن و اکسسوری‌های منتخب با کیفیتی که از اولین لمس حسش می‌کنید.</p>
			<div style="display:flex;gap:12px;flex-wrap:wrap;">
				<a class="arad-btn arad-btn-gold" href="<?php echo esc_url( home_url( '/shop' ) ); ?>">مشاهده فروشگاه</a>
				<a class="arad-btn arad-btn-outline" href="<?php echo esc_url( home_url( '/shop?sale=1' ) ); ?>">تخفیف‌های ویژه</a>
			</div>
		</div>
	</div>
</section>

<section class="arad-section">
	<div class="arad-container">
		<h2 style="font-size:28px;font-weight:900;margin:0 0 28px;">جدیدترین محصولات</h2>
		<div class="arad-grid-4">
			<?php
			if ( function_exists( 'wc_get_products' ) ) {
				$wc_query = new WP_Query( array( 'post_type' => 'product', 'posts_per_page' => 8 ) );
				if ( $wc_query->have_posts() ) {
					while ( $wc_query->have_posts() ) {
						$wc_query->the_post();
						wc_get_template_part( 'content', 'product' );
					}
					wp_reset_postdata();
				}
			} else {
				foreach ( $products as $item ) {
					get_template_part( 'template-parts/product-card', null, array( 'product' => $item ) );
				}
			}
			?>
		</div>
	</div>
</section>

<?php
get_footer();
