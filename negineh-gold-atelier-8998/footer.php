<?php
/**
 * Site footer.
 *
 * @package Negineh_Gold_Atelier
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }
$catalog = ng_get_catalog();
?>
<footer class="ng-footer" id="contact">
	<div class="container ng-footer-grid">
		<div>
			<h3>گالری طلا نگین</h3>
			<p>بیش از ۲۵ سال تجربه در بازار طلای تهران. فروش انواع زیورآلات ۱۸ عیار، سرویس و سکه و شمش با فاکتور رسمی، شناسنامه نگین و ارسال بیمه‌شده.</p>
			<p>📍 <?php echo esc_html( get_theme_mod( 'ng_address', 'تهران، بازار طلای عباس‌آباد، پلاک ۱۱۲' ) ); ?><br>
			☎ <?php echo esc_html( get_theme_mod( 'ng_phone', '۰۲۱-۵۵۶۶۷۷۸۸' ) ); ?></p>
		</div>

		<div>
			<h3>دسته‌بندی زیورآلات</h3>
			<ul>
				<?php foreach ( $catalog['categories'] as $cat ) : ?>
					<li><a href="<?php echo esc_url( home_url( '/?category=' . $cat['slug'] . '#shop' ) ); ?>"><?php echo esc_html( $cat['icon'] . ' ' . $cat['name'] ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		</div>

		<div>
			<h3>دسترسی سریع</h3>
			<ul>
				<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>">صفحه اصلی</a></li>
				<li><a href="<?php echo esc_url( home_url( '#shop' ) ); ?>">فروشگاه طلا</a></li>
				<li><a href="<?php echo esc_url( home_url( '#journal' ) ); ?>">مجله طلا</a></li>
				<li><a href="<?php echo esc_url( ng_shop_url( 'cart' ) ); ?>">سبد خرید</a></li>
				<li><a href="<?php echo esc_url( admin_url( 'themes.php?page=ng-gold-rates' ) ); ?>">مدیریت نرخ طلا</a></li>
			</ul>
		</div>

		<div>
			<h3>خبرنامه نرخ طلا</h3>
			<p>هر صبح نرخ روز طلا و کد تخفیف‌های ویژه را از طریق ایمیل دریافت کنید.</p>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="ng_subscribe">
				<?php wp_nonce_field( 'ng_subscribe_action' ); ?>
				<label class="sr-only" for="ng-subscribe-email">ایمیل</label>
				<input id="ng-subscribe-email" name="email" type="email" dir="ltr" placeholder="you@example.com" required>
				<button type="submit" class="ng-btn ng-btn-gold" style="margin-top:8px;padding:8px 12px">عضویت</button>
			</form>
		</div>
	</div>
	<div class="ng-footer-bottom">
		© <?php echo esc_html( gmdate( 'Y' ) ); ?> گالری طلا نگین — پوسته فروشگاهی وردپرس/ووکامرس، راست‌چین و سازگار با موبایل.
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
