<?php
/**
 * Blocks the templates use. They are PHP-only, so there is no build step.
 *
 * @package Stillwater
 */

// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- Scenes, names, links and demos escape their own parts.

defined( 'ABSPATH' ) || exit;

/**
 * Turns a title or excerpt into plain text for attributes and scripts.
 *
 * @param string $html Text that may hold tags and entities.
 */
function stillwater_plain( string $html ): string {
	return html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' );
}

/**
 * Returns published projects in menu order.
 *
 * @return WP_Post[]
 */
function stillwater_projects(): array {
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
function stillwater_has_case_study( WP_Post $project ): bool {
	return '' !== trim( $project->post_content );
}

/**
 * Returns where a project's name leads: its page, or its place on the home page.
 *
 * @param WP_Post $project Project.
 */
function stillwater_project_url( WP_Post $project ): string {
	return stillwater_has_case_study( $project ) ? (string) get_permalink( $project ) : home_url( '/#project-' . $project->post_name );
}

/**
 * Returns the address of a project's demo when it is a page of its own, from the project's `demo_url` field.
 *
 * @param WP_Post $project Project.
 */
function stillwater_project_demo_url( WP_Post $project ): string {
	return trim( (string) get_post_meta( $project->ID, 'demo_url', true ) );
}

/**
 * Returns a project's tag names.
 *
 * @param WP_Post $project Project.
 * @return string[]
 */
function stillwater_project_tags( WP_Post $project ): array {
	$tags = get_the_terms( $project, 'project_tag' );
	return is_array( $tags ) ? wp_list_pluck( $tags, 'name' ) : array();
}

/**
 * Returns a project's title as plain text. A link always needs a name.
 *
 * @param WP_Post $project Project.
 */
function stillwater_project_title( WP_Post $project ): string {
	$title = trim( stillwater_plain( get_the_title( $project ) ) );
	return '' === $title ? __( 'Untitled', 'stillwater' ) : $title;
}

/**
 * Returns the project whose page this is, if it is one.
 */
function stillwater_current_project(): ?WP_Post {
	$project = is_singular( 'project' ) ? get_queried_object() : null;
	return $project instanceof WP_Post ? $project : null;
}

/**
 * Returns a title that fills with paint.
 *
 * @param string $text Words of the title.
 * @param string $tag  Tag, h1 or h2.
 * @param string $url  Address the title leads to.
 * @param string $more Attributes, already escaped.
 */
function stillwater_painted( string $text, string $tag = 'h2', string $url = '', string $more = 'class="painted"' ): string {
	$tag = 'h1' === $tag ? 'h1' : 'h2';
	return sprintf(
		'<%1$s %2$s data-text="%3$s" data-ocr="%4$s">%5$s</%1$s>',
		$tag,
		$more,
		esc_attr( $text ),
		esc_attr( mb_strtoupper( $text ) ),
		$url ? sprintf( '<a href="%s">%s</a>', esc_url( $url ), esc_html( $text ) ) : esc_html( $text )
	);
}

/**
 * Returns the end of a button's or link's name that only screen readers need.
 *
 * @param string $name Project name.
 */
function stillwater_quiet_name( string $name ): string {
	return '<span class="screen-reader-text">: ' . esc_html( $name ) . '</span>';
}

/**
 * Renders the first screen of the home page.
 *
 * @param array<string, string> $attributes Block attributes.
 */
function stillwater_render_hero( array $attributes ): string {
	$role = stillwater_words( $attributes['role'] );
	ob_start();
	?>
	<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hero', 'id' => 'start' ) ); ?>>
		<?php echo stillwater_scene( 'hero' ); ?>
		<div class="hero__words">
			<?php echo stillwater_painted( $attributes['name'], 'h1' ); ?>
			<?php if ( $role ) : ?>
				<p class="hero__role"><?php echo esc_html( $role ); ?></p>
			<?php endif; ?>
			<p class="hero__lead" data-robot="<?php echo esc_attr( $attributes['robotLead'] ); ?>"><?php echo esc_html( $attributes['lead'] ); ?></p>
			<p class="hero__range" data-robot="<?php echo esc_attr( $attributes['robotRange'] ); ?>"><?php echo esc_html( $attributes['range'] ); ?></p>
			<p class="links">
				<?php if ( stillwater_projects() ) : ?>
					<a href="#work"><?php esc_html_e( 'See the work', 'stillwater' ); ?></a>
				<?php endif; ?>
				<?php echo stillwater_cv_link( $attributes['cvUrl'], __( 'Read my CV', 'stillwater' ) ); ?>
				<button type="button" class="prompt" data-tool="emoji" data-tool-value=":llama"><?php esc_html_e( 'Type', 'stillwater' ); ?> <kbd>:llama</kbd></button>
			</p>
			<div class="still">
				<p><q><?php echo esc_html( $attributes['verse'] ); ?></q> <cite><?php echo esc_html( $attributes['verseFrom'] ); ?></cite></p>
				<p><?php echo esc_html( $attributes['hint'] ); ?></p>
			</div>
		</div>
	</section>
	<?php
	return (string) ob_get_clean();
}

/**
 * Renders the coffee cup beside the short introduction.
 *
 * @param array<string, string> $attributes Block attributes.
 */
function stillwater_render_coffee( array $attributes ): string {
	$words = '';
	foreach ( array( 'first', 'second' ) as $key ) {
		$text   = stillwater_words( $attributes[ $key ] );
		$words .= $text ? '<p>' . esc_html( $text ) . '</p>' : '';
	}
	return sprintf(
		'<section %s>%s<div class="coffee__words">%s</div></section>',
		get_block_wrapper_attributes( array( 'class' => 'coffee' ) ),
		stillwater_scene( 'coffee' ),
		$words
	);
}

/**
 * Renders one chapter per project, each with its drawing, its animal and its working demo.
 */
function stillwater_render_projects(): string {
	$projects = stillwater_projects();
	if ( ! $projects ) {
		return '';
	}

	ob_start();
	?>
	<div <?php echo get_block_wrapper_attributes( array( 'id' => 'work' ) ); ?>>
		<?php
		foreach ( $projects as $project ) :
			$slug  = $project->post_name;
			$name  = stillwater_project_title( $project );
			$demo  = stillwater_demo( $slug );
			$panel = 'try-' . $slug;
			$away  = $demo ? '' : stillwater_project_demo_url( $project );
			?>
			<section class="chapter" id="project-<?php echo esc_attr( $slug ); ?>" data-scope>
				<?php echo stillwater_scene( stillwater_project_scene( $slug ), $slug ); ?>
				<div class="chapter__words">
					<?php echo stillwater_painted( $name ); ?>
					<p class="chapter__line" data-robot="<?php echo esc_attr( stillwater_robot_blurb( $slug ) ); ?>"><?php echo esc_html( stillwater_plain( get_the_excerpt( $project ) ) ); ?></p>
					<p class="links">
						<?php if ( $demo ) : ?>
							<button type="button" data-try="<?php echo esc_attr( $name ); ?>" aria-expanded="false" aria-controls="<?php echo esc_attr( $panel ); ?>"><?php echo esc_html__( 'Try it', 'stillwater' ) . stillwater_quiet_name( $name ); ?></button>
						<?php elseif ( $away ) : ?>
							<a class="try-link" href="<?php echo esc_url( $away ); ?>"><?php echo esc_html__( 'Try it', 'stillwater' ) . stillwater_quiet_name( $name ); ?></a>
						<?php endif; ?>
						<?php if ( stillwater_has_case_study( $project ) ) : ?>
							<a href="<?php echo esc_url( get_permalink( $project ) ); ?>"><?php echo esc_html__( 'How it was built', 'stillwater' ) . stillwater_quiet_name( $name ); ?></a>
						<?php endif; ?>
					</p>
					<?php if ( $demo ) : ?>
						<div class="try" id="<?php echo esc_attr( $panel ); ?>" hidden><?php echo $demo; ?></div>
					<?php endif; ?>
				</div>
			</section>
		<?php endforeach; ?>
	</div>
	<?php
	return (string) ob_get_clean();
}

/**
 * Lists every project: the first ones along the river, where the picture has room, and the others below it.
 */
function stillwater_render_index(): string {
	$projects = stillwater_projects();
	if ( ! $projects ) {
		return '<p>' . esc_html__( 'Nothing published yet.', 'stillwater' ) . '</p>';
	}

	$river = count( stillwater_animals() );
	$lists = array_filter(
		array(
			'walk'            => array_slice( $projects, 0, $river ),
			'walk walk--more' => array_slice( $projects, $river ),
		)
	);
	ob_start();
	?>
	<?php foreach ( $lists as $class => $projects ) : ?>
	<ul <?php echo get_block_wrapper_attributes( array( 'class' => $class ) ); ?>>
		<?php foreach ( $projects as $project ) : ?>
			<li class="walk__stop">
				<?php echo stillwater_painted( stillwater_project_title( $project ), 'h2', stillwater_project_url( $project ) ); ?>
				<p class="walk__line" data-robot="<?php echo esc_attr( stillwater_robot_blurb( $project->post_name ) ); ?>"><?php echo esc_html( stillwater_plain( get_the_excerpt( $project ) ) ); ?></p>
				<p class="walk__tags">
					<?php foreach ( stillwater_project_tags( $project ) as $tag ) : ?>
						<span>@<?php echo esc_html( $tag ); ?></span>
					<?php endforeach; ?>
				</p>
			</li>
		<?php endforeach; ?>
	</ul>
	<?php endforeach; ?>
	<?php
	return (string) ob_get_clean();
}

/**
 * Renders the closing part of the home page.
 *
 * @param array<string, string> $attributes Block attributes.
 */
function stillwater_render_guitar( array $attributes ): string {
	$contact = stillwater_words( $attributes['contact'] );
	ob_start();
	?>
	<section <?php echo get_block_wrapper_attributes( array( 'class' => 'guitar', 'id' => 'about' ) ); ?>>
		<?php echo stillwater_scene( 'guitar' ); ?>
		<div class="guitar__words">
			<?php echo stillwater_painted( $attributes['title'] ); ?>
			<p class="guitar__line"><?php echo esc_html( $attributes['line'] ); ?></p>
			<p class="links">
				<?php if ( $contact ) : ?>
					<?php if ( is_email( $contact ) ) : ?>
						<a href="<?php echo esc_url( 'mailto:' . $contact ); ?>"><?php echo esc_html( $contact ); ?></a>
					<?php elseif ( $attributes['contactUrl'] && ( ! str_starts_with( $attributes['contactUrl'], '/about/' ) || stillwater_has_place( 'about' ) ) ) : ?>
						<a href="<?php echo esc_url( $attributes['contactUrl'] ); ?>"><?php echo esc_html( $contact ); ?></a>
					<?php else : ?>
						<span><?php echo esc_html( $contact ); ?></span>
					<?php endif; ?>
				<?php endif; ?>
				<?php if ( '/about/' !== $attributes['aboutUrl'] || stillwater_has_place( 'about' ) ) : ?>
					<a href="<?php echo esc_url( $attributes['aboutUrl'] ); ?>"><?php esc_html_e( 'About me', 'stillwater' ); ?></a>
				<?php endif; ?>
				<?php echo stillwater_cv_link( $attributes['cvUrl'], __( 'My CV', 'stillwater' ) ); ?>
				<a href="<?php echo esc_url( $attributes['githubUrl'] ); ?>">GitHub</a>
			</p>
		</div>
	</section>
	<?php
	return (string) ob_get_clean();
}

/**
 * Renders the drawing across the top of an inner page.
 *
 * @param array<string, string> $attributes Block attributes.
 */
function stillwater_render_page_art( array $attributes ): string {
	$project = stillwater_current_project();
	if ( ! $attributes['scene'] && $project ) {
		$class = 'page-art';
		$scene = stillwater_scene( stillwater_project_scene( $project->post_name ), $project->post_name );
	} else {
		$name  = in_array( $attributes['scene'], array( 'coffee', 'walk' ), true ) ? $attributes['scene'] : 'brook';
		$class = "page-art page-art--$name";
		$scene = stillwater_scene( $name );
	}
	return sprintf( '<div %s>%s</div>', get_block_wrapper_attributes( array( 'class' => $class ) ), $scene );
}

/**
 * Renders a heading that fills with paint. Without words of its own it takes the page's title.
 *
 * @param array<string, string> $attributes Block attributes.
 */
function stillwater_render_title( array $attributes ): string {
	$project = stillwater_current_project();
	$text    = $attributes['text'] ? $attributes['text'] : stillwater_plain( get_the_title( $project ) );
	return stillwater_painted( $text, $attributes['level'], '', get_block_wrapper_attributes( array( 'class' => 'painted' ) ) );
}

/**
 * Links a case study to the next project and to the river it came from.
 */
function stillwater_render_next_project(): string {
	$projects = array_values( array_filter( stillwater_projects(), 'stillwater_has_case_study' ) );
	$here     = array_search( get_queried_object_id(), wp_list_pluck( $projects, 'ID' ), true );
	$next     = false !== $here && count( $projects ) > 1 ? $projects[ ( $here + 1 ) % count( $projects ) ] : null;
	return sprintf(
		'<nav %s aria-label="%s">%s<p class="links"><a href="%s">%s</a></p></nav>',
		get_block_wrapper_attributes( array( 'class' => 'next' ) ),
		esc_attr__( 'Projects', 'stillwater' ),
		$next ? sprintf(
			'<p class="next__label">%s</p><p class="next__name"><a href="%s">%s</a></p>',
			esc_html__( 'Next project', 'stillwater' ),
			esc_url( get_permalink( $next ) ),
			esc_html( stillwater_project_title( $next ) )
		) : '',
		esc_url( home_url( '/#work' ) ),
		esc_html__( 'Back to the river', 'stillwater' )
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
				"stillwater/$name",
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
			'hero',
			'First screen',
			'stillwater_render_hero',
			array(
				'name'       => $text( 'Gustavo Hilario' ),
				'role'       => $text( 'Self-taught developer, Happiness Engineer at Automattic' ),
				'lead'       => $text( STILLWATER_LEAD ),
				'range'      => $text( STILLWATER_RANGE ),
				'cvUrl'      => $text( '/cv/' ),
				'verse'      => $text( 'Be still.' ),
				'verseFrom'  => $text( 'Psalm 46:10' ),
				'hint'       => $text( 'Pause for a moment and the river fills with color.' ),
				'robotLead'  => $text( 'Results-driven innovator empowering stakeholders through synergistic solutions.' ),
				'robotRange' => $text( 'Leveraging cross-platform paradigms to unlock scalable value.' ),
			)
		);
		$block(
			'coffee',
			'Coffee and introduction',
			'stillwater_render_coffee',
			array(
				'first'  => $text( 'I start early, with prayer, meditation and a cup of coffee. Then I sit in silence outside before I read or build anything.' ),
				'second' => $text( "I start from problems I run into myself, so I'm the first to notice when something breaks." ),
			)
		);
		$block( 'projects', 'Projects with demos', 'stillwater_render_projects' );
		$block( 'project-index', 'Project overview', 'stillwater_render_index' );
		$block(
			'guitar',
			'Guitar and sign-off',
			'stillwater_render_guitar',
			array(
				'title'      => $text( 'Come and say hello.' ),
				'line'       => $text( 'My mornings start in prayer and often end with a guitar and a little worship music.' ),
				'contact'    => $text( 'Write to me' ),
				'contactUrl' => $text( '/about/#contact' ),
				'aboutUrl'   => $text( '/about/' ),
				'cvUrl'      => $text( '/cv/' ),
				'githubUrl'  => $text( 'https://github.com/Gustavo-Hilario' ),
			)
		);
		$block( 'page-art', 'Drawing at the top of a page', 'stillwater_render_page_art', array( 'scene' => $text( '' ) ) );
		$block(
			'title',
			'Painted heading',
			'stillwater_render_title',
			array(
				'text'  => $text( '' ),
				'level' => $text( 'h1' ),
			)
		);
		$block( 'next-project', 'Next project', 'stillwater_render_next_project' );

		// Saved project posts hold this block under the name it was first given.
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
					stillwater_demo( $attributes['slug'], $attributes['showStates'], 'h2' )
				),
			)
		);
	}
);
