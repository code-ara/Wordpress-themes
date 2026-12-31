<?php /** Default template. @package Rad */ ?>
<?php get_header(); ?>
<div class="rad-page shell">
	<?php if ( is_home() && ! is_front_page() ) : ?>
		<h1 class="entry-title"><?php single_post_title(); ?></h1>
	<?php endif; ?>
	<?php if ( have_posts() ) : ?>
		<?php while ( have_posts() ) : the_post(); ?>
			<article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
				<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
				<div class="entry-content"><?php the_excerpt(); ?></div>
			</article>
		<?php endwhile; ?>
		<?php the_posts_pagination(); ?>
	<?php else : ?>
		<h1 class="entry-title"><?php esc_html_e( 'چیزی پیدا نشد', 'rad' ); ?></h1>
		<div class="entry-content"><p><?php esc_html_e( 'محتوایی برای نمایش وجود ندارد.', 'rad' ); ?></p><a class="rad-btn rad-btn-ink" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'صفحهٔ نخست', 'rad' ); ?></a></div>
	<?php endif; ?>
</div>
<?php get_footer(); ?>
