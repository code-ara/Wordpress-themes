<?php
/**
 * Appearance > Sample products: creates the starter catalogue, one product per request.
 *
 * @package Alo
 */

defined( 'ABSPATH' ) || exit;

function alo_demo_catalog() {
	$items = json_decode( file_get_contents( get_template_directory() . '/inc/catalog.json' ), true );
	return is_array( $items ) ? $items : array();
}

add_action(
	'admin_menu',
	function () {
		add_theme_page( 'کالاهای نمونه', 'کالاهای نمونه', 'manage_options', 'alo-demo', 'alo_demo_page' );
	}
);

function alo_demo_page() {
	echo '<div class="wrap" dir="rtl"><h1>کالاهای نمونه</h1>';
	if ( ! alo_has_shop() ) {
		echo '<p>ابتدا افزونه‌ی ووکامرس را نصب و فعال کنید.</p></div>';
		return;
	}
	$total = count( alo_demo_catalog() );
	?>
	<p style="max-width:40rem">
		<?php echo esc_html( alo_digits( $total ) ); ?> کالا با تصویر، رنگ، حافظه و مشخصات ساخته می‌شود. قیمت‌ها نمونه‌اند؛ پیش از فروش اصلاحشان کنید.
		واحد پول فروشگاه روی تومان بدون اعشار و کشور آن روی ایران قرار می‌گیرد و نام انگلیسی برگه‌های ووکامرس فارسی می‌شود. کالاهایی که قبلاً ساخته شده‌اند دوباره ساخته نمی‌شوند.
	</p>
	<p><button type="button" class="button button-primary button-hero" id="alo-demo">ساخت کالاهای نمونه</button></p>
	<p id="alo-demo-status" role="status"></p>
	<script>
	document.getElementById( 'alo-demo' ).addEventListener( 'click', async function () {
		const status = document.getElementById( 'alo-demo-status' );
		const total = <?php echo (int) $total; ?>;
		this.disabled = true;
		for ( let i = 0; i < total; i++ ) {
			status.textContent = 'کالای ' + ( i + 1 ).toLocaleString( 'fa-IR' ) + ' از ' + total.toLocaleString( 'fa-IR' ) + '…';
			const body = new URLSearchParams( { action: 'alo_demo', index: i, nonce: <?php echo wp_json_encode( wp_create_nonce( 'alo_demo' ) ); ?> } );
			const reply = await fetch( ajaxurl, { method: 'POST', body } ).then( ( r ) => r.json() ).catch( () => null );
			if ( ! reply || ! reply.success ) {
				status.textContent = 'کار نیمه‌تمام ماند: ' + ( reply && reply.data ? reply.data : 'سرور پاسخ نداد' ) + '. دکمه را دوباره بزنید تا ادامه پیدا کند.';
				this.disabled = false;
				return;
			}
		}
		status.textContent = 'همه‌ی کالاها آماده‌اند.';
	} );
	</script>
	</div>
	<?php
}

add_action(
	'wp_ajax_alo_demo',
	function () {
		check_ajax_referer( 'alo_demo', 'nonce' );
		if ( ! current_user_can( 'manage_options' ) || ! alo_has_shop() ) {
			wp_send_json_error( 'دسترسی ندارید', 403 );
		}
		$items = alo_demo_catalog();
		$index = isset( $_POST['index'] ) ? absint( $_POST['index'] ) : 0;
		if ( ! isset( $items[ $index ] ) ) {
			wp_send_json_error( 'کالا پیدا نشد', 404 );
		}
		if ( 0 === $index ) {
			update_option( 'woocommerce_currency', 'IRT' );
			update_option( 'woocommerce_price_num_decimals', '0' );
			update_option( 'woocommerce_price_thousand_sep', '٬' );
			update_option( 'woocommerce_currency_pos', 'right_space' );
			if ( 0 !== strpos( (string) get_option( 'woocommerce_default_country' ), 'IR' ) ) {
				update_option( 'woocommerce_default_country', 'IR:THR' );
			}
			alo_demo_page_titles();
		}
		wc_set_time_limit( 120 );
		try {
			alo_demo_create( $items[ $index ] );
		} catch ( Exception $e ) {
			wp_send_json_error( $e->getMessage() );
		}
		wp_send_json_success();
	}
);

/** WooCommerce names its pages in English when no language pack was ready at install time. */
function alo_demo_page_titles() {
	$titles = array(
		'shop'      => array( 'Shop', 'فروشگاه' ),
		'cart'      => array( 'Cart', 'سبد خرید' ),
		'checkout'  => array( 'Checkout', 'ثبت سفارش' ),
		'myaccount' => array( 'My account', 'حساب من' ),
	);
	foreach ( $titles as $key => list( $english, $persian ) ) {
		$page = get_post( wc_get_page_id( $key ) );
		if ( $page && $english === $page->post_title ) {
			wp_update_post( array( 'ID' => $page->ID, 'post_title' => $persian ) );
		}
	}
}

/** Finds or creates a term and returns its id. */
function alo_demo_term( $name, $taxonomy, $slug = '' ) {
	$found = $slug ? get_term_by( 'slug', $slug, $taxonomy ) : get_term_by( 'name', $name, $taxonomy );
	if ( $found ) {
		return (int) $found->term_id;
	}
	$made = wp_insert_term( $name, $taxonomy, $slug ? array( 'slug' => $slug ) : array() );
	if ( is_wp_error( $made ) ) {
		throw new Exception( $made->get_error_message() );
	}
	return (int) $made['term_id'];
}

/** Makes sure a global attribute such as pa_color exists and is usable in this request. */
function alo_demo_attribute( $label, $slug ) {
	$taxonomy = wc_attribute_taxonomy_name( $slug );
	$id       = wc_attribute_taxonomy_id_by_name( $slug );
	if ( ! $id ) {
		$id = wc_create_attribute( array( 'name' => $label, 'slug' => $slug, 'order_by' => 'menu_order' ) );
		if ( is_wp_error( $id ) ) {
			throw new Exception( $id->get_error_message() );
		}
	}
	if ( ! taxonomy_exists( $taxonomy ) ) {
		register_taxonomy( $taxonomy, array( 'product' ), array( 'hierarchical' => false, 'show_ui' => false ) );
	}
	return $id;
}

/** Copies a bundled image into the media library. */
function alo_demo_image( $file, $title ) {
	$path = get_template_directory() . '/assets/products/' . $file;
	if ( ! is_readable( $path ) ) {
		return 0;
	}
	$upload = wp_upload_bits( $file, null, file_get_contents( $path ) );
	if ( ! empty( $upload['error'] ) ) {
		throw new Exception( $upload['error'] );
	}
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$id = wp_insert_attachment( array( 'post_mime_type' => 'image/webp', 'post_title' => $title, 'post_status' => 'inherit' ), $upload['file'], 0, true );
	if ( is_wp_error( $id ) ) {
		throw new Exception( $id->get_error_message() );
	}
	wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $upload['file'] ) );
	update_post_meta( $id, '_wp_attachment_image_alt', $title );
	return $id;
}

function alo_demo_create( array $item ) {
	$sku      = 'alo-' . $item['slug'];
	$existing = wc_get_product_id_by_sku( $sku );
	if ( $existing ) {
		if ( get_post_meta( $existing, '_alo_ready', true ) ) {
			return;
		}
		// A previous run stopped halfway; start this product again.
		wc_get_product( $existing )->delete( true );
	}

	$options = array( 'color' => array(), 'storage' => array() );
	$images  = array();
	$ids     = array( 'color' => alo_demo_attribute( 'رنگ', 'color' ), 'storage' => alo_demo_attribute( 'حافظه', 'storage' ) );
	foreach ( $item['colors'] as $color ) {
		$hex  = strtolower( ltrim( $color['hex'], '#' ) );
		$slug = 'c-' . $hex . '-' . substr( md5( $color['name'] ), 0, 4 );
		$term = alo_demo_term( $color['name'], 'pa_color', $slug );
		update_term_meta( $term, 'alo_hex', '#' . $hex );
		$options['color'][ $slug ] = $term;
		$images[ $slug ]           = alo_demo_image( $item['slug'] . '-' . $hex . '.webp', $item['name'] . '، ' . $color['name'] );
	}
	$deltas = array();
	foreach ( $item['storages'] as $storage ) {
		$slug = 's-' . (int) strtr( $storage['label'], array( '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4', '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9' ) );
		$options['storage'][ $slug ] = alo_demo_term( $storage['label'], 'pa_storage', $slug );
		$deltas[ $slug ]             = (int) $storage['delta'];
		// Orders the buttons from small to large.
		update_term_meta( $options['storage'][ $slug ], 'order', (int) substr( $slug, 2 ) );
	}

	$attributes = array();
	foreach ( $options as $key => $terms ) {
		if ( ! $terms ) {
			continue;
		}
		$attribute = new WC_Product_Attribute();
		$attribute->set_id( $ids[ $key ] );
		$attribute->set_name( 'pa_' . $key );
		$attribute->set_options( array_values( $terms ) );
		$attribute->set_visible( false );
		$attribute->set_variation( true );
		$attributes[] = $attribute;
	}
	foreach ( $item['specs'] as $spec ) {
		$attribute = new WC_Product_Attribute();
		$attribute->set_name( $spec['label'] );
		$attribute->set_options( array( $spec['value'] ) );
		$attribute->set_visible( true );
		$attributes[] = $attribute;
	}

	$is_phone = 'phone' === $item['category'];
	$product  = new WC_Product_Variable();
	$product->set_name( $item['name'] );
	$product->set_slug( $item['slug'] );
	$product->set_sku( $sku );
	$product->set_status( 'publish' );
	$product->set_short_description( $item['summary'] );
	$product->set_featured( (bool) $item['featured'] );
	$product->set_category_ids( array( alo_demo_term( $is_phone ? 'گوشی' : 'لوازم جانبی', 'product_cat', $item['category'] ) ) );
	$product->set_attributes( $attributes );
	$product->set_image_id( reset( $images ) );
	$product->set_manage_stock( true );
	$product->set_stock_quantity( $item['stock'] );
	$defaults = array( 'pa_color' => array_key_first( $options['color'] ) );
	if ( $deltas ) {
		$defaults['pa_storage'] = array_key_first( $deltas );
	}
	$product->set_default_attributes( $defaults );
	$id = $product->save();

	if ( taxonomy_exists( 'product_brand' ) ) {
		wp_set_object_terms( $id, alo_demo_term( $item['brand'], 'product_brand' ), 'product_brand' );
	}

	foreach ( array_keys( $options['color'] ) as $color ) {
		foreach ( $deltas ? $deltas : array( '' => 0 ) as $storage => $delta ) {
			$variation = new WC_Product_Variation();
			$variation->set_parent_id( $id );
			$variation->set_attributes( array_filter( array( 'pa_color' => $color, 'pa_storage' => $storage ) ) );
			if ( $item['oldPrice'] ) {
				$variation->set_regular_price( (string) ( $item['oldPrice'] + $delta ) );
				$variation->set_sale_price( (string) ( $item['price'] + $delta ) );
			} else {
				$variation->set_regular_price( (string) ( $item['price'] + $delta ) );
			}
			$variation->set_image_id( $images[ $color ] );
			$variation->save();
		}
	}
	WC_Product_Variable::sync( $id );
	update_post_meta( $id, '_alo_ready', 1 );
}
