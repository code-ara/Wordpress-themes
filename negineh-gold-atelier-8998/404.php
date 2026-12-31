<?php
/**
 * 404 template.
 *
 * @package Negineh_Gold_Atelier
 */

get_header();
?>
<main class="container ng-section" style="text-align:center">
	<div class="ng-widget" style="max-width:520px;margin-inline:auto;padding:42px 24px">
		<div style="font-size:48px">💎</div>
		<h1>صفحه پیدا نشد</h1>
		<p class="ng-muted">آدرس مورد نظر وجود ندارد. از ویترین طلا نگین دیدن کنید.</p>
		<a class="ng-btn ng-btn-gold" href="<?php echo esc_url( home_url( '/' ) ); ?>">بازگشت به خانه</a>
	</div>
</main>
<?php get_footer(); ?>
