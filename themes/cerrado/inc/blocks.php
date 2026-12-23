<?php
/**
 * Blocks the templates use. They are PHP-only, so there is no build step.
 *
 * @package Cerrado
 */

// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- Lettering, drawings, strips and demos escape their own parts.

defined( 'ABSPATH' ) || exit;

/**
 * Returns published projects in menu order.
 *
 * @return WP_Post[]
 */
function cerrado_projects(): array {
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
function cerrado_has_case_study( WP_Post $project ): bool {
	return '' !== trim( $project->post_content );
}

/**
 * Returns where a project's name leads: its page, or its place on the home page.
 *
 * @param WP_Post $project Project.
 */
function cerrado_project_url( WP_Post $project ): string {
	return cerrado_has_case_study( $project ) ? (string) get_permalink( $project ) : home_url( '/#project-' . $project->post_name );
}

/**
 * Returns a project's tag names.
 *
 * @param WP_Post $project Project.
 * @return string[]
 */
function cerrado_project_tags( WP_Post $project ): array {
	$tags = get_the_terms( $project, 'project_tag' );
	return is_array( $tags ) ? wp_list_pluck( $tags, 'name' ) : array();
}

/**
 * Returns a project's title as plain text. A link always needs a name.
 *
 * @param WP_Post $project Project.
 */
function cerrado_project_title( WP_Post $project ): string {
	$title = trim( cerrado_plain( get_the_title( $project ) ) );
	return '' === $title ? __( 'Untitled', 'cerrado' ) : $title;
}

/**
 * Returns a project's name in deco letters, labelled for the copy text tool.
 *
 * @param WP_Post $project Project.
 */
function cerrado_project_name( WP_Post $project ): string {
	return cerrado_lettering( cerrado_project_title( $project ) );
}

/**
 * Renders the opening scene.
 *
 * @param array<string, string> $attributes Block attributes.
 */
function cerrado_render_scene( array $attributes ): string {
	$projects = cerrado_projects();
	$urls     = array();
	foreach ( $projects as $project ) {
		$urls[ $project->post_name ] = cerrado_project_url( $project );
	}
	$animal = static fn( string $slug ): string => isset( $urls[ $slug ] ) ? cerrado_animal( $slug, $urls[ $slug ] ) : '';

	ob_start();
	?>
	<section <?php echo get_block_wrapper_attributes( array( 'class' => 'scene', 'aria-label' => __( 'Introduction', 'cerrado' ) ) ); ?>>
		<div class="scene__sky" aria-hidden="true">
			<img class="scene__bands" src="<?php echo esc_url( cerrado_file( 'assets/scene/sky.svg' ) ); ?>" alt="">
			<img class="scene__land" src="<?php echo esc_url( cerrado_file( 'assets/scene/land.svg' ) ); ?>" alt="">
		</div>
		<img class="scene__earth" src="<?php echo esc_url( cerrado_file( 'assets/scene/earth.svg' ) ); ?>" alt="">
		<div class="scene__stage"><?php echo cerrado_tree( $animal( 'devproj' ) ); ?></div>

		<div class="scene__copy">
			<h1 class="scene__name" data-ocr="GUSTAVO HILARIO"><?php echo cerrado_lettering( array( 'Gustavo', 'Hilario' ) ); ?></h1>
			<p class="scene__line" data-robot="<?php echo esc_attr( $attributes['robotLine'] ); ?>"><?php echo esc_html( $attributes['line'] ); ?></p>
			<p class="scene__range" data-robot="<?php echo esc_attr( $attributes['robotRange'] ); ?>"><?php echo esc_html( $attributes['range'] ); ?></p>
			<p class="scene__facts">
				<span><?php echo esc_html( $attributes['role'] ); ?></span>
				<?php if ( $projects ) : ?>
					<a href="#work"><?php esc_html_e( 'See the work', 'cerrado' ); ?></a>
				<?php endif; ?>
				<a href="<?php echo esc_url( $attributes['cvUrl'] ); ?>"><?php esc_html_e( 'Read my CV', 'cerrado' ); ?></a>
				<button type="button" class="scene__prompt" data-tool="emoji" data-tool-value=":llama"><?php esc_html_e( 'Type', 'cerrado' ); ?> <kbd>:llama</kbd></button>
			</p>
		</div>

		<div class="scene__strings">
			<?php
			echo cerrado_strip( 5, 'strip--scene' );
			echo $animal( 'llamemojis' ), $animal( 'textcap' ), $animal( 'ghostwriter' );
			?>
		</div>

		<div class="scene__projects">
			<?php if ( $projects ) : ?>
				<nav aria-label="<?php esc_attr_e( 'Projects', 'cerrado' ); ?>">
					<ul>
						<?php foreach ( $projects as $i => $project ) : ?>
							<li><a href="<?php echo esc_url( $urls[ $project->post_name ] ); ?>" data-plays="<?php echo esc_attr( $project->post_name ); ?>" data-pair="<?php echo esc_attr( ( $i + 1 ) % 5 ); ?>"><b><?php echo esc_html( cerrado_project_title( $project ) ); ?></b> <span><?php echo esc_html( cerrado_short_line( $project ) ); ?></span></a></li>
						<?php endforeach; ?>
					</ul>
				</nav>
			<?php endif; ?>
			<button type="button" class="scene__wind" data-wind><?php esc_html_e( 'Stop the wind', 'cerrado' ); ?></button>
		</div>
	</section>
	<?php
	return (string) ob_get_clean();
}

/**
 * Renders one section per project, each with its working demo.
 */
function cerrado_render_projects(): string {
	$projects = cerrado_projects();
	if ( ! $projects ) {
		return '';
	}

	ob_start();
	?>
	<div <?php echo get_block_wrapper_attributes( array( 'class' => 'verses', 'id' => 'work' ) ); ?>>
		<?php
		foreach ( $projects as $project ) :
			$slug  = $project->post_name;
			$name  = cerrado_project_title( $project );
			$demo  = cerrado_demo( $slug );
			$panel = 'try-' . $slug;
			?>
			<section class="verse ground--<?php echo esc_attr( $slug ); ?>" id="project-<?php echo esc_attr( $slug ); ?>" aria-labelledby="verse-<?php echo esc_attr( $slug ); ?>" data-scope>
				<div class="verse__strings"><?php echo cerrado_strip( 1, 'strip--pair' ), cerrado_animal( $slug ); ?></div>
				<div class="verse__say">
					<h2 class="verse__name" id="verse-<?php echo esc_attr( $slug ); ?>" data-ocr="<?php echo esc_attr( mb_strtoupper( $name ) ); ?>"><?php echo cerrado_project_name( $project ); ?></h2>
					<p class="verse__line" data-robot="<?php echo esc_attr( cerrado_robot_blurb( $slug ) ); ?>"><?php echo esc_html( cerrado_plain( get_the_excerpt( $project ) ) ); ?></p>
					<p class="verse__do">
						<?php if ( $demo ) : ?>
							<button type="button" class="button" data-try="<?php echo esc_attr( $name ); ?>" aria-expanded="false" aria-controls="<?php echo esc_attr( $panel ); ?>">
								<?php
								/* translators: %s: project name. */
								echo esc_html( sprintf( __( 'Try %s', 'cerrado' ), $name ) );
								?>
							</button>
						<?php endif; ?>
						<?php if ( cerrado_has_case_study( $project ) ) : ?>
							<a href="<?php echo esc_url( get_permalink( $project ) ); ?>" data-plays="<?php echo esc_attr( $slug ); ?>">
								<?php
								/* translators: %s: project name. */
								echo esc_html( sprintf( __( 'How I built %s', 'cerrado' ), $name ) );
								?>
							</a>
						<?php endif; ?>
					</p>
				</div>
				<?php if ( $demo ) : ?>
					<div class="verse__try" id="<?php echo esc_attr( $panel ); ?>"><div class="verse__fold"><?php echo $demo; ?></div></div>
				<?php endif; ?>
			</section>
		<?php endforeach; ?>
	</div>
	<?php
	return (string) ob_get_clean();
}

/**
 * Lists every project, each animal standing above its name.
 */
function cerrado_render_index(): string {
	$projects = cerrado_projects();
	if ( ! $projects ) {
		return '<p>' . esc_html__( 'Nothing published yet.', 'cerrado' ) . '</p>';
	}

	ob_start();
	?>
	<ul <?php echo get_block_wrapper_attributes( array( 'class' => 'flock' ) ); ?>>
		<?php
		foreach ( $projects as $project ) :
			$slug = $project->post_name;
			$url  = cerrado_project_url( $project );
			?>
			<li class="flock__item" data-scope>
				<div class="flock__strings"><?php echo cerrado_strip( 2, 'strip--flock' ), cerrado_animal( $slug, $url ); ?></div>
				<h2 class="flock__name" data-ocr="<?php echo esc_attr( mb_strtoupper( cerrado_project_title( $project ) ) ); ?>"><a href="<?php echo esc_url( $url ); ?>" data-plays="<?php echo esc_attr( $slug ); ?>"><?php echo cerrado_project_name( $project ); ?></a></h2>
				<p class="flock__line" data-robot="<?php echo esc_attr( cerrado_robot_blurb( $slug ) ); ?>"><?php echo esc_html( cerrado_plain( get_the_excerpt( $project ) ) ); ?></p>
				<p class="flock__tags">
					<?php foreach ( cerrado_project_tags( $project ) as $tag ) : ?>
						<span>@<?php echo esc_html( $tag ); ?></span>
					<?php endforeach; ?>
				</p>
			</li>
		<?php endforeach; ?>
	</ul>
	<?php
	return (string) ob_get_clean();
}

/**
 * Renders the strings under the menu, with the project's animal on its own page.
 * The home page has its own.
 */
function cerrado_render_strings(): string {
	if ( is_front_page() ) {
		return '';
	}
	$project = is_singular( 'project' ) ? get_queried_object() : null;
	return sprintf(
		'<div %s>%s%s</div>',
		get_block_wrapper_attributes( array( 'class' => 'top-strings' ) ),
		cerrado_strip( 5, 'strip--top' ),
		$project instanceof WP_Post ? cerrado_animal( $project->post_name ) : ''
	);
}

/**
 * Renders a page's main heading in deco letters.
 *
 * @param array<string, string> $attributes Block attributes.
 */
function cerrado_render_title( array $attributes ): string {
	$project = is_singular( 'project' ) ? get_queried_object() : null;
	$text    = $attributes['text'] ? $attributes['text'] : cerrado_plain( get_the_title( $project instanceof WP_Post ? $project : null ) );
	$tag     = 'h2' === $attributes['level'] ? 'h2' : 'h1';
	return sprintf(
		'<%1$s %2$s>%3$s</%1$s>',
		$tag,
		get_block_wrapper_attributes(
			array(
				'class'    => 'deco-title',
				'data-ocr' => mb_strtoupper( $text ),
			)
		),
		cerrado_lettering( $text )
	);
}

/**
 * Links a case study to the next project.
 */
function cerrado_render_next_project(): string {
	$projects = array_values( array_filter( cerrado_projects(), 'cerrado_has_case_study' ) );
	$here     = array_search( get_queried_object_id(), wp_list_pluck( $projects, 'ID' ), true );
	if ( false === $here || count( $projects ) < 2 ) {
		return '';
	}
	$next = $projects[ ( $here + 1 ) % count( $projects ) ];
	return sprintf(
		'<nav %s aria-label="%s"><div class="next__strings">%s%s</div><a href="%s" data-plays="%s"><span class="next__label">%s</span> %s</a></nav>',
		get_block_wrapper_attributes( array( 'class' => 'next ground--' . $next->post_name ) ),
		esc_attr__( 'Next project', 'cerrado' ),
		cerrado_strip( 1, 'strip--pair' ),
		cerrado_animal( $next->post_name ),
		esc_url( get_permalink( $next ) ),
		esc_attr( $next->post_name ),
		esc_html__( 'Next project', 'cerrado' ),
		cerrado_project_name( $next )
	);
}

add_action(
	'init',
	static function (): void {
		$text  = static fn( string $value ): array => array(
			'type'    => 'string',
			'default' => $value,
		);
		$block = static function ( string $name, string $title, callable $render, array $attributes = array() ): void {
			register_block_type(
				"cerrado/$name",
				array(
					'api_version'     => 3,
					'title'           => $title,
					'category'        => 'theme',
					'attributes'      => $attributes,
					'supports'        => array( 'autoRegister' => true ),
					'render_callback' => $render,
				)
			);
		};

		$block(
			'scene',
			'Opening scene',
			'cerrado_render_scene',
			array(
				'line'       => $text( 'I build small tools that remove daily annoyances.' ),
				'range'      => $text( 'Mac apps, WordPress and AI tools. From Goiânia, made in Lima.' ),
				'role'       => $text( 'Happiness Engineer' ),
				'cvUrl'      => $text( '/about/#cv' ),
				'robotLine'  => $text( 'Results-driven innovator empowering stakeholders through synergistic solutions.' ),
				'robotRange' => $text( 'Leveraging cross-platform paradigms to unlock scalable value.' ),
			)
		);
		$block( 'projects', 'Projects with demos', 'cerrado_render_projects' );
		$block( 'project-index', 'Project overview', 'cerrado_render_index' );
		$block( 'strings', 'Strings under the menu', 'cerrado_render_strings' );
		$block( 'next-project', 'Next project', 'cerrado_render_next_project' );
		$block( 'stove', 'Coffee on the stove', static fn(): string => sprintf( '<div %s>%s</div>', get_block_wrapper_attributes( array( 'class' => 'stove' ) ), cerrado_drawing( 'stove' ) ) );
		$block(
			'title',
			'Deco heading',
			'cerrado_render_title',
			array(
				'text'  => $text( '' ),
				'level' => $text( 'h1' ),
			)
		);

		// Project posts hold this block under the first theme's name, and both themes share the posts.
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
					get_block_wrapper_attributes( array( 'class' => 'case-demo' ) ),
					cerrado_demo( $attributes['slug'], $attributes['showStates'], 'h2' )
				),
			)
		);
	}
);
