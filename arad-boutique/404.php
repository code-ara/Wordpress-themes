<?php
/**
 * 404 Not Found Template
 *
 * @package Arad_Boutique
 */
get_header();
?>
<div class="arad-container arad-section" style="text-align:center;padding-block:96px;">
	<h1 style="font-size:48px;margin:0 0 12px;">۴۰۴</h1>
	<p style="color:#78716c;margin-bottom:24px;">صفحه مورد نظر یافت نشد.</p>
	<a class="arad-btn arad-btn-dark" href="<?php echo esc_url( home_url( '/' ) ); ?>">بازگشت به صفحه اصلی</a>
</div>
<?php
get_footer();
