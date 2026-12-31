<?php
/**
 * Front page template for Negineh Gold Atelier.
 *
 * @package Negineh_Gold_Atelier
 */

get_header();
$catalog = ng_get_catalog();
$selected_category = isset( $_GET['category'] ) ? sanitize_title( wp_unslash( $_GET['category'] ) ) : '';
$selected_karat    = isset( $_GET['karat'] ) ? (int) $_GET['karat'] : 0;
$search_term       = isset( $_GET['q'] ) ? sanitize_text_field( wp_unslash( $_GET['q'] ) ) : '';
$sort              = isset( $_GET['sort'] ) ? sanitize_key( wp_unslash( $_GET['sort'] ) ) : 'featured';
$single_slug       = isset( $_GET['ng_item'] ) ? sanitize_title( wp_unslash( $_GET['ng_item'] ) ) : '';

if ( $single_slug ) {
	$active_product = null;
	foreach ( $catalog['products'] as $candidate ) {
		if ( $candidate['slug'] === $single_slug ) { $active_product = $candidate; break; }
	}
	if ( $active_product ) {
		$pricing = ng_catalog_product_price( $active_product );
		$related = array_filter( $catalog['products'], function ( $item ) use ( $active_product ) {
			return $item['category'] === $active_product['category'] && $item['slug'] !== $active_product['slug'];
		} );
		?>
		<main class="container ng-section">
			<p><a class="link-gold" href="<?php echo esc_url( home_url( '/#shop' ) ); ?>">← بازگشت به فروشگاه</a></p>
			<div class="ng-single-grid">
				<div class="ng-single-gallery" data-ng-thumbs>
					<img data-ng-main-image src="<?php echo esc_url( $active_product['images'][0] ); ?>" alt="<?php echo esc_attr( $active_product['title'] ); ?>">
					<?php if ( count( $active_product['images'] ) > 1 ) : ?>
						<div class="ng-thumbs">
							<?php foreach ( $active_product['images'] as $img ) : ?>
								<img src="<?php echo esc_url( $img ); ?>" data-src="<?php echo esc_url( $img ); ?>" alt="">
							<?php endforeach; ?>
						</div>
					<?php endif; ?>
				</div>
				<div>
					<span class="ng-badge ng-badge-gold"><?php echo esc_html( ng_fa( $active_product['karat'] ) ); ?> عیار</span>
					<h1 style="margin:10px 0;font-size:28px"><?php echo esc_html( $active_product['title'] ); ?></h1>
					<p class="ng-muted"><?php echo esc_html( $active_product['shortDesc'] ); ?></p>
					<div class="ng-price" style="font-size:24px;margin:14px 0"><?php echo esc_html( ng_toman( $pricing['total'] ) ); ?> تومان</div>
					<div class="ng-breakdown">
						<h3>محاسبه شفاف قیمت طلا</h3>
						<dl>
							<div><dt>ارزش طلای خام (<?php echo esc_html( ng_fa( $active_product['weight'] ) ); ?> گرم × <?php echo esc_html( ng_toman( $pricing['perGram'] ) ); ?>)</dt><dd><?php echo esc_html( ng_toman( $pricing['gold'] ) ); ?> تومان</dd></div>
							<div><dt>اجرت ساخت (<?php echo esc_html( ng_fa( $active_product['wagePercent'] ) ); ?>٪)</dt><dd><?php echo esc_html( ng_toman( $pricing['wage'] ) ); ?> تومان</dd></div>
							<div><dt>قیمت نگین</dt><dd><?php echo $pricing['stone'] ? esc_html( ng_toman( $pricing['stone'] ) ) . ' تومان' : 'بدون نگین'; ?></dd></div>
							<div><dt>مالیات ۹٪ اجرت</dt><dd><?php echo esc_html( ng_toman( $pricing['tax'] ) ); ?> تومان</dd></div>
							<div class="ng-total"><span>قیمت نهایی</span><span><?php echo esc_html( ng_toman( $pricing['total'] ) ); ?> تومان</span></div>
						</dl>
					</div>
					<button type="button" class="ng-btn ng-btn-gold" data-ng-add-cart="<?php echo esc_attr( $active_product['slug'] ); ?>">🛒 افزودن به سبد خرید</button>
				</div>
			</div>
			<?php if ( $related ) : ?>
				<div class="ng-section"><div class="ng-section-head"><h2 class="ng-section-title">محصولات مشابه</h2></div><div class="ng-products">
					<?php foreach ( array_slice( $related, 0, 3 ) as $item ) { get_template_part( 'template-parts/product-card', null, array( 'product' => $item ) ); } ?>
				</div></div>
			<?php endif; ?>
		</main>
		<?php
		get_footer();
		return;
	}
}
?>

<main>
	<section class="ng-hero">
		<img class="ng-hero-bg" src="https://images.pexels.com/photos/13582658/pexels-photo-13582658.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop" alt="">
		<div class="container ng-hero-grid">
			<div>
				<span class="ng-badge ng-badge-gold">✦ مجموعه لوکس طلا و جواهر</span>
				<h1>درخشش <span>طلای ۱۸ عیار</span> با نرخ لحظه‌ای بازار</h1>
				<p>انگشتر، گردنبند، دستبند، گوشواره، نیم‌ست و سکه طلا با فاکتور رسمی، شناسنامه نگین و محاسبه‌ی شفاف اجرت و مالیات.</p>
				<div class="ng-hero-actions">
					<a class="ng-btn ng-btn-gold" href="#shop">ورود به فروشگاه</a>
					<a class="ng-btn ng-btn-outline" href="<?php echo esc_url( home_url( '/?category=seke#shop' ) ); ?>">سکه و شمش طلا</a>
				</div>
				<div class="ng-hero-stats">
					<div><strong>۱،۲۴۰+</strong><span>سفارش موفق</span></div>
					<div><strong>۲۵ سال</strong><span>سابقه در بازار طلا</span></div>
					<div><strong>۴.۸/۵</strong><span>رضایت مشتریان</span></div>
				</div>
			</div>
			<?php echo ng_render_gold_rates_card(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
	</section>

	<section class="ng-trust">
		<div class="container ng-trust-grid">
			<?php
			$trust_items = array(
				array( '🧾', 'فاکتور رسمی', 'همراه شناسنامه نگین و کد رهگیری' ),
				array( '⚖️', 'وزن تضمینی', 'بررسی وزن دقیق روی ترازوی کالیبره' ),
				array( '🚚', 'ارسال بیمه‌شده', 'بسته‌بندی ایمن به سراسر ایران' ),
				array( '🔁', 'بازگشت ۷ روزه', 'اطمینان خاطر در خرید آنلاین' ),
			);
			foreach ( $trust_items as $trust ) :
				?>
				<div class="ng-trust-item"><span class="ng-trust-icon"><?php echo esc_html( $trust[0] ); ?></span><div><strong><?php echo esc_html( $trust[1] ); ?></strong><span><?php echo esc_html( $trust[2] ); ?></span></div></div>
			<?php endforeach; ?>
		</div>
	</section>

	<section class="ng-section">
		<div class="container">
			<div class="ng-section-head"><div><span class="ng-section-label">مجموعه انتخاب‌ها</span><h2 class="ng-section-title">دسته‌بندی زیورآلات</h2></div></div>
			<div class="ng-categories">
				<?php foreach ( $catalog['categories'] as $cat ) : ?>
					<a class="ng-category-card" href="<?php echo esc_url( home_url( '/?category=' . $cat['slug'] . '#shop' ) ); ?>">
						<span class="ng-category-icon"><?php echo esc_html( $cat['icon'] ); ?></span>
						<strong><?php echo esc_html( $cat['name'] ); ?></strong>
						<small><?php echo esc_html( $cat['description'] ); ?></small>
					</a>
				<?php endforeach; ?>
			</div>
		</div>
	</section>

	<section class="ng-section" id="shop" style="background:#fff;border-top:1px solid var(--ng-line);border-bottom:1px solid var(--ng-line)">
		<div class="container">
			<div class="ng-section-head">
				<div><span class="ng-section-label">قیمت شفاف با نرخ روز</span><h2 class="ng-section-title">ویترین فروشگاه</h2></div>
				<a class="ng-btn ng-btn-outline" href="<?php echo esc_url( home_url( '#shop' ) ); ?>">مشاهده همه</a>
			</div>
			<div class="ng-layout">
				<aside class="ng-sidebar">
					<form class="ng-widget ng-filter-form" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
						<h3 style="margin:0 0 6px;color:var(--ng-gold-dark)">فیلتر محصولات</h3>
						<input type="hidden" name="ng_filter" value="1">
						<label class="ng-muted" style="font-size:12px">جستجو</label>
						<input type="search" name="q" value="<?php echo esc_attr( $search_term ); ?>" placeholder="مثلاً انگشتر، سکه…">
						<label class="ng-muted" style="font-size:12px">دسته‌بندی</label>
						<select name="category">
							<option value="">همه دسته‌ها</option>
							<?php foreach ( $catalog['categories'] as $cat ) : ?>
								<option value="<?php echo esc_attr( $cat['slug'] ); ?>" <?php selected( $selected_category, $cat['slug'] ); ?>><?php echo esc_html( $cat['name'] ); ?></option>
							<?php endforeach; ?>
						</select>
						<label class="ng-muted" style="font-size:12px">عیار</label>
						<select name="karat">
							<option value="">همه عیارها</option>
							<option value="18" <?php selected( $selected_karat, 18 ); ?>>۱۸ عیار</option>
							<option value="21" <?php selected( $selected_karat, 21 ); ?>>۲۱ عیار</option>
							<option value="24" <?php selected( $selected_karat, 24 ); ?>>۲۴ عیار</option>
						</select>
						<label class="ng-muted" style="font-size:12px">مرتب‌سازی</label>
						<select name="sort">
							<option value="featured" <?php selected( $sort, 'featured' ); ?>>پیش‌فرض</option>
							<option value="cheap" <?php selected( $sort, 'cheap' ); ?>>ارزان‌ترین</option>
							<option value="expensive" <?php selected( $sort, 'expensive' ); ?>>گران‌ترین</option>
							<option value="weight" <?php selected( $sort, 'weight' ); ?>>سنگین‌ترین</option>
						</select>
						<button type="submit" class="ng-btn ng-btn-gold">اعمال فیلتر</button>
						<a class="ng-btn ng-btn-outline" href="<?php echo esc_url( home_url( '#shop' ) ); ?>">حذف فیلتر</a>
					</form>
					<div class="ng-widget">
						<h3>🔥 محصولات ویژه</h3>
						<ul>
							<?php foreach ( array_slice( $catalog['products'], 0, 5 ) as $popular ) : ?>
								<li><a href="<?php echo esc_url( home_url( '/?ng_item=' . $popular['slug'] ) ); ?>"><?php echo esc_html( $popular['title'] ); ?></a></li>
							<?php endforeach; ?>
						</ul>
					</div>
					<?php if ( is_active_sidebar( 'ng-shop-sidebar' ) ) { dynamic_sidebar( 'ng-shop-sidebar' ); } ?>
				</aside>

				<div>
					<?php
					$filtered = $catalog['products'];
					if ( $selected_category ) {
						$filtered = array_values( array_filter( $filtered, function ( $p ) use ( $selected_category ) { return $p['category'] === $selected_category; } ) );
					}
					if ( $selected_karat ) {
						$filtered = array_values( array_filter( $filtered, function ( $p ) use ( $selected_karat ) { return (int) $p['karat'] === $selected_karat; } ) );
					}
					if ( $search_term ) {
						$filtered = array_values( array_filter( $filtered, function ( $p ) use ( $search_term ) { return strpos( $p['title'] . ' ' . $p['shortDesc'], $search_term ) !== false; } ) );
					}
					usort( $filtered, function ( $a, $b ) use ( $sort ) {
						$pa = ng_catalog_product_price( $a )['total'];
						$pb = ng_catalog_product_price( $b )['total'];
						if ( 'cheap' === $sort ) { return $pa <=> $pb; }
						if ( 'expensive' === $sort ) { return $pb <=> $pa; }
						if ( 'weight' === $sort ) { return (float) $b['weight'] <=> (float) $a['weight']; }
						return (int) ! empty( $b['featured'] ) <=> (int) ! empty( $a['featured'] );
					} );
					?>
					<p class="ng-muted" style="font-size:12px;margin-top:0">نمایش <?php echo esc_html( ng_fa( count( $filtered ) ) ); ?> محصول</p>
					<?php if ( $filtered ) : ?>
						<div class="ng-products">
							<?php foreach ( $filtered as $product ) { get_template_part( 'template-parts/product-card', null, array( 'product' => $product ) ); } ?>
						</div>
					<?php else : ?>
						<div class="ng-widget"><p>محصولی با این فیلترها یافت نشد.</p></div>
					<?php endif; ?>
				</div>
			</div>
		</div>
	</section>

	<section class="ng-section" id="journal">
		<div class="container">
			<div class="ng-section-head"><div><span class="ng-section-label">آگاهی و دانش</span><h2 class="ng-section-title">مجله طلا نگین</h2></div></div>
			<div class="ng-posts-grid">
				<?php
				$journal_posts = new WP_Query( array( 'post_type' => 'post', 'posts_per_page' => 3, 'ignore_sticky_posts' => true ) );
				if ( $journal_posts->have_posts() ) :
					while ( $journal_posts->have_posts() ) : $journal_posts->the_post();
						?>
						<article class="ng-post-card">
							<?php if ( has_post_thumbnail() ) { the_post_thumbnail( 'large' ); } ?>
							<div>
								<span class="ng-badge ng-badge-gold">مجله طلا</span>
								<h3><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
								<p><?php echo esc_html( wp_trim_words( get_the_excerpt(), 24 ) ); ?></p>
							</div>
						</article>
					<?php endwhile; wp_reset_postdata(); else : foreach ( array_slice( $catalog['posts'], 0, 3 ) as $post_data ) : ?>
						<article class="ng-post-card">
							<img src="<?php echo esc_url( $post_data['cover'] ); ?>" alt="">
							<div><span class="ng-badge ng-badge-gold"><?php echo esc_html( $post_data['category'] ); ?></span><h3><?php echo esc_html( $post_data['title'] ); ?></h3><p><?php echo esc_html( wp_trim_words( $post_data['content'], 24 ) ); ?></p></div>
						</article>
					<?php endforeach; endif; ?>
			</div>
		</div>
	</section>
</main>
<?php get_footer(); ?>
