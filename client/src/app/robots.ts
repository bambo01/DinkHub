import type { MetadataRoute } from "next";

// This is a testing deployment, kept out of search results by the
// `noindex, nofollow` robots meta set in app/layout.tsx. Crawling stays
// allowed on purpose: a crawler blocked by robots.txt never sees that
// noindex, and a blocked URL can still be indexed from external links.
//
// When the site goes live: remove the robots meta in layout.tsx, then
// disallow the private paths here (/admin, /checkout, /verify/, /profile,
// /bookings/, /rewards, /clubs, /reset-password, /forgot-password) and add
// `sitemap: \`${SITE_URL}/sitemap.xml\`` (see app/sitemap.ts).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
  };
}
