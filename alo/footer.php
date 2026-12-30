</main>
<footer class="site-footer">
	<div class="shell">
		<div>
			<p class="logo"><?php echo esc_html( get_theme_mod( 'alo_name', 'الو' ) ); ?></p>
			<?php foreach ( array( 'alo_address', 'alo_hours' ) as $alo_key ) : ?>
				<?php if ( get_theme_mod( $alo_key ) ) : ?>
					<p><?php echo nl2br( esc_html( get_theme_mod( $alo_key ) ) ); ?></p>
				<?php endif; ?>
			<?php endforeach; ?>
			<?php if ( get_theme_mod( 'alo_phone' ) ) : ?>
				<p class="tel"><bdi dir="ltr"><?php echo esc_html( alo_digits( get_theme_mod( 'alo_phone' ) ) ); ?></bdi></p>
			<?php endif; ?>
		</div>
		<nav aria-label="پایین صفحه"><?php alo_menu( 'footer' ); ?></nav>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
