<?php
/**
 * Page template.
 *
 * @package Negineh_Gold_Atelier
 */

get_header();
?>
<main class="container ng-section">
	<?php while ( have_posts() ) : the_post(); ?>
		<div class="ng-layout">
			<div class="ng-widget ng-page-content">
				<h1 class="ng-section-title" style="margin-bottom:18px"><?php the_title(); ?></h1>
				<?php if ( has_post_thumbnail() ) { the_post_thumbnail( 'large', array( 'style' => 'border-radius:14px;margin-bottom:18px' ) ); } ?>
				<div><?php the_content(); ?></div>
				<?php wp_link_pages(); ?>
			</div>
			<aside class="ng-sidebar">
				<?php echo ng_render_gold_rates_card(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php if ( is_active_sidebar( 'ng-shop-sidebar' ) ) { dynamic_sidebar( 'ng-shop-sidebar' ); } ?>
			</aside>
		</div>
	<?php endwhile; ?>
</main>
<?php get_footer(); ?>
