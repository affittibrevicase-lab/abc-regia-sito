import Link from "next/link";
import { PostForm } from "@/components/admin/PostForm";
import { adminListings } from "@/lib/admin-data";
import { todayRome } from "@/lib/dates";

export default async function NewPost() {
  const listings = await adminListings();
  return (
    <div className="space-y-4">
      <Link href="/admin/blog" className="inline-flex min-h-11 items-center text-sm text-brand">← Blog</Link>
      <h1 className="text-2xl font-semibold">Nuovo articolo</h1>
      <PostForm post={null} today={todayRome()} photos={listings.flatMap((l) => l.photos.map((p) => p.url))} />
    </div>
  );
}
