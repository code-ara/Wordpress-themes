<?php /** Boutique front page. @package Rad */ ?>
<?php get_header(); ?>

<section class="rad-hero on-dark rad-pinstripe">
	<div class="shell rad-hero-grid">
		<div class="rad-hero-copy">
			<p class="rad-eyebrow"><?php esc_html_e( 'کلکسیون پاییز و زمستان', 'rad' ); ?></p>
			<h1><?php esc_html_e( 'کتوشلوار،', 'rad' ); ?><br /><?php esc_html_e( 'آنطور که باید بنشیند.', 'rad' ); ?></h1>
			<p class="lead"><?php esc_html_e( 'پارچهٔ پشمی، دوخت نیمهکانواس و اصلاح سایز رایگان در آتلیهٔ راد. از پیراهن تا کفش، هر چه برای یک ظاهر مرتب لازم است همینجاست.', 'rad' ); ?></p>
			<div class="rad-hero-actions">
				<a class="rad-btn rad-btn-primary" href="<?php echo esc_url( rad_shop_url() ); ?>"><?php esc_html_e( 'دیدن کلکسیون', 'rad' ); ?></a>
				<a class="rad-btn rad-btn-outline-light" href="<?php echo esc_url( rad_shop_url() ); ?>"><?php esc_html_e( 'کفشها و اکسسوری', 'rad' ); ?></a>
			</div>
		</div>
		<div class="rad-hero-media">
			<img src="<?php echo esc_url( RAD_URI . '/screenshot.png' ); ?>" alt="<?php echo esc_attr__( 'کت پشمی زغالی روی مانکن خیاطی با متر زرد', 'rad' ); ?>" />
			<a class="rad-hero-tag" href="<?php echo esc_url( rad_shop_url() ); ?>">
				<span><?php esc_html_e( 'در تصویر', 'rad' ); ?></span>
				<strong><?php esc_html_e( 'کتوشلوار دوبل زغالی البرز', 'rad' ); ?></strong>
				<?php echo esc_html( rad_money( 18900000 ) ); ?>
			</a>
		</div>
	</div>
	<?php rad_tape(); ?>
</section>

<section class="rad-perks" aria-label="<?php echo esc_attr__( 'مزایای خرید', 'rad' ); ?>">
	<div class="shell">
		<ul>
			<li><span class="mark" aria-hidden="true">&#128666;</span><span><strong><?php esc_html_e( 'ارسال به همهٔ استانها', 'rad' ); ?></strong><small><?php esc_html_e( 'رایگان برای خرید بالای ۵ میلیون تومان', 'rad' ); ?></small></span></li>
			<li><span class="mark" aria-hidden="true">&#8634;</span><span><strong><?php esc_html_e( '۷ روز مهلت تعویض', 'rad' ); ?></strong><small><?php esc_html_e( 'اگر سایز یا رنگ مناسب نبود', 'rad' ); ?></small></span></li>
			<li><span class="mark" aria-hidden="true">&#9986;</span><span><strong><?php esc_html_e( 'اصلاح سایز رایگان', 'rad' ); ?></strong><small><?php esc_html_e( 'قد آستین، قد شلوار و دور کمر', 'rad' ); ?></small></span></li>
			<li><span class="mark" aria-hidden="true">&#128179;</span><span><strong><?php esc_html_e( 'پرداخت هنگام تحویل', 'rad' ); ?></strong><small><?php esc_html_e( 'در همهٔ شهرها', 'rad' ); ?></small></span></li>
		</ul>
	</div>
</section>

<?php $tiles = rad_category_tiles(); ?>
<section class="rad-section">
	<div class="shell">
		<div class="rad-section-head">
			<h2><?php esc_html_e( 'دستهبندیها', 'rad' ); ?></h2>
			<a href="<?php echo esc_url( rad_shop_url() ); ?>"><?php esc_html_e( 'همهٔ محصولات', 'rad' ); ?></a>
		</div>
		<div class="rad-cats">
			<?php foreach ( $tiles as $tile ) : ?>
				<a class="rad-cat <?php echo ! empty( $tile['big'] ) ? 'big' : ''; ?>" href="<?php echo esc_url( $tile['url'] ); ?>">
					<img src="<?php echo esc_url( $tile['image'] ); ?>" alt="" loading="lazy" decoding="async" />
					<div><strong><?php echo esc_html( $tile['name'] ); ?></strong><small><?php echo esc_html( $tile['blurb'] ); ?></small></div>
				</a>
			<?php endforeach; ?>
		</div>
	</div>
</section>

<?php $featured = rad_featured_products( 8 ); ?>
<?php if ( ! empty( $featured ) ) : ?>
	<section class="rad-section" style="padding-top:0">
		<div class="shell">
			<div class="rad-section-head">
				<div><h2><?php esc_html_e( 'منتخب راد', 'rad' ); ?></h2><p><?php esc_html_e( 'چیزهایی که مشتریها بیشتر از همه برمیدارند.', 'rad' ); ?></p></div>
				<a href="<?php echo esc_url( rad_shop_url() ); ?>"><?php esc_html_e( 'پرفروشترینها', 'rad' ); ?></a>
			</div>
			<div class="rad-products">
				<?php foreach ( $featured as $product ) { rad_product_card( $product ); } ?>
			</div>
		</div>
	</section>
<?php endif; ?>

<section class="rad-atelier on-dark">
	<div class="shell rad-atelier-grid">
		<div class="rad-atelier-media">
			<img src="https://images.pexels.com/photos/6765652/pexels-photo-6765652.jpeg?auto=compress&cs=tinysrgb&w=1000" alt="<?php echo esc_attr__( 'خیاط در حال اندازهگیری کت روی تن مشتری', 'rad' ); ?>" loading="lazy" />
		</div>
		<div class="rad-atelier-copy">
			<p style="color:var(--rad-tape);font-size:14px"><?php esc_html_e( 'آتلیهٔ راد', 'rad' ); ?></p>
			<h2><?php esc_html_e( 'هر کت، به اندازهٔ صاحبش', 'rad' ); ?></h2>
			<p><?php esc_html_e( 'کتوشلوار آماده کمتر پیش میآید که از اول دقیق بنشیند. برای همین هر چه از راد بخرید، در آتلیهٔ خودمان به اندازهٔ شما درمیآید و هزینهای ندارد.', 'rad' ); ?></p>
			<ul>
				<li><?php esc_html_e( 'کوتاه و بلند کردن قد آستین و قد شلوار', 'rad' ); ?></li>
				<li><?php esc_html_e( 'تنگ و گشاد کردن دور کمر تا چهار سانتیمتر', 'rad' ); ?></li>
				<li><?php esc_html_e( 'تحویل سهرزوزه؛ اندازهها را در توضیحات سفارش بنویسید', 'rad' ); ?></li>
			</ul>
			<a class="rad-btn rad-btn-outline-light" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'بازگشت به خانه', 'rad' ); ?></a>
		</div>
	</div>
</section>

<?php get_footer(); ?>
