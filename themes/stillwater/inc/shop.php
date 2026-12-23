<?php
/**
 * Keeps WooCommerce's extras on the shop's own pages.
 *
 * WooCommerce adds an account icon and a cart to every header, and can show a
 * store notice on every page. Neither belongs on a portfolio page.
 *
 * @package Stillwater
 */

defined( 'ABSPATH' ) || exit;

/**
 * Says whether this page is part of the shop.
 */
function stillwater_is_shop(): bool {
	return function_exists( 'is_woocommerce' ) && ( is_woocommerce() || is_cart() || is_checkout() || is_account_page() );
}

add_filter(
	'hooked_block_types',
	static fn( $blocks ) => is_array( $blocks ) && ! stillwater_is_shop() ? array_values( array_diff( $blocks, array( 'woocommerce/customer-account', 'woocommerce/mini-cart' ) ) ) : $blocks,
	20
);

add_filter( 'woocommerce_demo_store', static fn( $notice ) => stillwater_is_shop() ? $notice : '' );
