<?php /** Site footer. @package Rad */ ?>
</main>
<footer class="site-footer on-dark">
	<?php rad_tape(); ?>
	<div class="rad-pinstripe">
		<div class="shell rad-footer-grid">
			<div class="rad-footer-brand">
				<p class="logo"><?php esc_html_e( 'راد', 'rad' ); ?></p>
				<p><?php esc_html_e( 'پوشاک مردانه با دوخت دقیق و اصلاح سایز رایگان. در فروشگاه خیابان ولیعصر یا همینجا، با ارسال به همهٔ استانها.', 'rad' ); ?></p>
				<h3><?php esc_html_e( 'از کلکسیون تازه زودتر باخبر شوید', 'rad' ); ?></h3>
				<form class="rad-newsletter" novalidate>
					<label class="screen-reader-text" for="rad-newsletter-email"><?php esc_html_e( 'ایمیل شما', 'rad' ); ?></label>
					<input id="rad-newsletter-email" type="email" dir="ltr" inputmode="email" autocomplete="email" placeholder="name@example.com" />
					<button class="rad-btn rad-btn-primary" type="submit"><?php esc_html_e( 'عضویت', 'rad' ); ?></button>
					<span role="status" class="screen-reader-text"></span>
				</form>
			</div>
			<nav class="rad-footer-links" aria-label="<?php echo esc_attr__( 'فهرست پایین صفحه', 'rad' ); ?>">
				<h2><?php esc_html_e( 'فروشگاه', 'rad' ); ?></h2>
				<?php
				wp_nav_menu( array(
					'theme_location' => 'footer',
					'container'      => false,
					'items_wrap'     => '<ul>%3$s</ul>',
					'fallback_cb'    => 'rad_default_menu',
					'depth'          => 1,
				) );
				?>
			</nav>
			<div class="rad-footer-links wide">
				<h2><?php esc_html_e( 'فروشگاه حضوری', 'rad' ); ?></h2>
				<ul>
					<li><?php echo esc_html( rad_option( 'rad_address', 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۲۴۱۸' ) ); ?></li>
					<li><?php echo esc_html( rad_option( 'rad_phone', '۰۲۱-۵۵۵۰۰۱۴۲' ) ); ?></li>
					<li><?php echo esc_html( rad_option( 'rad_hours', 'شنبه تا پنجشنبه، ۱۰ تا ۲۱' ) ); ?></li>
				</ul>
			</div>
		</div>
		<div class="rad-footer-bottom">
			<div class="shell">
				<span>&copy; <?php echo esc_html( rad_fa( wp_date( 'Y' ) ) ); ?> <?php esc_html_e( 'بوتیک مردانه راد', 'rad' ); ?></span>
				<a href="<?php echo esc_url( rad_shop_url() ); ?>"><?php esc_html_e( 'همهٔ محصولات', 'rad' ); ?></a>
			</div>
		</div>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
