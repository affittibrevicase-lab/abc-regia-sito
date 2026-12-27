import "server-only";
import { cache } from "react";
import { hasLang, SLUG, type Post } from "./blog-text";
import { serviceClient } from "./supabase/admin";
import { hasSupabase, SUPABASE_SERVICE_KEY } from "./supabase/env";
import type { Lang } from "./types";

// Articles are JSON files in the private Storage bucket "sito-blog", one file each: a table would need SQL run by hand in Supabase.
const BUCKET = "sito-blog";
const FOLDER = "posts";
const path = (slug: string) => {
  if (!SLUG.test(slug)) throw new Error("bad slug");
  return `${FOLDER}/${slug}.json`;
};
const files = () => serviceClient().storage.from(BUCKET);

async function read(slug: string): Promise<Post> {
  const { data, error } = await files().download(path(slug));
  if (error) throw error;
  return JSON.parse(await data.text()) as Post;
}

/** Every article, drafts too, newest first. For the admin panel. */
export async function readAllPosts(): Promise<Post[]> {
  if (!hasSupabase() || !SUPABASE_SERVICE_KEY) return [];
  const { data, error } = await files().list(FOLDER, { limit: 1000 });
  if (error) throw error;
  const slugs = data.map((f) => f.name.replace(/\.json$/, "")).filter((s) => SLUG.test(s));
  const posts = await Promise.all(slugs.map(read));
  return posts.sort((a, b) => b.published_on.localeCompare(a.published_on) || a.slug.localeCompare(b.slug));
}

/** Published articles of both parts of the site. If they can't be read, the rest must still open. */
const published = cache(async (): Promise<Post[]> => {
  try {
    return (await readAllPosts()).filter((p) => p.published);
  } catch (e) {
    console.error("blog", e);
    return [];
  }
});

/** The guests' blog. */
export const getPosts = async () => (await published()).filter((p) => p.section !== "proprietari");
export const getPostsIn = async (lang: Lang) => (await getPosts()).filter((p) => hasLang(p, lang));

/** Tips for owners. */
export const getOwnerPosts = async () => (await published()).filter((p) => p.section === "proprietari");
export const getOwnerPostsIn = async (lang: Lang) => (await getOwnerPosts()).filter((p) => hasLang(p, lang));

/** `create` refuses to overwrite an article that has the same address. */
export async function writePost(post: Post, create: boolean) {
  const { error } = await files().upload(path(post.slug), JSON.stringify(post), { contentType: "application/json", cacheControl: "0", upsert: !create });
  if (error) throw error;
}

export async function removePost(slug: string) {
  const { error } = await files().remove([path(slug)]);
  if (error) throw error;
}
