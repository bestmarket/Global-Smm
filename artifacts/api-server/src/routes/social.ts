import { Router } from "express";

const router = Router();

const PLATFORM_URLS: Record<string, (u: string) => string> = {
  instagram: (u) => `https://www.instagram.com/${u}/`,
  youtube: (u) => `https://www.youtube.com/@${u}`,
  tiktok: (u) => `https://www.tiktok.com/@${u}`,
  twitter: (u) => `https://twitter.com/${u}`,
  x: (u) => `https://x.com/${u}`,
  facebook: (u) => `https://www.facebook.com/${u}`,
  linkedin: (u) => `https://www.linkedin.com/in/${u}`,
  pinterest: (u) => `https://www.pinterest.com/${u}`,
  snapchat: (u) => `https://www.snapchat.com/add/${u}`,
};

function extractMeta(html: string, prop: string): string | null {
  const patterns = [
    new RegExp(`<meta[^>]+property="${prop}"[^>]+content="([^"]*)"`, "i"),
    new RegExp(`<meta[^>]+content="([^"]*)"[^>]+property="${prop}"`, "i"),
    new RegExp(`<meta[^>]+name="${prop}"[^>]+content="([^"]*)"`, "i"),
    new RegExp(`<meta[^>]+content="([^"]*)"[^>]+name="${prop}"`, "i"),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return m[1].trim();
  }
  return null;
}

function extractTitle(html: string): string | null {
  const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return m?.[1]?.trim() ?? null;
}

function parseFollowerCount(text: string | null): number | null {
  if (!text) return null;
  const m = text.match(/([\d,.]+)\s*(?:K|M|B)?\s*(?:Followers|followers|Subscribers|subscribers)/i);
  if (!m) return null;
  const raw = parseFloat(m[1].replace(/,/g, ""));
  const suffix = text.charAt(text.indexOf(m[1]) + m[1].length);
  if (/M/i.test(suffix)) return Math.round(raw * 1_000_000);
  if (/K/i.test(suffix)) return Math.round(raw * 1_000);
  if (/B/i.test(suffix)) return Math.round(raw * 1_000_000_000);
  return Math.round(raw);
}

router.get("/social/profile", async (req, res): Promise<void> => {
  const { platform, username } = req.query as { platform?: string; username?: string };

  if (!platform || !username) {
    res.status(400).json({ error: "platform and username are required" });
    return;
  }

  const clean = username.replace(/^@/, "").trim();
  const urlFn = PLATFORM_URLS[platform.toLowerCase()];

  if (!urlFn) {
    res.json({ platform, username: clean, found: false, displayName: null, bio: null, profilePic: null, followerCount: null, followingCount: null, postCount: null, verified: false });
    return;
  }

  const url = urlFn(clean);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    clearTimeout(timeout);

    if (!response.ok) {
      res.json({ platform, username: clean, found: false, displayName: null, bio: null, profilePic: null, followerCount: null, followingCount: null, postCount: null, verified: false });
      return;
    }

    const html = await response.text();

    const ogTitle = extractMeta(html, "og:title") ?? extractTitle(html);
    const ogDesc = extractMeta(html, "og:description");
    const ogImage = extractMeta(html, "og:image");
    const twitterTitle = extractMeta(html, "twitter:title");
    const twitterDesc = extractMeta(html, "twitter:description");

    const displayName = (ogTitle ?? twitterTitle ?? clean)
      .replace(/\s*[@|•·–-]\s*.*$/, "")
      .replace(/\s+on\s+(Instagram|YouTube|TikTok|Twitter|X|Facebook).*/i, "")
      .trim() || clean;

    const bio = ogDesc ?? twitterDesc ?? null;
    const profilePic = ogImage ?? null;
    const followerCount = parseFollowerCount(ogDesc) ?? parseFollowerCount(twitterDesc);

    const verified = /verified|✓|✔/i.test(html.slice(0, 5000));

    res.json({
      platform,
      username: clean,
      found: true,
      displayName,
      bio,
      profilePic,
      followerCount,
      followingCount: null,
      postCount: null,
      verified,
    });
  } catch {
    res.json({ platform, username: clean, found: false, displayName: null, bio: null, profilePic: null, followerCount: null, followingCount: null, postCount: null, verified: false });
  }
});

export default router;
