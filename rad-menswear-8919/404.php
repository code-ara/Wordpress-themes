<?php /** 404. @package Rad */ ?>
<?php get_header(); ?>
<div class="rad-page shell" style="text-align:center">
	<?php rad_tape( true ); ?>
	<h1 class="entry-title" style="font-size:110px;margin:32px 0 8px"><?php echo esc_html( rad_fa( 404 ) ); ?></h1>
	<h2 style="font-family:var(--rad-display);font-size:40px;margin:0"><?php esc_html_e( 'این صفحه در رگال ما نیست', 'rad' ); ?></h2>
	<p><?php esc_html_e( 'شاید محصول از فروشگاه برداشته شده یا نشانی صفحه اشتباه نوشته شده باشد.', 'rad' ); ?></p>
	<a class="rad-btn rad-btn-ink" href="<?php echo esc_url( rad_shop_url() ); ?>"><?php esc_html_e( 'رفتن به فروشگاه', 'rad' ); ?></a>
</div>
<?php get_footer(); ?>
