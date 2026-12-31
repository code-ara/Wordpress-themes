<?php
/**
 * Single Post Template
 *
 * @package Arad_Boutique
 */
get_header();
?>
<div class="arad-container arad-section" style="max-width:820px;">
	<?php while ( have_posts() ) : the_post(); ?>
		<article id="post-<?php the_ID(); ?>">
			<h1><?php the_title(); ?></h1>
			<div><?php the_content(); ?></div>
		</article>
	<?php endwhile; ?>
</div>
<?php
get_footer();
