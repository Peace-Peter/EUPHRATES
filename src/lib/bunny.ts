import "server-only";
import { createHash } from "crypto";

// Signed Bunny Stream embed URL. Turn on "Token authentication" for the video library
// so videos only play through links your server generates for enrolled students.
export function bunnyEmbedUrl(videoId: string, ttlSeconds = 60 * 60 * 4) {
  const lib = process.env.BUNNY_LIBRARY_ID;
  const key = process.env.BUNNY_TOKEN_KEY;
  if (!lib) return null;
  const base = `https://iframe.mediadelivery.net/embed/${lib}/${videoId}`;
  if (!key) return `${base}?preload=true`;
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const token = createHash("sha256").update(key + videoId + expires).digest("hex");
  return `${base}?token=${token}&expires=${expires}&preload=true`;
}
