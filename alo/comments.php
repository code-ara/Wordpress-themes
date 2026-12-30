<?php
/**
 * Comments below blog posts.
 *
 * @package Alo
 */

if ( post_password_required() ) {
	return;
}
?>
<section id="comments" class="block">
	<?php if ( have_comments() ) : ?>
		<h2>دیدگاه‌ها</h2>
		<ol class="comment-list"><?php wp_list_comments( array( 'style' => 'ol', 'avatar_size' => 48 ) ); ?></ol>
		<?php the_comments_navigation(); ?>
	<?php endif; ?>
	<?php comment_form(); ?>
</section>
