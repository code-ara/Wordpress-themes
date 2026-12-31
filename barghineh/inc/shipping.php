<?php
/**
 * Delivery method matching the storefront: heavy orders travel by freight with free
 * installation, light orders go by post and become free above a threshold.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'woocommerce_shipping_init', function () {
	class BQ_Shipping extends WC_Shipping_Method {
		public function __construct( $instance_id = 0 ) {
			$this->id                 = 'bq_smart';
			$this->instance_id        = absint( $instance_id );
			$this->method_title       = 'ارسال هوشمند برقینه';
			$this->method_description = 'سنگین: باربری و نصب رایگان. سبک: پست.';
			$this->supports           = array( 'shipping-zones', 'instance-settings', 'instance-settings-modal' );
			$this->instance_form_fields = array(
				'light_fee' => array( 'title' => 'هزینه پست کالای سبک', 'type' => 'price', 'default' => '90000' ),
				'free_from' => array( 'title' => 'پست رایگان از مبلغ', 'type' => 'price', 'default' => '5000000' ),
			);
			$this->title = 'ارسال';
		}

		public function calculate_shipping( $package = array() ) {
			$heavy = false;
			foreach ( $package['contents'] as $item ) {
				if ( bq_is_heavy( $item['data'] ) ) {
					$heavy = true;
					break;
				}
			}
			$free  = (float) $package['contents_cost'] >= (float) $this->get_instance_option( 'free_from', 5000000 );
			$cost  = ( $heavy || $free ) ? 0 : (float) $this->get_instance_option( 'light_fee', 90000 );
			$label = $heavy ? 'حمل باربری و نصب رایگان' : ( $free ? 'ارسال پستی رایگان' : 'ارسال پستی' );
			$this->add_rate( array( 'id' => $this->get_rate_id(), 'label' => $label, 'cost' => $cost ) );
		}
	}
} );

add_filter( 'woocommerce_shipping_methods', function ( $methods ) {
	$methods['bq_smart'] = 'BQ_Shipping';
	return $methods;
} );
