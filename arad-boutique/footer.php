<?php
/**
 * Site Footer
 *
 * @package Arad_Boutique
 */
$catalog = arad_get_catalog();
?>
</main>
<footer class="arad-footer">
	<div class="arad-container arad-footer-grid">
		<div>
			<h4>بوتیک مردانه آراد</h4>
			<p style="font-size:14px;line-height:1.9;">ارائه پوشاک و اکسسوری مردانه با ضمانت اصالت کالا، دوخت اختصاصی و ۷ روز ضمانت بازگشت.</p>
		</div>
		<div>
			<h4>دسترسی سریع</h4>
			<ul>
				<li><a href="<?php echo esc_url( home_url( '/shop' ) ); ?>">فروشگاه</a></li>
				<li><a href="<?php echo esc_url( home_url( '/shop?sale=1' ) ); ?>">حراج ویژه</a></li>
				<li><a href="<?php echo esc_url( home_url( '/track' ) ); ?>">پیگیری سفارش</a></li>
				<li><a href="<?php echo esc_url( home_url( '/about' ) ); ?>">درباره ما</a></li>
			</ul>
		</div>
		<div>
			<h4>دسته‌بندی‌ها</h4>
			<ul>
				<?php foreach ( $catalog['categories'] ?? array() as $cat ) : ?>
					<li><a href="<?php echo esc_url( home_url( '/shop?category=' . $cat['slug'] ) ); ?>"><?php echo esc_html( $cat['name'] ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		</div>
		<div>
			<h4>تماس با ما</h4>
			<p style="font-size:14px;margin:0 0 8px;">تهران، خیابان ولیعصر، بالاتر از پارک ساعی، مجتمع تجاری آراد، واحد ۱۲</p>
			<p style="font-size:14px;margin:0;" dir="ltr">۰۲۱-۸۸۶۵۴۳۲۱</p>
		</div>
	</div>
	<div class="arad-footer-bottom">
		<div class="arad-container">© تمامی حقوق مادی و معنوی این وب‌سایت متعلق به بوتیک مردانه آراد است.</div>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
