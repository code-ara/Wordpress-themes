<?php /** Search form. @package Rad */ ?>
<form role="search" method="get" class="rad-search" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="screen-reader-text" for="rad-s"><?php esc_html_e( 'جستجو', 'rad' ); ?></label>
	<input id="rad-s" type="search" name="s" placeholder="<?php echo esc_attr__( 'مثلاً پیراهن سفید یا کفش آکسفورد', 'rad' ); ?>" value="<?php echo esc_attr( get_search_query() ); ?>" />
	<button class="rad-btn rad-btn-ink" type="submit"><?php esc_html_e( 'جستجو', 'rad' ); ?></button>
</form>
