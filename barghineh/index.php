<?php
defined( 'ABSPATH' ) || exit;

get_header();
?>
<main class="bq-wrap bq-page">
	<?php if ( ! is_singular() ) : ?>
		<h1 class="bq-page-title"><?php echo is_search() ? 'نتایج جست‌وجو' : 'مطالب'; ?></h1>
	<?php endif; ?>
	<?php
	if ( have_posts() ) :
		while ( have_posts() ) :
			the_post();
			?>
			<article <?php post_class( 'bq-content bq-section' ); ?>>
				<?php if ( is_singular() ) : ?>
					<h1 class="bq-page-title"><?php the_title(); ?></h1>
					<?php the_content(); ?>
				<?php else : ?>
					<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
					<?php the_excerpt(); ?>
				<?php endif; ?>
			</article>
			<?php
		endwhile;
		the_posts_pagination();
	else :
		echo '<div class="bq-empty">مطلبی پیدا نشد.</div>';
	endif;
	?>
</main>
<?php
get_footer();
