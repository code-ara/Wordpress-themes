import { sql } from "drizzle-orm";

import { db } from "@/db";
import { categories, coupons, orders, posts, products, reviews } from "@/db/schema";
import { categorySeeds, couponSeeds, postSeeds, productSeeds, reviewsFor } from "@/lib/catalog";

let seedingPromise: Promise<void> | null = null;

export function ensureSeeded(): Promise<void> {
  if (!seedingPromise) {
    seedingPromise = runSeed().catch((error) => {
      seedingPromise = null;
      throw error;
    });
  }
  return seedingPromise;
}

async function runSeed() {
  // چند ورکرِ `next build` می‌توانند هم‌زمان seed را اجرا کنند؛ قفل مشورتیِ تراکنشی
  // باعث می‌شود فقط یکی داده‌ها را وارد کند و بقیه بعد از آن سریع رد شوند.
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(748219301)`);

  const [{ count }] = await tx
    .select({ count: sql<number>`count(*)::int` })
    .from(products);

  if (count > 0) return;

  for (const category of categorySeeds) {
    await tx.insert(categories).values(category);
  }

  for (const seed of productSeeds) {
    const avg = seed.reviewCount ? seed.rating / seed.reviewCount : 0;
    const { rating: _ratingSum, ...rest } = seed;
    await tx.insert(products).values({
      ...rest,
      ratingSum: seed.rating,
      rating: Math.round(avg * 10),
    });
  }

  const reviewRows = productSeeds.flatMap((seed, index) =>
    reviewsFor(index, seed.slug, seed.reviewCount),
  );
  if (reviewRows.length) {
    await tx.insert(reviews).values(reviewRows);
  }

  for (const coupon of couponSeeds) {
    await tx.insert(coupons).values(coupon);
  }

  for (const post of postSeeds) {
    await tx.insert(posts).values(post);
  }

  const seeded = await tx.select().from(products).limit(productSeeds.length);
  const bySlug = new Map(seeded.map((row) => [row.slug, row]));

  const sampleOrders = [
    {
      code: "RJN-10482",
      customerName: "مریم احمدی",
      phone: "09121234567",
      email: "maryam@example.com",
      province: "تهران",
      city: "تهران",
      address: "خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۴",
      postalCode: "1435867910",
      paymentMethod: "online",
      status: "delivered" as const,
      slugs: ["vitamin-c-brightening-serum", "matte-liquid-lipstick"],
      createdAt: new Date(Date.now() - 86400000 * 9),
    },
    {
      code: "RJN-10497",
      customerName: "نگار رضایی",
      phone: "09357654321",
      email: "negar@example.com",
      province: "اصفهان",
      city: "اصفهان",
      address: "بلوار کشاورز، خیابان شریعتی، مجتمع گلستان، واحد ۸",
      postalCode: "8145678910",
      paymentMethod: "cod",
      status: "shipped" as const,
      slugs: ["nude-eyeshadow-palette-18", "waterproof-volume-mascara", "rose-peony-body-splash"],
      createdAt: new Date(Date.now() - 86400000 * 3),
    },
    {
      code: "RJN-10512",
      customerName: "سارا کریمی",
      phone: "09911122233",
      email: "sara@example.com",
      province: "خراسان رضوی",
      city: "مشهد",
      address: "بلوار وکیل‌آباد، نبش کوچه ۱۸، پلاک ۵",
      paymentMethod: "online",
      status: "processing" as const,
      slugs: ["golden-night-eau-de-parfum"],
      createdAt: new Date(Date.now() - 86400000 * 1),
    },
  ];

  for (const order of sampleOrders) {
    const items = order.slugs
      .map((slug) => bySlug.get(slug))
      .filter((row): row is NonNullable<typeof row> => Boolean(row))
      .map((row) => ({
        productId: row.id,
        slug: row.slug,
        name: row.name,
        brand: row.brand,
        price: row.price,
        qty: 1,
        image: row.images[0] ?? "",
      }));

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal >= 1500000 ? 0 : 69000;

    await tx.insert(orders).values({
      code: order.code,
      customerName: order.customerName,
      phone: order.phone,
      email: order.email,
      province: order.province,
      city: order.city,
      address: order.address,
      postalCode: order.postalCode,
      note: null,
      paymentMethod: order.paymentMethod,
      items,
      subtotal,
      discount: 0,
      shipping,
      total: subtotal + shipping,
      status: order.status,
      createdAt: order.createdAt,
    });
  }
  });
}
