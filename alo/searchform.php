<?php $alo_id = wp_unique_id( 'search-' ); ?>
<form role="search" class="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="screen-reader-text" for="<?php echo esc_attr( $alo_id ); ?>">جستجوی کالا</label>
	<input type="search" id="<?php echo esc_attr( $alo_id ); ?>" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="مدل یا برند، مثلاً A56">
	<?php if ( alo_has_shop() ) : ?>
		<input type="hidden" name="post_type" value="product">
	<?php endif; ?>
	<button type="submit">جستجو</button>
</form>
