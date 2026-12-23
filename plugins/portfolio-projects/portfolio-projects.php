<?php
/**
 * Plugin Name:       Portfolio Projects
 * Description:       Adds a Projects content type with tags. Kept apart from the theme so projects survive a redesign.
 * Version:           0.1.0
 * Requires at least: 7.0
 * Requires PHP:      8.1
 * Author:            Gustavo Hilario
 * License:           GPL-2.0-or-later
 * Text Domain:       portfolio-projects
 *
 * @package PortfolioProjects
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the project post type and its tags.
 */
function portfolio_projects_register(): void {
	register_post_type(
		'project',
		array(
			'labels'       => array(
				'name'          => __( 'Projects', 'portfolio-projects' ),
				'singular_name' => __( 'Project', 'portfolio-projects' ),
				'add_new_item'  => __( 'Add project', 'portfolio-projects' ),
				'edit_item'     => __( 'Edit project', 'portfolio-projects' ),
				'view_item'     => __( 'View project', 'portfolio-projects' ),
				'all_items'     => __( 'All projects', 'portfolio-projects' ),
			),
			'public'       => true,
			'show_in_rest' => true,
			'menu_icon'    => 'dashicons-art',
			'has_archive'  => 'work',
			'rewrite'      => array(
				'slug'       => 'work',
				'with_front' => false,
			),
			'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail', 'page-attributes', 'revisions' ),
		)
	);

	register_taxonomy(
		'project_tag',
		'project',
		array(
			'labels'       => array(
				'name'          => __( 'Project tags', 'portfolio-projects' ),
				'singular_name' => __( 'Project tag', 'portfolio-projects' ),
			),
			'public'       => false,
			'show_ui'      => true,
			'show_in_rest' => true,
		)
	);
}
add_action( 'init', 'portfolio_projects_register' );

register_activation_hook(
	__FILE__,
	static function (): void {
		portfolio_projects_register();
		flush_rewrite_rules();
	}
);
register_deactivation_hook( __FILE__, 'flush_rewrite_rules' );
