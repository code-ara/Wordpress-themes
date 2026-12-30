<?php
/**
 * Shop details editable from Appearance > Customize.
 *
 * @package Alo
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'customize_register',
	function ( WP_Customize_Manager $customizer ) {
		$customizer->add_section( 'alo_shop', array( 'title' => 'اطلاعات فروشگاه', 'priority' => 25 ) );
		$fields = array(
			'alo_name'      => array( 'نام کوتاه (جای لوگو)', 'الو', 'text' ),
			'alo_hero'      => array( 'تیتر صفحه‌ی اصلی', "الو؟\nگوشی نو می‌خوای؟", 'textarea' ),
			'alo_hero_text' => array( 'متن زیر تیتر', 'از ویترین انتخاب کن، قیمتش زیر همان گوشی نوشته.', 'textarea' ),
			'alo_phone'     => array( 'تلفن', '', 'text' ),
			'alo_address'   => array( 'نشانی', '', 'textarea' ),
			'alo_hours'     => array( 'ساعت کار', '', 'text' ),
			'alo_terms'     => array( 'شرایط زیر دکمه‌ی خرید (هر خط یکی)', '', 'textarea' ),
		);
		foreach ( $fields as $id => list( $label, $default, $type ) ) {
			$customizer->add_setting(
				$id,
				array(
					'default'           => $default,
					'sanitize_callback' => 'textarea' === $type ? 'sanitize_textarea_field' : 'sanitize_text_field',
				)
			);
			$customizer->add_control( $id, array( 'label' => $label, 'section' => 'alo_shop', 'type' => $type ) );
		}
	}
);
