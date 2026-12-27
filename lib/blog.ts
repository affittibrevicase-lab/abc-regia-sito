import "server-only";
import { cache } from "react";
import { hasLang, SLUG, type Post } from "./blog-text";
import { serviceClient } from "./supabase/admin";
import { hasSupabase, SUPABASE_SERVICE_KEY } from "./supabase/env";
import type { Lang } from "./types";

// Articles are JSON files in the private Storage bucket "sito-blog", one file each: a table would need SQL run by hand in Supabase.
const BUCKET = "sito-blog";
// Guests' articles and tips for owners lie apart, so that a version of the site without the owner part never shows the tips to guests.
const FOLDERS = { guests: "posts", owners: "consigli" };
const folderOf = (p: Pick<Post, "section">) => (p.section === "proprietari" ? FOLDERS.owners : FOLDERS.guests);
const path = (folder: string, slug: string) => {
  if (!SLUG.test(slug)) throw new Error("bad slug");
  return `${folder}/${slug}.json`;
};
const files = () => serviceClient().storage.from(BUCKET);

async function read(folder: string, slug: string): Promise<Post> {
  const { data, error } = await files().download(path(folder, slug));
  if (error) throw error;
  return JSON.parse(await data.text()) as Post;
}

/** Every article, drafts too, newest first. For the admin panel. */
export async function readAllPosts(): Promise<Post[]> {
  if (!hasSupabase() || !SUPABASE_SERVICE_KEY) return [];
  const lists = await Promise.all(
    Object.values(FOLDERS).map(async (folder) => {
      const { data, error } = await files().list(folder, { limit: 1000 });
      if (error) throw error;
      const slugs = data.map((f) => f.name.replace(/\.json$/, "")).filter((s) => SLUG.test(s));
      return Promise.all(slugs.map((s) => read(folder, s)));
    }),
  );
  const posts = lists.flat();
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
  const folder = folderOf(post);
  const other = folder === FOLDERS.owners ? FOLDERS.guests : FOLDERS.owners;
  if (create && (await files().exists(path(other, post.slug))).data) throw new Error("an article with this address already exists");
  const { error } = await files().upload(path(folder, post.slug), JSON.stringify(post), { contentType: "application/json", cacheControl: "0", upsert: !create });
  if (error) throw error;
  if (create) return;
  // The article may have moved from one part of the site to the other.
  const { error: e2 } = await files().remove([path(other, post.slug)]);
  if (e2) throw e2;
}

export async function removePost(slug: string) {
  const { error } = await files().remove(Object.values(FOLDERS).map((f) => path(f, slug)));
  if (error) throw error;
}
