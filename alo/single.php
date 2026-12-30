<?php
get_header();
while ( have_posts() ) :
	the_post();
	?>
	<article <?php post_class( 'shell page-body narrow' ); ?>>
		<h1><?php the_title(); ?></h1>
		<p class="mute"><?php echo esc_html( alo_digits( get_the_date() ) ); ?></p>
		<?php the_post_thumbnail( 'large' ); ?>
		<div class="content"><?php the_content(); ?></div>
		<?php
		wp_link_pages();
		if ( comments_open() || get_comments_number() ) {
			comments_template();
		}
		?>
	</article>
	<?php
endwhile;
get_footer();
