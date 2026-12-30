<?php
get_header();
?>
<div class="shell page-body narrow">
	<h1><?php echo esc_html( is_search() ? 'نتیجه‌ی «' . get_search_query( false ) . '»' : ( is_archive() ? wp_strip_all_tags( get_the_archive_title() ) : 'نوشته‌ها' ) ); ?></h1>
	<?php if ( have_posts() ) : ?>
		<?php
		while ( have_posts() ) :
			the_post();
			?>
			<article <?php post_class( 'post-row' ); ?>>
				<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
				<?php the_excerpt(); ?>
			</article>
		<?php endwhile; ?>
		<?php the_posts_pagination( array( 'prev_text' => 'قبلی', 'next_text' => 'بعدی' ) ); ?>
	<?php else : ?>
		<p>چیزی پیدا نشد. عبارت کوتاه‌تری را جستجو کنید.</p>
	<?php endif; ?>
</div>
<?php
get_footer();
