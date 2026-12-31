<?php
defined( 'ABSPATH' ) || exit;

get_header();
?>
<main class="bq-wrap bq-page">
	<div class="bq-empty">
		<h1 class="bq-page-title">این صفحه پیدا نشد</h1>
		<p>شاید نشانی اشتباه باشد یا محصول حذف شده باشد.</p>
		<a class="bq-btn" href="<?php echo esc_url( bq_shop_url() ); ?>">رفتن به فروشگاه</a>
	</div>
</main>
<?php
get_footer();
