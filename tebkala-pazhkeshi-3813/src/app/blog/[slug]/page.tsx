import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { posts, products } from "@/lib/catalog";
import { toFa } from "@/lib/format";
import ProductCard from "@/components/ProductCard";

export async function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  const related = products.slice(0, 4);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="text-[12px] text-slate-400 font-semibold"><Link href="/" className="hover:text-teal-700">خانه</Link> / <Link href="/blog" className="hover:text-teal-700">مجله</Link> / <span className="text-slate-600">{post.title}</span></div>
        <span className="inline-block mt-4 text-[11px] font-bold text-teal-700 bg-teal-50 px-3 py-1.5 rounded-full">{post.category}</span>
        <h1 className="font-black text-[24px] md:text-[32px] leading-[1.7] mt-3">{post.title}</h1>
        <p className="text-[13px] text-slate-400 mt-2">{post.author} • {post.date} • {toFa(post.readTime)} دقیقه مطالعه</p>
        <img src={post.image} alt={post.title} className="w-full aspect-[16/8] object-cover rounded-3xl mt-5" />
        <article className="bg-white rounded-3xl border border-slate-100 p-6 md:p-9 mt-4 text-[14.5px] leading-9 text-slate-600 space-y-4">
          <p><b className="text-slate-800">{post.excerpt}</b></p>
          <p>در این راهنما از مجله طب‌کالا، قدم‌به‌قدم بررسی می‌کنیم که هنگام انتخاب و خرید این گروه از تجهیزات پزشکی به چه نکاتی دقت کنید؛ از برندهای معتبر و گارانتی شرکتی گرفته تا نحوه نگهداری و خطاهای رایجی که باعث خرابی زودهنگام دستگاه می‌شود.</p>
          <div className="rounded-2xl bg-teal-50 border border-teal-100 p-5">
            <p className="font-black text-teal-900">✅ چک‌لیست سریع خرید از طب‌کالا</p>
            <ul className="mt-2 space-y-1.5 text-[13.5px] text-teal-900/80">
              <li>۱. اصالت کالا: سریال و هولوگرام گارانتی را بررسی کنید.</li>
              <li>۲. تناسب با نیاز: مدل خانگی یا بیمارستانی؟ از مشاوره رایگان ما استفاده کنید.</li>
              <li>۳. خدمات پس از فروش: تامین قطعات و تعمیرات حداقل ۵ سال.</li>
              <li>۴. قیمت منصفانه: با کد <b dir="ltr">TEBKALA10</b> ده درصد تخفیف اولین خرید بگیرید.</li>
            </ul>
          </div>
          <p>اگر مطب یا کلینیک دارید، پیشنهاد می‌کنیم قبل از خرید عمده، لیست تجهیزات را برای کارشناسان ما در واتساپ یا فرم <Link href="/contact" className="text-teal-700 font-bold underline">تماس با ما</Link> بفرستید تا در کمتر از دو ساعت پیش‌فاکتور رسمی با بهترین قیمت برایتان صادر شود.</p>
          <p>نکته مهم درباره نگهداری: دفترچه راهنمای فارسی همه دستگاه‌های طب‌کالا داخل جعبه است و ویدیوی آموزش فارسی آن را هم در صفحه محصول می‌توانید ببینید. برای کالیبراسیون سالانه فشارسنج‌ها و سرویس اکسیژن‌ساز، واحد خدمات پس از فروش ما در کنار شماست.</p>
        </article>

        <section className="mt-8">
          <h2 className="font-black text-lg mb-3">محصولات مرتبط با این مقاله</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {related.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
