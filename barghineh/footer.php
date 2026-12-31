<?php defined( 'ABSPATH' ) || exit; ?>
<footer class="bq-footer">
	<div class="bq-wrap">
		<div class="bq-footer-grid">
			<div>
				<div class="bq-logo">
					<span class="bq-logo-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></span>
					برقینه
				</div>
				<p>فروشگاه لوازم برقی خانه؛ سبک و سنگین.</p>
			</div>
			<div>
				<h4>خرید</h4>
				<ul>
					<li><a href="<?php echo esc_url( bq_shop_url( array( 'bq_weight' => 'heavy' ) ) ); ?>">لوازم سنگین</a></li>
					<li><a href="<?php echo esc_url( bq_shop_url( array( 'bq_weight' => 'light' ) ) ); ?>">لوازم سبک</a></li>
					<li><a href="<?php echo esc_url( bq_shop_url() ); ?>">همه محصولات</a></li>
				</ul>
			</div>
			<div>
				<h4>تماس</h4>
				<ul>
					<li><?php echo esc_html( bq_text( 'phone' ) ); ?></li>
					<li>شنبه تا پنجشنبه، ۹ تا ۱۸</li>
				</ul>
			</div>
		</div>
		<div class="bq-copy">© <?php echo esc_html( get_bloginfo( 'name' ) ); ?></div>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
