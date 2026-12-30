<?php
get_header();
while ( have_posts() ) :
	the_post();
	?>
	<article <?php post_class( 'shell page-body' ); ?>>
		<h1><?php the_title(); ?></h1>
		<div class="content"><?php the_content(); ?></div>
	</article>
	<?php
endwhile;
get_footer();
