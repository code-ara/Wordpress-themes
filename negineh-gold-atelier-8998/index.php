<?php
/**
 * Default template.
 *
 * @package Negineh_Gold_Atelier
 */

get_header();
?>
<main class="container ng-section">
	<div class="ng-section-head"><div><span class="ng-section-label">فروشگاه و مقالات</span><h1 class="ng-section-title"><?php echo is_home() ? 'مجله و جدیدترین‌های نگین' : esc_html( get_the_archive_title() ); ?></h1></div></div>
	<?php if ( have_posts() ) : ?>
		<div class="ng-posts-grid">
			<?php while ( have_posts() ) : the_post(); ?>
				<article class="ng-post-card">
					<?php if ( has_post_thumbnail() ) { the_post_thumbnail( 'large' ); } ?>
					<div><span class="ng-badge ng-badge-gold"><?php echo esc_html( get_the_date() ); ?></span><h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2><p><?php echo esc_html( wp_trim_words( get_the_excerpt(), 26 ) ); ?></p></div>
				</article>
			<?php endwhile; ?>
		</div>
		<div style="margin-top:24px"><?php the_posts_pagination(); ?></div>
	<?php else : ?>
		<p>محتوایی پیدا نشد. از پنل وردپرس «نمایش ← راه‌اندازی نگین» را اجرا کنید.</p>
	<?php endif; ?>
</main>
<?php get_footer(); ?>
