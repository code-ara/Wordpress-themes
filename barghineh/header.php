<?php defined( 'ABSPATH' ) || exit; ?>
<!doctype html>
<html <?php language_attributes(); ?> dir="rtl">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<div class="bq-topbar">
	<div class="bq-wrap">
		<span><?php echo esc_html( bq_text( 'topbar' ) ); ?></span>
		<span>پشتیبانی: <?php echo esc_html( bq_text( 'phone' ) ); ?></span>
	</div>
</div>
<header class="bq-header">
	<div class="bq-wrap bq-header-main">
		<a class="bq-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>">
			<span class="bq-logo-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></span>
			برقینه
		</a>
		<form class="bq-search" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
			<label class="bq-sr" for="bq-s">جست‌وجوی محصول</label>
			<input id="bq-s" type="search" name="s" placeholder="دنبال چه دستگاهی هستید؟" value="<?php echo esc_attr( get_search_query() ); ?>">
			<input type="hidden" name="post_type" value="product">
			<button type="submit">جست‌وجو</button>
		</form>
		<?php if ( class_exists( 'WooCommerce' ) ) : ?>
			<a class="bq-cart-link" href="<?php echo esc_url( wc_get_cart_url() ); ?>">
				سبد خرید <?php echo bq_cart_count(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</a>
		<?php endif; ?>
	</div>
	<nav class="bq-nav" aria-label="دسته‌بندی‌ها">
		<div class="bq-wrap">
			<?php
			if ( has_nav_menu( 'primary' ) ) {
				wp_nav_menu( array( 'theme_location' => 'primary', 'container' => false, 'depth' => 1 ) );
			} else {
				echo '<ul><li><a href="' . esc_url( bq_shop_url() ) . '">همه محصولات</a></li>';
				$bq_terms = taxonomy_exists( 'product_cat' ) ? get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => true, 'parent' => 0, 'orderby' => 'term_id' ) ) : array();
				foreach ( (array) $bq_terms as $bq_term ) {
					if ( $bq_term instanceof WP_Term && 'uncategorized' !== $bq_term->slug ) {
						echo '<li><a href="' . esc_url( get_term_link( $bq_term ) ) . '">' . esc_html( $bq_term->name ) . '</a></li>';
					}
				}
				$bq_track = get_page_by_path( 'order-tracking' );
				if ( $bq_track ) {
					echo '<li><a href="' . esc_url( get_permalink( $bq_track ) ) . '">پیگیری سفارش</a></li>';
				}
				echo '</ul>';
			}
			?>
		</div>
	</nav>
</header>
