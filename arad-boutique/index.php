<?php
/**
 * Main template file
 *
 * @package Arad_Boutique
 */
get_header();
?>
<div class="arad-container arad-section">
	<?php if ( have_posts() ) : ?>
		<?php while ( have_posts() ) : the_post(); ?>
			<article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
				<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
				<div><?php the_excerpt(); ?></div>
			</article>
		<?php endwhile; ?>
	<?php endif; ?>
</div>
<?php
get_footer();
