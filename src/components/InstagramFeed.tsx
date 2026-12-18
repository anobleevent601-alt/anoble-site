import { INSTAGRAM_HANDLE, SITE } from "@/config/site";

type Post = { id: string; href: string; img: string; alt: string; video: boolean };

/**
 * Latest Instagram posts, refreshed hourly. Instagram doesn't allow reading a
 * feed without a token, so INSTAGRAM_FEED_URL points at a JSON feed from a
 * feed service (Behold.so, free for one account; it handles the token
 * refresh). With no feed set, it shows tiles that link to the profile.
 */
async function getPosts(limit: number): Promise<Post[]> {
  const url = process.env.INSTAGRAM_FEED_URL;
  if (!url) return [];
  try {
    const r = await fetch(url, { next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const j = await r.json();
    const raw: Record<string, unknown>[] = Array.isArray(j) ? j : (j.posts ?? j.data ?? []);
    return raw
      .map((p) => {
        const sizes = p.sizes as { medium?: { mediaUrl?: string } } | undefined;
        const type = String(p.mediaType ?? p.media_type ?? "");
        const img = sizes?.medium?.mediaUrl ?? (type === "VIDEO" ? p.thumbnailUrl ?? p.thumbnail_url : p.mediaUrl ?? p.media_url);
        return {
          id: String(p.id ?? p.permalink),
          href: String(p.permalink ?? SITE.social.instagram),
          img: String(img ?? ""),
          alt: String(p.prunedCaption ?? p.caption ?? "Instagram post").slice(0, 140),
          video: type === "VIDEO",
        };
      })
      .filter((p) => p.img)
      .slice(0, limit);
  } catch {
    return [];
  }
}

export async function InstagramFeed({ limit = 12 }: { limit?: number }) {
  const posts = await getPosts(limit);
  return (
    <section className="stack" style={{ ["--gap" as string]: "24px" }} aria-labelledby="ig-h">
      <div className="row between end" style={{ gap: 16 }}>
        <h2 id="ig-h" className="h h--l">
          Fresh from <span className="acc">Instagram</span>
        </h2>
        <a href={SITE.social.instagram} rel="noopener" className="btn btn--line">
          Follow @{INSTAGRAM_HANDLE} ↗
        </a>
      </div>
      <div className="ig-grid">
        {posts.length
          ? posts.map((p) => (
              <a key={p.id} href={p.href} rel="noopener" className="ig-tile">
                <img src={p.img} alt={p.alt} loading="lazy" />
                {p.video && <span className="ig-tile__badge">Reel</span>}
              </a>
            ))
          : Array.from({ length: limit }, (_, i) => (
              <a key={i} href={SITE.social.instagram} rel="noopener" className="ig-tile ig-tile--ph" aria-label={`@${INSTAGRAM_HANDLE} on Instagram`}>
                <span>Instagram post</span>
              </a>
            ))}
      </div>
    </section>
  );
}
