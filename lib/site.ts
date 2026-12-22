// Public address of the site. On Netlify, URL is set automatically (https://abc-regia-sito.netlify.app).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000").replace(/\/$/, "");
