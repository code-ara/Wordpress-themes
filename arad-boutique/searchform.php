<?php
/**
 * Custom Search Form
 *
 * @package Arad_Boutique
 */
?>
<form role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<input type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="جستجوی محصولات، مثلاً «کت و شلوار»…" aria-label="جستجو" />
	<?php if ( function_exists( 'WC' ) ) : ?>
		<input type="hidden" name="post_type" value="product" />
	<?php endif; ?>
</form>
