<?php
/**
 * Search form.
 *
 * @package Negineh_Gold_Atelier
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }
?>
<form role="search" method="get" class="ng-search-form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="sr-only" for="ng-search-input">جستجو</label>
	<input id="ng-search-input" type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="جستجوی انگشتر، گردنبند، سکه…">
	<button type="submit" class="ng-btn ng-btn-gold">جستجو</button>
</form>
