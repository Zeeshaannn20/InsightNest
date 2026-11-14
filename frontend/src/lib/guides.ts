import { createClient } from "@/lib/supabase/server";

/** Latest published articles, for internal links from marketing pages. */
export async function latestGuides(limit = 3) {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("articles")
      .select("slug, title, excerpt")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);
    return data ?? [];
  } catch {
    // A database hiccup should drop the links, not break the page.
    return [];
  }
}
