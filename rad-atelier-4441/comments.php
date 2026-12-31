<?php /** Comments. @package Rad */ ?>
<?php if ( post_password_required() ) { return; } ?>
<div id="comments" class="rad-page">
	<?php if ( have_comments() ) : ?>
		<h2><?php esc_html_e( 'دیدگاهها', 'rad' ); ?></h2>
		<ul style="list-style:none;padding:0"><?php wp_list_comments(); ?></ul>
		<?php the_comments_pagination(); ?>
	<?php endif; ?>
	<?php comment_form(); ?>
</div>
