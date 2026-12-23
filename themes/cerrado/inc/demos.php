<?php
/**
 * Words and markup for the projects and their working demos.
 *
 * @package Cerrado
 */

defined( 'ABSPATH' ) || exit;

/**
 * Says a project's one-liner the way a robot would.
 *
 * @param string $slug Project slug.
 */
function cerrado_robot_blurb( string $slug ): string {
	return array(
		'llamemojis'  => 'Unlocking next-generation pictographic communication at enterprise scale.',
		'textcap'     => 'Empowering users to operationalize on-screen textual assets.',
		'devproj'     => 'A paradigm shift in directory-centric navigation experiences.',
		'ghostwriter' => 'Synergizing human authenticity with cutting-edge content enablement.',
	)[ $slug ] ?? 'A best-in-class solution that drives measurable outcomes.';
}

/**
 * Says what a project does in a few words, for the opening scene.
 *
 * @param WP_Post $project Project.
 */
function cerrado_short_line( WP_Post $project ): string {
	return array(
		'llamemojis'  => 'Type an emoji name in any Mac app.',
		'textcap'     => 'Copy text from anything on screen.',
		'devproj'     => 'Find a project folder and open it.',
		'ghostwriter' => 'Drafts that sound like me.',
	)[ $project->post_name ] ?? cerrado_plain( get_the_excerpt( $project ) );
}

/**
 * Returns a project's demo, or nothing when it has none.
 *
 * @param string $slug        Project slug.
 * @param bool   $show_states Whether the emoji demo shows its trigger states.
 * @param string $heading     Heading tag, h2 or h3.
 */
function cerrado_demo( string $slug, bool $show_states = false, string $heading = 'h3' ): string {
	$heading = 'h2' === $heading ? 'h2' : 'h3';
	ob_start();
	switch ( $slug ) {
		case 'llamemojis':
			$id = wp_unique_id( 'composer-' );
			?>
			<div class="demo demo--llamemojis" data-demo="llamemojis">
				<div class="demo__say">
					<<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- h2 or h3. ?> class="demo__title" tabindex="-1">Type a colon and a word</<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- h2 or h3. ?>>
					<p>Pick one from the list and it drops into your sentence. The matching rules are the same ones the Mac app uses. The app also learns which emoji you use most.</p>
					<p class="demo__truth">This is a simpler browser version. The real app works across Mac apps.</p>
				</div>
				<div class="demo__tool">
					<label for="<?php echo esc_attr( $id ); ?>">Your message</label>
					<textarea id="<?php echo esc_attr( $id ); ?>" rows="3" spellcheck="false" autocomplete="off" data-emoji-field>The new build is out </textarea>
					<p class="demo__chips">
						<button type="button" data-type=":fire">:fire</button>
						<button type="button" data-type=":llama">:llama</button>
						<button type="button" data-type=":shrug">:shrug</button>
						<button type="button" data-type=":partyng">:partyng <span>(typo)</span></button>
					</p>
					<?php if ( $show_states ) : ?>
						<ol class="states" data-states aria-label="Trigger state">
							<li data-state="idle" class="is-on">Idle</li>
							<li data-state="collecting">Collecting</li>
							<li data-state="suggesting">Suggesting</li>
							<li data-state="committing">Committing</li>
						</ol>
					<?php endif; ?>
				</div>
			</div>
			<?php
			break;

		case 'textcap':
			?>
			<div class="demo demo--textcap" data-demo="textcap">
				<div class="demo__say">
					<<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- h2 or h3. ?> class="demo__title" tabindex="-1">Drag over the sign</<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- h2 or h3. ?>>
					<p>Whatever you box lands on your clipboard. The Mac app does this with any part of your screen.</p>
					<p class="demo__truth">This is a simulation. The real app reads pixels with Apple's Vision framework, on your Mac.</p>
				</div>
				<div class="demo__tool">
					<div class="sign" data-sign role="group" aria-label="A pamonha stand's menu in Portuguese" lang="pt-BR">
						<p class="sign__title">Pamonharia</p>
						<p>Pamonha de sal</p>
						<p>Pamonha de doce</p>
						<p>Pamonha à moda</p>
						<p>Curau de milho</p>
						<p class="sign__foot">Tem café passado na hora</p>
					</div>
					<div class="clip">
						<p class="clip__label">Clipboard</p>
						<pre data-clip>Nothing yet</pre>
						<button type="button" data-sign-all>Copy the whole sign</button>
					</div>
				</div>
			</div>
			<?php
			break;

		case 'devproj':
			$id = wp_unique_id( 'term-' );
			?>
			<div class="demo demo--devproj" data-demo="devproj">
				<div class="demo__say">
					<<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- h2 or h3. ?> class="demo__title" tabindex="-1">Type part of a name</<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- h2 or h3. ?>>
					<p>Projects you open often, and recently, rise to the top. The same search runs this site's <kbd>⌘K</kbd> menu. Here you can also try <code>@mac</code> to filter by tag.</p>
					<p class="demo__truth">This is a simulation with made-up visit counts. The real one runs in a macOS terminal, takes a second Enter and filters tags with Tab.</p>
				</div>
				<div class="demo__tool">
					<div class="term" data-term>
						<p class="term__tab" data-term-tab>~</p>
						<div class="term__log" data-term-log role="log" aria-label="Terminal output"></div>
						<label class="term__line" for="<?php echo esc_attr( $id ); ?>"><span>dp</span>
							<input id="<?php echo esc_attr( $id ); ?>" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search projects" data-term-input>
						</label>
						<ul class="term__list" data-term-list></ul>
					</div>
				</div>
			</div>
			<?php
			break;

		case 'ghostwriter':
			?>
			<div class="demo demo--ghostwriter" data-demo="ghostwriter">
				<div class="demo__say">
					<<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- h2 or h3. ?> class="demo__title" tabindex="-1">Reject a draft and it learns</<?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- h2 or h3. ?>>
					<p>It imitates messages I approved. When I reject a draft, it can save the reason as a rule for next time.</p>
					<p class="demo__truth">This is a scripted example with an invented message. The real one is a Claude Code plugin.</p>
				</div>
				<div class="demo__tool">
					<div class="draft">
						<p class="draft__text" data-draft aria-live="polite"></p>
						<p class="draft__actions">
							<button type="button" data-draft-next>Reject it</button>
							<button type="button" data-draft-reset hidden>Start again</button>
						</p>
					</div>
					<div class="rules">
						<p class="rules__label">What it has learned</p>
						<ul data-rules></ul>
					</div>
				</div>
			</div>
			<?php
			break;
	}
	return (string) ob_get_clean();
}
