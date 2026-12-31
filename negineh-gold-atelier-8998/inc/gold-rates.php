<?php
/**
 * Gold prices, theme options page, shortcodes and REST endpoint.
 *
 * @package Negineh_Gold_Atelier
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function ng_default_gold_rates() {
	return array(
		'gram18'       => 4950000,
		'gram21'       => 5775000,
		'gram24'       => 6600000,
		'mesghal'      => 31680000,
		'coin'         => 78500000,
		'changePercent'=> 0.85,
		'updatedAt'    => current_time( 'timestamp' ),
		'source'       => 'بازار داخلی تهران',
	);
}

function ng_get_gold_rates() {
	$stored = get_option( 'ng_gold_rates', array() );
	$rates  = wp_parse_args( is_array( $stored ) ? $stored : array(), ng_default_gold_rates() );
	// Derive consistent rates if admin only modified gram18 and coin manually.
	$rates['gram18'] = max( 1000, (int) $rates['gram18'] );
	$rates['gram21'] = (int) round( $rates['gram18'] * 21 / 18 );
	$rates['gram24'] = (int) round( $rates['gram18'] * 24 / 18 );
	$rates['mesghal'] = (int) round( $rates['gram24'] * 4.6083 );
	$rates['coin'] = max( 0, (int) $rates['coin'] );
	return $rates;
}

function ng_render_gold_rates_card() {
	$rates = ng_get_gold_rates();
	$rows = array(
		'طلای ۱۸ عیار (هر گرم)' => ng_toman( $rates['gram18'] ) . ' تومان',
		'طلای ۲۱ عیار (هر گرم)' => ng_toman( $rates['gram21'] ) . ' تومان',
		'طلای ۲۴ عیار (هر گرم)' => ng_toman( $rates['gram24'] ) . ' تومان',
		'مثقال طلا'             => ng_toman( $rates['mesghal'] ) . ' تومان',
		'سکه تمام بهار آزادی'   => ng_toman( $rates['coin'] ) . ' تومان',
	);
	ob_start();
	?>
	<div class="ng-rate-card" data-ng-rate-card>
		<h2>نرخ لحظه‌ای طلا</h2>
		<ul>
			<?php foreach ( $rows as $label => $value ) : ?>
				<li><span><?php echo esc_html( $label ); ?></span><strong class="ng-price"><?php echo esc_html( $value ); ?></strong></li>
			<?php endforeach; ?>
		</ul>
		<p class="ng-rate-note">آخرین به‌روزرسانی: <?php echo esc_html( ng_fa( date_i18n( 'Y/m/d H:i', $rates['updatedAt'] ) ) ); ?> — <?php echo esc_html( $rates['source'] ); ?></p>
	</div>
	<?php
	return ob_get_clean();
}

add_action( 'admin_menu', function () {
	add_submenu_page( 'themes.php', 'تنظیم نرخ طلا', 'نرخ طلا نگین', 'manage_options', 'ng-gold-rates', 'ng_render_rates_admin_page' );
} );

add_action( 'admin_init', function () {
	register_setting( 'ng_rates_group', 'ng_gold_rates', array( 'sanitize_callback' => 'ng_sanitize_rates' ) );
} );

function ng_sanitize_rates( $input ) {
	$old = ng_get_gold_rates();
	$gram18 = isset( $input['gram18'] ) ? max( 1000, (int) $input['gram18'] ) : $old['gram18'];
	return array(
		'gram18'       => $gram18,
		'gram21'       => (int) round( $gram18 * 21 / 18 ),
		'gram24'       => (int) round( $gram18 * 24 / 18 ),
		'mesghal'      => (int) round( ( $gram18 * 24 / 18 ) * 4.6083 ),
		'coin'         => isset( $input['coin'] ) ? max( 0, (int) $input['coin'] ) : $old['coin'],
		'changePercent'=> isset( $input['changePercent'] ) ? (float) $input['changePercent'] : 0,
		'source'       => isset( $input['source'] ) ? sanitize_text_field( $input['source'] ) : 'بازار داخلی تهران',
		'updatedAt'    => current_time( 'timestamp' ),
	);
}

function ng_render_rates_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) { return; }
	$rates = ng_get_gold_rates();
	?>
	<div class="wrap" style="max-width:780px">
		<h1>نرخ لحظه‌ای طلا — گالری نگین</h1>
		<p>با به‌روزرسانی نرخ گرم طلای ۱۸ عیار، تمام محصولاتی که قیمت زنده فعال دارند در وردپرس و ووکامرس بازمحاسبه می‌شوند.</p>
		<?php settings_errors(); ?>
		<form method="post" action="options.php" style="background:#fff;padding:20px;border:1px solid #dcdcde;border-radius:12px">
			<?php settings_fields( 'ng_rates_group' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="ng-gram18">قیمت گرم طلای ۱۸ عیار (تومان)</label></th>
					<td><input name="ng_gold_rates[gram18]" id="ng-gram18" type="number" min="1000" step="1000" value="<?php echo esc_attr( $rates['gram18'] ); ?>" class="regular-text"></td>
				</tr>
				<tr>
					<th scope="row"><label for="ng-coin">قیمت سکه تمام (تومان)</label></th>
					<td><input name="ng_gold_rates[coin]" id="ng-coin" type="number" min="0" step="100000" value="<?php echo esc_attr( $rates['coin'] ); ?>" class="regular-text"></td>
				</tr>
				<tr>
					<th scope="row"><label for="ng-change">تغییر درصد روزانه</label></th>
					<td><input name="ng_gold_rates[changePercent]" id="ng-change" type="number" step="0.01" value="<?php echo esc_attr( $rates['changePercent'] ); ?>" class="small-text"></td>
				</tr>
				<tr>
					<th scope="row"><label for="ng-source">منبع نرخ</label></th>
					<td><input name="ng_gold_rates[source]" id="ng-source" type="text" value="<?php echo esc_attr( $rates['source'] ); ?>" class="regular-text"></td>
				</tr>
			</table>
			<?php submit_button( 'ذخیره نرخ جدید' ); ?>
		</form>
		<h2>کد کوتاه برای نمایش جدول نرخ</h2>
		<code>[negineh_gold_rates]</code>
		<p>برای نمایش کاتالوگ: <code>[negineh_catalog category="angoshtar" limit="8"]</code></p>
	</div>
	<?php
}

add_action( 'wp_ajax_ng_refresh_rates', function () {
	check_ajax_referer( 'ng_shop_nonce', 'nonce' );
	wp_send_json_success( array( 'html' => ng_render_gold_rates_card(), 'rates' => ng_get_gold_rates() ) );
} );
add_action( 'wp_ajax_nopriv_ng_refresh_rates', function () {
	check_ajax_referer( 'ng_shop_nonce', 'nonce' );
	wp_send_json_success( array( 'html' => ng_render_gold_rates_card(), 'rates' => ng_get_gold_rates() ) );
} );

add_action( 'rest_api_init', function () {
	register_rest_route( 'negineh/v1', '/rates', array(
		array(
			'methods'             => 'GET',
			'permission_callback' => '__return_true',
			'callback'            => function () {
				return rest_ensure_response( ng_get_gold_rates() );
			},
		),
		array(
			'methods'             => 'POST',
			'permission_callback' => function () { return current_user_can( 'manage_options' ); },
			'callback'            => function ( $request ) {
				$params = $request->get_json_params();
				if ( ! is_array( $params ) ) { return new WP_Error( 'invalid', 'Invalid data', array( 'status' => 400 ) ); }
				update_option( 'ng_gold_rates', ng_sanitize_rates( $params ) );
				return rest_ensure_response( ng_get_gold_rates() );
			},
		),
	) );
} );
