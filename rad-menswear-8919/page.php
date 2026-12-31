<?php /** Static page. @package Rad */ ?>
<?php get_header(); ?>
<div class="rad-page shell">
	<?php while ( have_posts() ) : the_post(); ?>
		<h1 class="entry-title"><?php the_title(); ?></h1>
		<div class="entry-content"><?php the_content(); ?></div>
	<?php endwhile; ?>
</div>
<?php get_footer(); ?>
