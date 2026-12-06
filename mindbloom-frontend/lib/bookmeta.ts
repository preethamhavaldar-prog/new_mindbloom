import type { Book, BookMeta } from "./types";

// Server-only. Looks up real cover art, links and ratings for each catalogue book.
// 1) Google Books (works without a key; set GOOGLE_BOOKS_API_KEY for a higher quota)
// 2) Open Library as a fallback
// Results are cached in memory for a day. If both fail, the UI shows its styled cover instead.
const TTL = 24 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; meta: BookMeta }>();
const EMPTY: BookMeta = { cover: null, description: null, infoLink: null, previewLink: null, pages: null, year: null, rating: null, source: null };

async function getJson(url: string, ms = 6000): Promise<any | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch { return null; }
  finally { clearTimeout(timer); }
}

const https = (url?: string) => (url ? url.replace(/^http:/, "https:").replace("&edge=curl", "") : null);
const primaryAuthor = (author: string) => author.split(/ & |, /)[0].replace(/\./g, "").trim();

async function fromGoogle(book: Book): Promise<BookMeta | null> {
  const key = process.env.GOOGLE_BOOKS_API_KEY ? `&key=${encodeURIComponent(process.env.GOOGLE_BOOKS_API_KEY)}` : "";
  const q = `intitle:${book.title}+inauthor:${primaryAuthor(book.author)}`;
  const data = await getJson(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q).replace(/%2B/g, "+")}&maxResults=3&printType=books&langRestrict=en${key}`);
  const items: any[] = data?.items ?? [];
  if (!items.length) return null;
  const wanted = book.title.toLowerCase().replace(/^the /, "");
  const hit = items.find(i => (i.volumeInfo?.title ?? "").toLowerCase().includes(wanted.slice(0, 18)) && i.volumeInfo?.imageLinks) ?? items.find(i => i.volumeInfo?.imageLinks) ?? items[0];
  const v = hit.volumeInfo ?? {};
  const links = v.imageLinks ?? {};
  return {
    cover: https(links.thumbnail || links.smallThumbnail)?.replace("zoom=1", "zoom=2") ?? null,
    description: typeof v.description === "string" ? v.description.replace(/<[^>]+>/g, "").slice(0, 600) : null,
    infoLink: https(v.infoLink) ?? null,
    previewLink: https(v.previewLink) ?? null,
    pages: typeof v.pageCount === "number" && v.pageCount > 0 ? v.pageCount : null,
    year: typeof v.publishedDate === "string" ? v.publishedDate.slice(0, 4) : null,
    rating: typeof v.averageRating === "number" ? v.averageRating : null,
    source: "google"
  };
}

async function fromOpenLibrary(book: Book): Promise<BookMeta | null> {
  const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(primaryAuthor(book.author))}&limit=1&fields=key,cover_i,first_publish_year,number_of_pages_median,ratings_average`;
  const data = await getJson(url);
  const doc = data?.docs?.[0];
  if (!doc) return null;
  return {
    cover: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : null,
    description: null,
    infoLink: doc.key ? `https://openlibrary.org${doc.key}` : null,
    previewLink: null,
    pages: doc.number_of_pages_median ?? null,
    year: doc.first_publish_year ? String(doc.first_publish_year) : null,
    rating: typeof doc.ratings_average === "number" ? Math.round(doc.ratings_average * 10) / 10 : null,
    source: "openlibrary"
  };
}

export async function metaFor(book: Book): Promise<BookMeta> {
  const hit = cache.get(book.id);
  if (hit && Date.now() - hit.at < TTL) return hit.meta;
  let meta = await fromGoogle(book);
  if (!meta || !meta.cover) {
    const ol = await fromOpenLibrary(book);
    if (ol) meta = meta ? { ...meta, cover: ol.cover, infoLink: meta.infoLink ?? ol.infoLink, pages: meta.pages ?? ol.pages, year: meta.year ?? ol.year, rating: meta.rating ?? ol.rating } : ol;
  }
  const result = meta ?? EMPTY;
  // Don't cache total failures for long, so a temporary outage heals quickly.
  cache.set(book.id, { at: result.source ? Date.now() : Date.now() - TTL + 60_000, meta: result });
  return result;
}
