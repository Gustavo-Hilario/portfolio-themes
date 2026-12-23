<?php
/**
 * Blocks the templates use. They are PHP-only, so there is no build step.
 *
 * @package Chicha
 */

defined( 'ABSPATH' ) || exit;

/**
 * Returns published projects in menu order.
 *
 * @return WP_Post[]
 */
function chicha_projects(): array {
	if ( ! post_type_exists( 'project' ) ) {
		return array();
	}
	return get_posts(
		array(
			'post_type'   => 'project',
			'numberposts' => 20,
			'orderby'     => 'menu_order',
			'order'       => 'ASC',
		)
	);
}

/**
 * Says whether a project has a write-up to link to.
 *
 * @param WP_Post $project Project.
 */
function chicha_has_case_study( WP_Post $project ): bool {
	return '' !== trim( $project->post_content );
}

/**
 * Returns a project's tag names.
 *
 * @param WP_Post $project Project.
 * @return string[]
 */
function chicha_project_tags( WP_Post $project ): array {
	$tags = get_the_terms( $project, 'project_tag' );
	return is_array( $tags ) ? wp_list_pluck( $tags, 'name' ) : array();
}

/**
 * Returns poster lettering, or the plain name when none has been drawn.
 *
 * @param string $slug      Lettering file name without extension.
 * @param string $name      Text the lettering stands for.
 * @param bool   $with_tall Whether phones get the tall drawing.
 */
function chicha_lettering( string $slug, string $name, bool $with_tall = false ): string {
	$read = static function ( string $file ): string {
		$path = get_theme_file_path( 'assets/lettering/' . sanitize_file_name( $file ) . '.svg' );
		return is_readable( $path ) ? (string) file_get_contents( $path ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme file.
	};
	$wide = $read( $slug );
	$tall = $with_tall ? $read( $slug . '-tall' ) : '';

	if ( ! $wide ) {
		$art = '<span class="lettering-text" aria-hidden="true">' . esc_html( $name ) . '</span>';
	} elseif ( $tall ) {
		$art = '<span class="art art--wide">' . $wide . '</span><span class="art art--tall">' . $tall . '</span>';
	} else {
		$art = $wide;
	}

	return '<span class="screen-reader-text">' . esc_html( $name ) . '</span>' . $art;
}

/**
 * Renders the opening poster.
 *
 * @param array<string, string> $attributes Block attributes.
 */
function chicha_render_hero( array $attributes ): string {
	ob_start();
	?>
	<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hero', 'aria-label' => __( 'Introduction', 'chicha' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
		<h1 class="hero__name" data-ocr="GUSTAVO HILARIO"><?php echo chicha_lettering( 'gustavo-hilario', 'Gustavo Hilario', true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in chicha_lettering(). ?></h1>
		<div class="hero__copy">
			<div>
				<p class="hero__line" data-robot="<?php echo esc_attr( $attributes['robotLine'] ); ?>"><?php echo esc_html( $attributes['line'] ); ?></p>
				<p class="hero__range" data-robot="<?php echo esc_attr( $attributes['robotRange'] ); ?>"><?php echo esc_html( $attributes['range'] ); ?></p>
			</div>
			<div class="hero__facts">
				<p><?php echo esc_html( $attributes['role'] ); ?></p>
				<p class="hero__links">
					<a href="#work"><?php esc_html_e( 'See the work', 'chicha' ); ?></a>
					<a href="<?php echo esc_url( $attributes['cvUrl'] ); ?>"><?php esc_html_e( 'Read my CV', 'chicha' ); ?></a>
				</p>
				<button type="button" class="hero__prompt" data-tool="emoji" data-tool-value=":llama"><?php esc_html_e( 'Type', 'chicha' ); ?> <kbd>:llama</kbd></button>
			</div>
		</div>
	</section>
	<?php
	return (string) ob_get_clean();
}

/**
 * Renders one poster per project, each covering a working demo.
 */
function chicha_render_wall(): string {
	$projects = chicha_projects();
	if ( ! $projects ) {
		return '';
	}

	ob_start();
	?>
	<div <?php echo get_block_wrapper_attributes( array( 'class' => 'wall', 'id' => 'work' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
		<p class="wall__note"><?php esc_html_e( 'Peel each poster to use the tool behind it.', 'chicha' ); ?></p>
		<?php
		foreach ( $projects as $project ) :
			$slug = $project->post_name;
			$name = chicha_plain( get_the_title( $project ) );
			$demo = chicha_demo( $slug );
			$case = chicha_has_case_study( $project );
			$has_reveal = $demo || $case;
			?>
			<section class="bill bill--<?php echo esc_attr( $slug ); ?>" id="project-<?php echo esc_attr( $slug ); ?>" aria-labelledby="bill-title-<?php echo esc_attr( $slug ); ?>"<?php echo $has_reveal ? ' data-bill' : ''; ?>>
				<div class="bill__stage">
					<div class="bill__poster">
						<h2 class="bill__name" id="bill-title-<?php echo esc_attr( $slug ); ?>" data-ocr="<?php echo esc_attr( mb_strtoupper( $name ) ); ?>"><?php echo chicha_lettering( $slug, $name, true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in chicha_lettering(). ?></h2>
						<div class="bill__foot">
							<p class="bill__blurb" data-robot="<?php echo esc_attr( chicha_robot_blurb( $slug ) ); ?>"><?php echo esc_html( chicha_plain( get_the_excerpt( $project ) ) ); ?></p>
							<?php if ( $has_reveal ) : ?>
								<button type="button" class="bill__peel" data-peel><?php $demo ? esc_html_e( 'Peel and try it', 'chicha' ) : esc_html_e( 'Peel to read more', 'chicha' ); ?></button>
							<?php endif; ?>
						</div>
					</div>
					<?php if ( $has_reveal ) : ?>
					<div class="bill__flap" aria-hidden="true"><div class="bill__back"></div></div>
					<div class="bill__under">
						<?php
						echo $demo; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static theme markup.
						if ( $case ) :
							?>
							<p class="bill__more"><a href="<?php echo esc_url( get_permalink( $project ) ); ?>">
								<?php
								/* translators: %s: project name. */
								echo esc_html( sprintf( __( 'How I built %s', 'chicha' ), $name ) );
								?>
							</a></p>
						<?php endif; ?>
					</div>
					<?php endif; ?>
				</div>
			</section>
		<?php endforeach; ?>
	</div>
	<?php
	return (string) ob_get_clean();
}

/**
 * Lists every project as a small poster, for people who want the overview.
 */
function chicha_render_index(): string {
	$projects = chicha_projects();
	if ( ! $projects ) {
		return '<p>' . esc_html__( 'Nothing published yet.', 'chicha' ) . '</p>';
	}

	ob_start();
	?>
	<ul <?php echo get_block_wrapper_attributes( array( 'class' => 'sheet' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
		<?php
		foreach ( $projects as $project ) :
			$slug   = $project->post_name;
			$name   = chicha_plain( get_the_title( $project ) );
			$poster = home_url( '/#project-' . $slug );
			$tags   = chicha_project_tags( $project );
			?>
			<li class="sheet__item bill--<?php echo esc_attr( $slug ); ?>">
				<h2 class="sheet__name" data-ocr="<?php echo esc_attr( mb_strtoupper( $name ) ); ?>">
					<a href="<?php echo esc_url( chicha_has_case_study( $project ) ? get_permalink( $project ) : $poster ); ?>"><span class="sheet__poster"><?php echo chicha_lettering( $slug, $name ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in chicha_lettering(). ?></span></a>
				</h2>
				<p class="sheet__blurb" data-robot="<?php echo esc_attr( chicha_robot_blurb( $slug ) ); ?>"><?php echo esc_html( chicha_plain( get_the_excerpt( $project ) ) ); ?></p>
				<p class="sheet__meta">
					<?php foreach ( $tags as $tag ) : ?>
						<span>@<?php echo esc_html( $tag ); ?></span>
					<?php endforeach; ?>
					<?php if ( chicha_demo( $slug ) ) : ?>
						<a href="<?php echo esc_url( $poster ); ?>">
							<?php
							/* translators: %s: project name. */
							echo esc_html( sprintf( __( 'Try %s', 'chicha' ), $name ) );
							?>
						</a>
					<?php endif; ?>
				</p>
			</li>
		<?php endforeach; ?>
	</ul>
	<?php
	return (string) ob_get_clean();
}

/**
 * Renders the heading of a case study.
 */
function chicha_render_project_title(): string {
	$project = get_post();
	if ( ! $project ) {
		return '';
	}
	$name = chicha_plain( get_the_title( $project ) );
	return sprintf(
		'<h1 %s>%s</h1>',
		get_block_wrapper_attributes(
			array(
				'class'    => 'case-title bill--' . $project->post_name,
				'data-ocr' => mb_strtoupper( $name ),
			)
		),
		chicha_lettering( $project->post_name, $name )
	);
}

/**
 * Renders the closing poster's word. It stands for a plain heading.
 *
 * @param array<string, string> $attributes Block attributes.
 */
function chicha_render_sign_off( array $attributes ): string {
	return sprintf(
		'<h2 %s>%s</h2>',
		get_block_wrapper_attributes(
			array(
				'class'    => 'sign-off',
				'data-ocr' => mb_strtoupper( $attributes['art'] ),
			)
		),
		chicha_lettering( $attributes['art'], $attributes['heading'] )
	);
}

/**
 * Links a case study to the next project's poster.
 */
function chicha_render_next_project(): string {
	$projects = chicha_projects();
	$ids      = wp_list_pluck( $projects, 'ID' );
	$here     = array_search( get_the_ID(), $ids, true );
	if ( false === $here || count( $projects ) < 2 ) {
		return '';
	}
	$next = $projects[ ( $here + 1 ) % count( $projects ) ];
	return sprintf(
		'<a %s href="%s"><span class="next__label">%s</span>%s</a>',
		get_block_wrapper_attributes( array( 'class' => 'next bill--' . $next->post_name ) ),
		esc_url( home_url( '/#project-' . $next->post_name ) ),
		esc_html__( 'Next poster', 'chicha' ),
		chicha_lettering( $next->post_name, chicha_plain( get_the_title( $next ) ) )
	);
}

add_action(
	'init',
	static function (): void {
		$text = static fn( string $value ): array => array(
			'type'    => 'string',
			'default' => $value,
		);

		register_block_type(
			'chicha/hero',
			array(
				'api_version'     => 3,
				'title'           => 'Opening poster',
				'category'        => 'theme',
				'attributes'      => array(
					'line'       => $text( 'I build small tools that remove daily annoyances.' ),
					'range'      => $text( 'Mac apps, WordPress and AI tools, made in Lima.' ),
					'role'       => $text( 'Happiness Engineer at Automattic' ),
					'cvUrl'      => $text( '/about/#cv' ),
					'robotLine'  => $text( 'Results-driven innovator empowering stakeholders through synergistic solutions.' ),
					'robotRange' => $text( 'Leveraging cross-platform paradigms to unlock scalable value.' ),
				),
				'supports'        => array( 'autoRegister' => true ),
				'render_callback' => 'chicha_render_hero',
			)
		);
		register_block_type(
			'chicha/project-wall',
			array(
				'api_version'     => 3,
				'title'           => 'Project posters',
				'category'        => 'theme',
				'supports'        => array( 'autoRegister' => true ),
				'render_callback' => 'chicha_render_wall',
			)
		);
		register_block_type(
			'chicha/project-index',
			array(
				'api_version'     => 3,
				'title'           => 'Project overview',
				'category'        => 'theme',
				'supports'        => array( 'autoRegister' => true ),
				'render_callback' => 'chicha_render_index',
			)
		);
		register_block_type(
			'chicha/project-title',
			array(
				'api_version'     => 3,
				'title'           => 'Project lettering',
				'category'        => 'theme',
				'supports'        => array( 'autoRegister' => true ),
				'render_callback' => 'chicha_render_project_title',
			)
		);
		register_block_type(
			'chicha/sign-off',
			array(
				'api_version'     => 3,
				'title'           => 'Closing poster',
				'category'        => 'theme',
				'attributes'      => array(
					'art'     => $text( 'habla' ),
					'heading' => $text( 'About' ),
				),
				'supports'        => array( 'autoRegister' => true ),
				'render_callback' => 'chicha_render_sign_off',
			)
		);
		register_block_type(
			'chicha/next-project',
			array(
				'api_version'     => 3,
				'title'           => 'Next poster',
				'category'        => 'theme',
				'supports'        => array( 'autoRegister' => true ),
				'render_callback' => 'chicha_render_next_project',
			)
		);
		register_block_type(
			'chicha/project-demo',
			array(
				'api_version'     => 3,
				'title'           => 'Project demo',
				'category'        => 'theme',
				'attributes'      => array(
					'slug'       => $text( 'llamemojis' ),
					'showStates' => array(
						'type'    => 'boolean',
						'default' => false,
					),
				),
				'supports'        => array(
					'autoRegister' => true,
					'align'        => array( 'wide', 'full' ),
				),
				'render_callback' => static fn( array $attributes ): string => sprintf(
					'<div %s>%s</div>',
					get_block_wrapper_attributes( array( 'class' => 'case-demo bill--' . $attributes['slug'] ) ),
					chicha_demo( $attributes['slug'], $attributes['showStates'], 'h2' )
				),
			)
		);
	}
);
