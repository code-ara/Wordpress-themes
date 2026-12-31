<?php
/** A couple of editable shop strings. @package Rad */

add_action( 'customize_register', function ( $wp_customize ) {
	$wp_customize->add_section( 'rad_shop', array(
		'title'    => __( 'تنظیمات بوتیک راد', 'rad' ),
		'priority' => 40,
	) );
	$settings = array(
		'rad_announcement' => array( 'label' => __( 'متن نوار بالا', 'rad' ), 'default' => 'ارسال رایگان برای خریدهای بالای ۵ میلیون تومان | ۱۰٪ تخفیف با کد RAD10' ),
		'rad_phone'        => array( 'label' => __( 'شماره تماس', 'rad' ), 'default' => '۰۲۱-۵۵۵۰۰۱۴۲' ),
		'rad_address'      => array( 'label' => __( 'نشانی فروشگاه', 'rad' ), 'default' => 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۲۴۱۸' ),
		'rad_hours'        => array( 'label' => __( 'ساعت کار', 'rad' ), 'default' => 'شنبه تا پنجشنبه، ۱۰ تا ۲۱' ),
	);
	foreach ( $settings as $id => $args ) {
		$wp_customize->add_setting( $id, array(
			'default'           => $args['default'],
			'sanitize_callback' => 'sanitize_text_field',
			'transport'         => 'refresh',
		) );
		$wp_customize->add_control( $id, array(
			'label'   => $args['label'],
			'section' => 'rad_shop',
			'type'    => 'text',
		) );
	}
} );

function rad_option( $key, $default = '' ) {
	$value = get_theme_mod( $key, $default );
	return is_string( $value ) && '' !== $value ? $value : $default;
}
