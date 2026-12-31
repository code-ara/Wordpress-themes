export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      const { seedDatabase } = await import("@/db/seed");
      const result = await seedDatabase();
      if (result.seeded) {
        // eslint-disable-next-line no-console
        console.log(`[seed] inserted ${result.products} products`);
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn("[seed] skipped:", (error as Error).message);
    }
  }
}
