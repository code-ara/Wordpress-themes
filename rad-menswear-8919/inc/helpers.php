<?php
/** Small helpers shared by the templates. @package Rad */

function rad_fa( $value ) {
	return strtr( (string) $value, array( '0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴', '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹' ) );
}

function rad_money( $amount ) {
	return rad_fa( number_format( (float) $amount, 0, '.', ',' ) ) . ' تومان';
}

function rad_shop_url() {
	if ( function_exists( 'wc_get_page_id' ) ) {
		$id = wc_get_page_id( 'shop' );
		if ( $id > 0 ) {
			return get_permalink( $id );
		}
	}
	return home_url( '/shop/' );
}

function rad_cart_link() {
	if ( function_exists( 'wc_get_cart_url' ) && function_exists( 'WC' ) ) {
		$url   = wc_get_cart_url();
		$count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
	} else {
		$url   = rad_shop_url();
		$count = 0;
	}
	printf(
		'<a class="rad-cart-link" href="%1$s" aria-label="%2$s"><span aria-hidden="true">&#128717;</span>%3$s</a>',
		esc_url( $url ),
		esc_attr__( 'سبد خرید', 'rad' ),
		$count > 0 ? '<span class="rad-cart-count">' . esc_html( rad_fa( $count ) ) . '</span>' : ''
	);
}

function rad_tape( $thin = false ) {
	echo '<div class="rad-tape' . ( $thin ? ' thin' : '' ) . '" aria-hidden="true">';
	for ( $i = 1; $i <= 48; $i++ ) {
		echo '<span>' . esc_html( rad_fa( $i * 10 ) ) . '</span>';
	}
	echo '</div>';
}

/** Demo catalogue used by the front page and by the static GitHub Pages preview. */
function rad_demo_catalog() {
	static $catalog = null;
	if ( null !== $catalog ) {
		return $catalog;
	}
	$file = RAD_DIR . '/inc/catalog.json';
	if ( ! is_readable( $file ) ) {
		$catalog = array();
		return $catalog;
	}
	$decoded = json_decode( (string) file_get_contents( $file ), true );
	$catalog = is_array( $decoded ) ? $decoded : array();
	return $catalog;
}

/** Featured products: real WooCommerce products when available, demo otherwise. */
function rad_featured_products( $limit = 8 ) {
	if ( function_exists( 'wc_get_products' ) ) {
		$products = wc_get_products( array(
			'status'   => 'publish',
			'limit'    => $limit,
			'featured' => true,
			'orderby'  => 'popularity',
			'order'    => 'DESC',
		) );
		if ( ! empty( $products ) ) {
			return array_map( function ( $product ) {
				$image = wp_get_attachment_image_url( $product->get_image_id(), 'medium_large' );
				return array(
					'name'     => $product->get_name(),
					'slug'     => $product->get_slug(),
					'url'      => get_permalink( $product->get_id() ),
					'price'    => (float) $product->get_price(),
					'oldPrice' => $product->is_on_sale() ? (float) $product->get_regular_price() : 0,
					'image'    => $image ? $image : RAD_URI . '/screenshot.png',
					'category' => __( 'کت‌وشلوار', 'rad' ),
					'colors'   => array(),
					'sold'     => ! $product->is_in_stock(),
					'badge'    => $product->is_on_sale() ? __( 'حراج', 'rad' ) : '',
				);
			}, $products );
		}
	}
	return array_slice( array_filter( rad_demo_catalog(), function ( $p ) {
		return ! empty( $p['featured'] );
	} ), 0, $limit );
}

/** Category tiles: WooCommerce product categories when available, demo otherwise. */
function rad_category_tiles() {
	if ( function_exists( 'get_terms' ) && taxonomy_exists( 'product_cat' ) ) {
		$terms = get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => true, 'number' => 7 ) );
		if ( ! is_wp_error( $terms ) && count( $terms ) > 1 ) {
			return array_map( function ( $term, $index ) {
				$thumb = get_term_meta( $term->term_id, 'thumbnail_id', true );
				$image = $thumb ? wp_get_attachment_image_url( $thumb, 'medium_large' ) : '';
				return array(
					'name'  => $term->name,
					'url'   => get_term_link( $term ),
					'image' => $image ? $image : RAD_URI . '/screenshot.png',
					'blurb' => $term->description,
					'big'   => 0 === $index,
				);
			}, $terms, array_keys( $terms ) );
		}
	}
	return array(
		array( 'name' => __( 'کت‌وشلوار', 'rad' ), 'url' => rad_shop_url(), 'image' => 'https://images.pexels.com/photos/32478288/pexels-photo-32478288.jpeg?auto=compress&cs=tinysrgb&w=900', 'blurb' => __( 'کت تک و کت‌وشلوار، دوخت نیمه‌کانواس', 'rad' ), 'big' => true ),
		array( 'name' => __( 'پیراهن', 'rad' ), 'url' => rad_shop_url(), 'image' => 'https://images.pexels.com/photos/8468727/pexels-photo-8468727.jpeg?auto=compress&cs=tinysrgb&w=520', 'blurb' => __( 'پنبهٔ خالص', 'rad' ), 'big' => false ),
		array( 'name' => __( 'پالتو', 'rad' ), 'url' => rad_shop_url(), 'image' => 'https://images.pexels.com/photos/1643025/pexels-photo-1643025.jpeg?auto=compress&cs=tinysrgb&w=520', 'blurb' => __( 'پشم و فاستونی', 'rad' ), 'big' => false ),
		array( 'name' => __( 'کفش', 'rad' ), 'url' => rad_shop_url(), 'image' => 'https://images.pexels.com/photos/13456164/pexels-photo-13456164.jpeg?auto=compress&cs=tinysrgb&w=520', 'blurb' => __( 'چرم طبیعی', 'rad' ), 'big' => false ),
	);
}

/** Renders one product card for both real and demo products. */
function rad_product_card( $p ) {
	$off = ( ! empty( $p['oldPrice'] ) && $p['oldPrice'] > $p['price'] )
		? (int) round( ( ( $p['oldPrice'] - $p['price'] ) / $p['oldPrice'] ) * 100 )
		: 0;
	$sold = ! empty( $p['sold'] );
	$url  = ! empty( $p['url'] ) ? $p['url'] : rad_shop_url();
	?>
	<article class="rad-product">
		<a class="rad-product-media" href="<?php echo esc_url( $url ); ?>">
			<img src="<?php echo esc_url( $p['image'] ); ?>" alt="<?php echo esc_attr( $p['name'] ); ?>" loading="lazy" decoding="async" />
			<?php if ( $sold ) : ?>
				<span class="rad-badge sold"><?php esc_html_e( 'ناموجود', 'rad' ); ?></span>
			<?php elseif ( $off > 0 ) : ?>
				<span class="rad-badge"><?php echo esc_html( rad_fa( $off ) . '٪ تخفیف' ); ?></span>
			<?php endif; ?>
		</a>
		<div class="meta">
			<span><?php echo esc_html( $p['category'] ?? '' ); ?></span>
			<?php if ( ! empty( $p['colors'] ) ) : ?>
				<span class="rad-swatches" aria-label="<?php echo esc_attr( rad_fa( count( $p['colors'] ) ) . ' رنگ' ); ?>">
					<?php foreach ( array_slice( $p['colors'], 0, 4 ) as $color ) : ?>
						<i style="background-color:<?php echo esc_attr( $color['hex'] ); ?>" title="<?php echo esc_attr( $color['name'] ); ?>"></i>
					<?php endforeach; ?>
				</span>
			<?php endif; ?>
		</div>
		<h3><a href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( $p['name'] ); ?></a></h3>
		<p class="price <?php echo $off > 0 ? 'sale' : ''; ?>">
			<?php echo esc_html( rad_money( $p['price'] ) ); ?>
			<?php if ( $off > 0 ) : ?><del><?php echo esc_html( rad_money( $p['oldPrice'] ) ); ?></del><?php endif; ?>
		</p>
	</article>
	<?php
}
