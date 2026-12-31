<?php
/**
 * Catalog post type and one-click WordPress/WooCommerce demo importer.
 *
 * @package Negineh_Gold_Atelier
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'init', function () {
	register_post_type( 'ng_jewelry', array(
		'labels'       => array( 'name' => 'جواهرات نگین', 'singular_name' => 'محصول طلا' ),
		'public'       => true,
		'has_archive'  => true,
		'rewrite'      => array( 'slug' => 'jewelry' ),
		'show_in_rest' => true,
		'menu_icon'    => 'dashicons-star-filled',
		'supports'     => array( 'title', 'editor', 'thumbnail', 'excerpt' ),
	) );
	register_taxonomy( 'ng_category', 'ng_jewelry', array(
		'labels'            => array( 'name' => 'دسته‌های زیورآلات' ),
		'hierarchical'      => true,
		'show_in_rest'      => true,
		'rewrite'           => array( 'slug' => 'jewelry-category' ),
		'show_admin_columns'=> true,
	) );
} );

add_action( 'admin_menu', function () {
	add_submenu_page( 'themes.php', 'راه‌اندازی فروشگاه نگین', 'راه‌اندازی نگین', 'manage_options', 'ng-demo-import', 'ng_render_demo_import_page' );
} );

add_action( 'admin_post_ng_import_demo', function () {
	if ( ! current_user_can( 'manage_options' ) ) { wp_die( 'دسترسی مجاز نیست.' ); }
	check_admin_referer( 'ng_import_demo_action' );
	$result = ng_import_catalog();
	wp_safe_redirect( add_query_arg( array( 'page' => 'ng-demo-import', 'imported' => $result['products'] ), admin_url( 'themes.php' ) ) );
	exit;
} );

function ng_import_catalog() {
	$catalog = ng_get_catalog();
	$created = 0;
	$term_map = array();

	foreach ( $catalog['categories'] as $cat ) {
		if ( taxonomy_exists( 'ng_category' ) ) {
			$term = term_exists( $cat['slug'], 'ng_category' );
			if ( ! $term ) {
				$term = wp_insert_term( $cat['name'], 'ng_category', array( 'slug' => $cat['slug'], 'description' => $cat['description'] ) );
			}
			if ( is_array( $term ) ) { $term_map[ $cat['slug'] ] = (int) $term['term_id']; }
		}
		if ( class_exists( 'WooCommerce' ) && taxonomy_exists( 'product_cat' ) ) {
			if ( ! term_exists( $cat['slug'], 'product_cat' ) ) {
				wp_insert_term( $cat['name'], 'product_cat', array( 'slug' => $cat['slug'], 'description' => $cat['description'] ) );
			}
		}
	}

	foreach ( $catalog['products'] as $item ) {
		$existing = get_page_by_path( $item['slug'], OBJECT, 'ng_jewelry' );
		if ( ! $existing ) {
			$id = wp_insert_post( array(
				'post_type'    => 'ng_jewelry',
				'post_status'  => 'publish',
				'post_title'   => sanitize_text_field( $item['title'] ),
				'post_name'    => sanitize_title( $item['slug'] ),
				'post_excerpt' => sanitize_textarea_field( $item['shortDesc'] ),
				'post_content' => '<p>' . esc_html( $item['shortDesc'] ) . '</p><p>عیار: ' . esc_html( $item['karat'] ) . ' عیار · وزن تقریبی: ' . esc_html( $item['weight'] ) . ' گرم · اجرت ساخت: ' . esc_html( $item['wagePercent'] ) . '٪.</p>',
			) );
			if ( ! is_wp_error( $id ) ) {
				$created++;
				if ( isset( $term_map[ $item['category'] ] ) ) {
					wp_set_object_terms( $id, array( $term_map[ $item['category'] ] ), 'ng_category' );
				}
				update_post_meta( $id, '_ng_karat', $item['karat'] );
				update_post_meta( $id, '_ng_weight', $item['weight'] );
				update_post_meta( $id, '_ng_wage_percent', $item['wagePercent'] );
				update_post_meta( $id, '_ng_stone_price', $item['stonePrice'] );
				update_post_meta( $id, '_ng_making_fee', $item['makingFee'] );
				update_post_meta( $id, '_ng_image_url', $item['images'][0] );
			}
		}

		if ( class_exists( 'WooCommerce' ) && function_exists( 'wc_get_product_id_by_sku' ) ) {
			$sku = 'NG-' . strtoupper( str_replace( '-', '', $item['slug'] ) );
			if ( ! wc_get_product_id_by_sku( $sku ) ) {
				$pricing = ng_catalog_product_price( $item );
				$product = new WC_Product_Simple();
				$product->set_name( $item['title'] );
				if ( method_exists( $product, 'set_slug' ) ) {
					$product->set_slug( $item['slug'] );
				}
				$product->set_sku( $sku );
				$product->set_short_description( $item['shortDesc'] );
				$product->set_description( $item['shortDesc'] . "\n\nعیار طلا: " . $item['karat'] . " عیار\nوزن تقریبی: " . $item['weight'] . " گرم\nاجرت ساخت: " . $item['wagePercent'] . " درصد" );
				$product->set_regular_price( (string) $pricing['total'] );
				$product->set_price( (string) $pricing['total'] );
				$product->set_stock_status( 'instock' );
				$product->set_status( 'publish' );
				$product_id = $product->save();
				if ( $product_id ) {
					wp_update_post( array( 'ID' => $product_id, 'post_name' => $item['slug'] ) );
					update_post_meta( $product_id, '_ng_karat', $item['karat'] );
					update_post_meta( $product_id, '_ng_weight', $item['weight'] );
					update_post_meta( $product_id, '_ng_wage_percent', $item['wagePercent'] );
					update_post_meta( $product_id, '_ng_stone_price', $item['stonePrice'] );
					update_post_meta( $product_id, '_ng_making_fee', $item['makingFee'] );
					update_post_meta( $product_id, '_ng_image_url', $item['images'][0] );
					update_post_meta( $product_id, '_ng_live_price', 'yes' );
					wp_set_object_terms( $product_id, array( $item['category'] ), 'product_cat' );
				}
			}
		}
	}

	foreach ( $catalog['posts'] as $post_data ) {
		$slug = sanitize_title( $post_data['title'] );
		if ( ! get_page_by_path( $slug, OBJECT, 'post' ) ) {
			wp_insert_post( array(
				'post_type'    => 'post',
				'post_status'  => 'publish',
				'post_title'   => sanitize_text_field( $post_data['title'] ),
				'post_name'    => $slug,
				'post_content' => wp_kses_post( $post_data['content'] ),
				'post_category'=> array( 1 ),
			) );
		}
	}

	$pages = array(
		'jangali-tala' => array( 'فروشگاه طلا', '[negineh_catalog limit="20"]' ),
		'sabad-kharid' => array( 'سبد خرید', '<p>برای مشاهده سبد خرید از دکمه سبد خرید در بالای سایت استفاده کنید. در صورت فعال‌بودن ووکامرس از صفحه سبد خرید ووکامرس استفاده می‌شود.</p>' ),
		'darbare-negineh' => array( 'درباره گالری نگین', '<p>گالری طلا نگین با بیش از ۲۵ سال سابقه در بازار طلای عباس‌آباد، محصولات ۱۸ و ۲۴ عیار را با فاکتور رسمی و ارسال بیمه‌شده عرضه می‌کند.</p>' ),
		'tamas-ba-ma' => array( 'تماس با ما', '<p>تهران، بازار طلای عباس‌آباد، پلاک ۱۱۲<br>تلفن: ۰۲۱-۵۵۶۶۷۷۸۸</p>' ),
	);
	foreach ( $pages as $slug => $info ) {
		if ( ! get_page_by_path( $slug, OBJECT, 'page' ) ) {
			wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => $info[0], 'post_name' => $slug, 'post_content' => $info[1] ) );
		}
	}

	if ( class_exists( 'WooCommerce' ) ) {
		update_option( 'woocommerce_currency', 'IRT' );
		update_option( 'woocommerce_default_country', 'IR' );
	}

	return array( 'products' => $created );
}

add_filter( 'woocommerce_product_get_image', function ( $image, $product ) {
	$url = $product ? $product->get_meta( '_ng_image_url' ) : '';
	if ( $url && strpos( $image, '<img' ) === false ) {
		return '<img src="' . esc_url( $url ) . '" alt="' . esc_attr( $product->get_name() ) . '" loading="lazy">';
	}
	return $image;
}, 20, 2 );

function ng_render_demo_import_page() {
	if ( ! current_user_can( 'manage_options' ) ) { return; }
	$catalog = ng_get_catalog();
	$imported = isset( $_GET['imported'] ) ? (int) $_GET['imported'] : 0;
	?>
	<div class="wrap" style="max-width:760px">
		<h1>راه‌اندازی فروشگاه طلا نگین</h1>
		<?php if ( $imported ) : ?>
			<div class="notice notice-success"><p><?php echo esc_html( $imported ); ?> محصول جدید به کاتالوگ وردپرس اضافه شد.</p></div>
		<?php endif; ?>
		<p>این ابزار <?php echo esc_html( count( $catalog['products'] ) ); ?> محصول طلا، <?php echo esc_html( count( $catalog['categories'] ) ); ?> دسته‌بندی، <?php echo esc_html( count( $catalog['posts'] ) ); ?> مقاله و صفحات فروشگاه را بدون حذف داده‌های موجود ایجاد می‌کند.</p>
		<?php if ( class_exists( 'WooCommerce' ) ) : ?>
			<p><strong>ووکامرس فعال است:</strong> محصولات به‌صورت هم‌زمان در ووکامرس هم ساخته می‌شوند.</p>
		<?php else : ?>
			<p><strong>ووکامرس فعال نیست:</strong> کاتالوگ اختصاصی «جواهرات نگین» و شورت‌کدها فعال هستند. برای پرداخت و سبد خرید پیشرفته، ووکامرس را نصب و فعال کنید.</p>
		<?php endif; ?>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="ng_import_demo">
			<?php wp_nonce_field( 'ng_import_demo_action' ); ?>
			<?php submit_button( 'ساخت فروشگاه نمونه نگین' ); ?>
		</form>
	</div>
	<?php
}
