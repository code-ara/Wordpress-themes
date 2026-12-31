import type { Metadata } from "next";
import { PostForm } from "@/components/admin/post-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "افزودن نوشته" };

export default function NewPostPage() {
  return (
    <div>
      <h1 className="wp-h1 mb-4">افزودن نوشته تازه</h1>
      <PostForm
        initial={{ title: "", slug: "", excerpt: "", content: "", cover: "", author: "تحریریه آراد", status: "publish" }}
      />
    </div>
  );
}
