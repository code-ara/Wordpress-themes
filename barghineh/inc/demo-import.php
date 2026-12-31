<?php
/**
 * One-click store setup: Appearance > راه‌اندازی برقینه.
 * Safe to run more than once; existing products are skipped.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'admin_menu', function () {
	add_theme_page( 'راه‌اندازی برقینه', 'راه‌اندازی برقینه', 'manage_options', 'barghineh-setup', 'bq_setup_page' );
} );

add_action( 'admin_notices', function () {
	if ( current_user_can( 'manage_options' ) && ! get_option( 'bq_setup_done' ) && 'appearance_page_barghineh-setup' !== get_current_screen()->id ) {
		echo '<div class="notice notice-info"><p>قالب برقینه فعال شد. <a href="' . esc_url( admin_url( 'themes.php?page=barghineh-setup' ) ) . '">محصولات نمونه و تنظیمات فروشگاه را بسازید</a>.</p></div>';
	}
} );

function bq_setup_page() {
	echo '<div class="wrap" dir="rtl"><h1>راه‌اندازی برقینه</h1>';
	if ( ! class_exists( 'WooCommerce' ) ) {
		echo '<div class="notice notice-error"><p>ابتدا افزونه ووکامرس را نصب و فعال کنید.</p></div></div>';
		return;
	}
	if ( isset( $_POST['bq_run'] ) && check_admin_referer( 'bq_setup' ) && current_user_can( 'manage_options' ) ) {
		$created = bq_run_setup();
		echo '<div class="notice notice-success"><p>انجام شد. تعداد محصول ساخته‌شده: ' . esc_html( bq_fa( $created ) ) . ' — <a href="' . esc_url( home_url( '/' ) ) . '">مشاهده فروشگاه</a></p></div>';
	}
	echo '<p>این کار دسته‌ها و ۱۲ محصول نمونه را می‌سازد، واحد پول را تومان می‌کند، پرداخت در محل و روش ارسال را فعال می‌کند و صفحه پیگیری سفارش را می‌سازد.</p>';
	echo '<p><strong>قیمت‌ها و برندها نمونه‌اند؛ پیش از فروش واقعی آن‌ها را عوض کنید.</strong></p><form method="post">';
	wp_nonce_field( 'bq_setup' );
	submit_button( 'ساخت فروشگاه نمونه', 'primary', 'bq_run' );
	echo '</form></div>';
}

function bq_attachment( $name, $title ) {
	$found = get_posts( array( 'post_type' => 'attachment', 'post_status' => 'inherit', 'meta_key' => '_bq_image', 'meta_value' => $name, 'fields' => 'ids', 'posts_per_page' => 1 ) );
	if ( $found ) {
		return $found[0];
	}
	$source = get_theme_file_path( 'assets/images/' . $name . '.jpg' );
	$upload = wp_upload_bits( 'barghineh-' . $name . '.jpg', null, file_get_contents( $source ) );
	if ( ! empty( $upload['error'] ) ) {
		return 0;
	}
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$id = wp_insert_attachment( array( 'post_mime_type' => 'image/jpeg', 'post_title' => $title, 'post_status' => 'inherit' ), $upload['file'] );
	wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $upload['file'] ) );
	update_post_meta( $id, '_bq_image', $name );
	update_post_meta( $id, '_wp_attachment_image_alt', $title );
	return $id;
}

function bq_run_setup() {
	$catalog = json_decode( file_get_contents( get_theme_file_path( 'demo/catalog.json' ) ), true );
	$terms   = array();

	foreach ( $catalog['categories'] as $category ) {
		$term = get_term_by( 'slug', $category['slug'], 'product_cat' );
		if ( $term ) {
			$terms[ $category['slug'] ] = $term->term_id;
			continue;
		}
		$new = wp_insert_term( $category['name'], 'product_cat', array( 'slug' => $category['slug'] ) );
		if ( ! is_wp_error( $new ) ) {
			$terms[ $category['slug'] ] = $new['term_id'];
		}
	}

	$created = 0;
	foreach ( $catalog['products'] as $index => $data ) {
		$sku = 'BQ-' . $data['slug'];
		if ( wc_get_product_id_by_sku( $sku ) ) {
			continue;
		}
		$product = new WC_Product_Simple();
		$product->set_name( $data['name'] );
		$product->set_slug( $data['slug'] );
		$product->set_sku( $sku );
		$product->set_regular_price( (string) $data['price'] );
		if ( $data['salePrice'] ) {
			$product->set_sale_price( (string) $data['salePrice'] );
		}
		$product->set_short_description( $data['summary'] );
		if ( isset( $terms[ $data['category'] ] ) ) {
			$product->set_category_ids( array( $terms[ $data['category'] ] ) );
		}
		$product->set_manage_stock( true );
		$product->set_stock_quantity( $data['stock'] );
		$product->set_menu_order( $index );

		$attributes = array();
		foreach ( array_merge( array( array( 'برند', $data['brand'] ) ), $data['specs'] ) as $position => $spec ) {
			$attribute = new WC_Product_Attribute();
			$attribute->set_name( $spec[0] );
			$attribute->set_options( array( $spec[1] ) );
			$attribute->set_position( $position );
			$attribute->set_visible( true );
			$attributes[] = $attribute;
		}
		$product->set_attributes( $attributes );
		$product->update_meta_data( '_bq_weight_class', $data['weight'] );
		$product->update_meta_data( '_bq_energy', (string) $data['energy'] );
		$product->set_image_id( bq_attachment( $data['image'], $data['name'] ) );
		$product->save();
		++$created;
	}

	update_option( 'woocommerce_currency', 'IRT' );
	// WooCommerce isolates the amount left-to-right, so "left" reads correctly in Persian.
	update_option( 'woocommerce_currency_pos', 'left_space' );
	update_option( 'woocommerce_price_num_decimals', '0' );
	update_option( 'woocommerce_price_thousand_sep', '٬' );
	update_option( 'woocommerce_default_country', 'IR:THR' );

	$cod = (array) get_option( 'woocommerce_cod_settings', array() );
	update_option( 'woocommerce_cod_settings', array_merge( $cod, array( 'enabled' => 'yes', 'title' => 'پرداخت در محل', 'description' => 'هنگام تحویل کالا پرداخت کنید.' ) ) );

	bq_setup_shipping();

	if ( ! get_page_by_path( 'order-tracking' ) ) {
		wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'پیگیری سفارش', 'post_name' => 'order-tracking', 'post_content' => '<!-- wp:shortcode -->[woocommerce_order_tracking]<!-- /wp:shortcode -->' ) );
	}

	// Translate WooCommerce's default page titles if they were created in English.
	$titles = array( 'shop' => array( 'Shop', 'فروشگاه' ), 'cart' => array( 'Cart', 'سبد خرید' ), 'checkout' => array( 'Checkout', 'تسویه حساب' ), 'myaccount' => array( 'My account', 'حساب کاربری' ) );
	foreach ( $titles as $key => $pair ) {
		$page_id = wc_get_page_id( $key );
		if ( $page_id > 0 && get_the_title( $page_id ) === $pair[0] ) {
			wp_update_post( array( 'ID' => $page_id, 'post_title' => $pair[1] ) );
		}
	}

	if ( ! get_option( 'permalink_structure' ) ) {
		global $wp_rewrite;
		$wp_rewrite->set_permalink_structure( '/%postname%/' );
	}
	flush_rewrite_rules();
	update_option( 'bq_setup_done', 1 );
	return $created;
}

function bq_setup_shipping() {
	foreach ( WC_Shipping_Zones::get_zones() as $zone ) {
		foreach ( $zone['shipping_methods'] as $method ) {
			if ( 'bq_smart' === $method->id ) {
				return;
			}
		}
	}
	$zone = new WC_Shipping_Zone();
	$zone->set_zone_name( 'ایران' );
	$zone->add_location( 'IR', 'country' );
	$zone->save();
	$zone->add_shipping_method( 'bq_smart' );
}
