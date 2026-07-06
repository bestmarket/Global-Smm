import { db } from "@workspace/db";
import { platformsTable, categoriesTable, offersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

async function main() {
  console.log("🌱 Seeding offers, categories, and providers…");

  const platforms = await db.select().from(platformsTable);
  const platformMap = Object.fromEntries(platforms.map(p => [p.slug, p.id]));

  // ─── CATEGORIES ──────────────────────────────────────────────
  type CatDef = { platformSlug: string; name: string; slug: string };
  const categoryDefs: CatDef[] = [
    // Instagram
    { platformSlug: "instagram", name: "Followers", slug: "instagram-followers" },
    { platformSlug: "instagram", name: "Likes", slug: "instagram-likes" },
    { platformSlug: "instagram", name: "Views", slug: "instagram-views" },
    { platformSlug: "instagram", name: "Comments", slug: "instagram-comments" },
    { platformSlug: "instagram", name: "Story Views", slug: "instagram-story-views" },
    { platformSlug: "instagram", name: "Reels Views", slug: "instagram-reels-views" },
    { platformSlug: "instagram", name: "Saves", slug: "instagram-saves" },
    { platformSlug: "instagram", name: "Live Views", slug: "instagram-live-views" },
    { platformSlug: "instagram", name: "Mentions & Tags", slug: "instagram-mentions" },
    // YouTube
    { platformSlug: "youtube", name: "Subscribers", slug: "youtube-subscribers" },
    { platformSlug: "youtube", name: "Views", slug: "youtube-views" },
    { platformSlug: "youtube", name: "Likes", slug: "youtube-likes" },
    { platformSlug: "youtube", name: "Watch Hours", slug: "youtube-watch-hours" },
    { platformSlug: "youtube", name: "Comments", slug: "youtube-comments" },
    { platformSlug: "youtube", name: "Shorts Views", slug: "youtube-shorts-views" },
    { platformSlug: "youtube", name: "Live Stream Viewers", slug: "youtube-live-viewers" },
    { platformSlug: "youtube", name: "Community Post Likes", slug: "youtube-community-likes" },
    // TikTok
    { platformSlug: "tiktok", name: "Followers", slug: "tiktok-followers" },
    { platformSlug: "tiktok", name: "Views", slug: "tiktok-views" },
    { platformSlug: "tiktok", name: "Likes", slug: "tiktok-likes" },
    { platformSlug: "tiktok", name: "Comments", slug: "tiktok-comments" },
    { platformSlug: "tiktok", name: "Shares", slug: "tiktok-shares" },
    { platformSlug: "tiktok", name: "Saves", slug: "tiktok-saves" },
    { platformSlug: "tiktok", name: "Live Views", slug: "tiktok-live-views" },
    // Twitter / X
    { platformSlug: "twitter", name: "Followers", slug: "twitter-followers" },
    { platformSlug: "twitter", name: "Likes", slug: "twitter-likes" },
    { platformSlug: "twitter", name: "Retweets", slug: "twitter-retweets" },
    { platformSlug: "twitter", name: "Impressions", slug: "twitter-impressions" },
    { platformSlug: "twitter", name: "Bookmarks", slug: "twitter-bookmarks" },
    { platformSlug: "twitter", name: "Spaces Listeners", slug: "twitter-spaces-listeners" },
    // Facebook
    { platformSlug: "facebook", name: "Page Followers", slug: "facebook-followers" },
    { platformSlug: "facebook", name: "Post Likes", slug: "facebook-likes" },
    { platformSlug: "facebook", name: "Video Views", slug: "facebook-video-views" },
    { platformSlug: "facebook", name: "Page Reviews", slug: "facebook-reviews" },
    { platformSlug: "facebook", name: "Group Members", slug: "facebook-group-members" },
    { platformSlug: "facebook", name: "Story Views", slug: "facebook-story-views" },
  ];

  const categoryMap: Record<string, number> = {};

  for (const cat of categoryDefs) {
    const pid = platformMap[cat.platformSlug];
    if (!pid) continue;
    const existing = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, cat.slug));
    if (existing.length > 0) {
      categoryMap[cat.slug] = existing[0].id;
      continue;
    }
    const [ins] = await db.insert(categoriesTable).values({ platformId: pid, name: cat.name, slug: cat.slug }).returning();
    categoryMap[cat.slug] = ins.id;
    console.log(`  ✔ Category: ${cat.name}`);
  }

  // ─── OFFERS ──────────────────────────────────────────────────
  type OfferDef = {
    catSlug: string;
    title: string;
    description: string;
    minQty: number;
    maxQty: number;
    wholesalePerK: number;
    retailPerK: number;
    features: string[];
  };

  const offerDefs: OfferDef[] = [
    // ── Instagram Followers ──
    {
      catSlug: "instagram-followers",
      title: "Instagram Followers — Fast Delivery",
      description: "High-quality followers delivered gradually for a natural growth pattern. Works on public accounts.",
      minQty: 100, maxQty: 50000, wholesalePerK: 1.20, retailPerK: 2.99,
      features: ["Instant start within 60 seconds", "No password required", "Works on public accounts", "30-day retention guarantee", "Drip-feed delivery available"],
    },
    {
      catSlug: "instagram-followers",
      title: "Instagram Followers — Premium Real",
      description: "Real active Instagram users with posts and profile pictures. Highest quality, highest retention.",
      minQty: 100, maxQty: 10000, wholesalePerK: 4.00, retailPerK: 8.99,
      features: ["Real users with full profiles", "95%+ 30-day retention", "Gradual natural delivery", "No bots, no fake accounts", "Safe for brand accounts"],
    },
    {
      catSlug: "instagram-followers",
      title: "Instagram Followers — Super Cheap",
      description: "Budget-friendly followers for fast social proof boost. Great for new accounts launching.",
      minQty: 500, maxQty: 100000, wholesalePerK: 0.40, retailPerK: 0.99,
      features: ["Lowest price guaranteed", "Starts within 5 minutes", "Up to 100K in one order", "Bulk discounts available"],
    },
    {
      catSlug: "instagram-followers",
      title: "Instagram Followers — Female USA",
      description: "Targeted female followers from United States. Perfect for beauty, fashion, and lifestyle brands.",
      minQty: 100, maxQty: 5000, wholesalePerK: 6.00, retailPerK: 14.99,
      features: ["USA-based female accounts", "Beauty & fashion niche", "High engagement potential", "Real profile pictures", "Slow natural delivery"],
    },
    // ── Instagram Likes ──
    {
      catSlug: "instagram-likes",
      title: "Instagram Post Likes — Instant",
      description: "Boost any Instagram post with fast, high-quality likes. Just provide the post URL.",
      minQty: 50, maxQty: 50000, wholesalePerK: 0.30, retailPerK: 0.79,
      features: ["Works on any public post", "Starts in under 60 seconds", "Mix of accounts", "Refill guarantee", "No password needed"],
    },
    {
      catSlug: "instagram-likes",
      title: "Instagram Post Likes — Real & Targeted",
      description: "Real likes from engaged Instagram users in your niche. High retention, high quality.",
      minQty: 50, maxQty: 10000, wholesalePerK: 1.50, retailPerK: 3.99,
      features: ["Real active users", "Niche-targeted available", "High retention (90%+)", "Gradual delivery", "100% safe"],
    },
    {
      catSlug: "instagram-likes",
      title: "Instagram Reel Likes — Viral Boost",
      description: "Accelerate your Reel's reach on the Explore page with a burst of quality likes.",
      minQty: 100, maxQty: 30000, wholesalePerK: 0.50, retailPerK: 1.49,
      features: ["Boosts Explore page visibility", "Works on Reels & carousels", "Fast delivery burst", "Safe delivery method"],
    },
    // ── Instagram Views ──
    {
      catSlug: "instagram-views",
      title: "Instagram Video Views — High Speed",
      description: "Massive video view counts for any Instagram video post. Boosts algorithmic reach.",
      minQty: 500, maxQty: 1000000, wholesalePerK: 0.05, retailPerK: 0.15,
      features: ["Supports videos up to 60 min", "Up to 1M views per order", "Instant delivery", "Algorithm boost", "Retention views available"],
    },
    {
      catSlug: "instagram-views",
      title: "Instagram Reel Views — Viral Push",
      description: "Push your Reels to the For You feed with a strategic views boost.",
      minQty: 1000, maxQty: 500000, wholesalePerK: 0.08, retailPerK: 0.25,
      features: ["Targeted to For You feed", "60-second start", "High completion rate", "Pairs well with likes"],
    },
    // ── Instagram Story Views ──
    {
      catSlug: "instagram-story-views",
      title: "Instagram Story Views",
      description: "Get your Stories seen by more people. Supports active stories on public profiles.",
      minQty: 100, maxQty: 50000, wholesalePerK: 0.12, retailPerK: 0.39,
      features: ["Instant delivery", "Works on active stories", "Bulk orders supported", "No password needed"],
    },
    // ── Instagram Reels Views ──
    {
      catSlug: "instagram-reels-views",
      title: "Instagram Reels Views — Mega Boost",
      description: "Massive views boost for Instagram Reels. Drive the algorithm to push your content wider.",
      minQty: 1000, maxQty: 2000000, wholesalePerK: 0.06, retailPerK: 0.19,
      features: ["Up to 2M views", "Algorithmic push effect", "Real-looking viewer mix", "Instant start"],
    },
    // ── Instagram Saves ──
    {
      catSlug: "instagram-saves",
      title: "Instagram Post Saves — Engagement Boost",
      description: "Saves are the highest-weighted signal for Instagram's algorithm. Get more saves to expand reach.",
      minQty: 50, maxQty: 10000, wholesalePerK: 2.00, retailPerK: 4.99,
      features: ["Highest-value engagement signal", "Boosts organic reach significantly", "Natural delivery", "Works on posts & Reels"],
    },
    // ── Instagram Comments ──
    {
      catSlug: "instagram-comments",
      title: "Instagram Random Comments",
      description: "Add generic positive comments to any Instagram post to boost engagement rate.",
      minQty: 10, maxQty: 500, wholesalePerK: 8.00, retailPerK: 19.99,
      features: ["Positive comments only", "Diverse account mix", "Natural delivery timing"],
    },
    {
      catSlug: "instagram-comments",
      title: "Instagram Custom Comments",
      description: "Provide your own comment text. We post them from different real-looking accounts.",
      minQty: 10, maxQty: 200, wholesalePerK: 16.00, retailPerK: 39.99,
      features: ["Your custom text", "Real-looking accounts", "Spaced delivery", "Best for campaigns"],
    },

    // ── Instagram Live Views ──
    {
      catSlug: "instagram-live-views",
      title: "Instagram Live Viewers — Real-Time Boost",
      description: "Boost your live stream's viewer count in real time to attract organic viewers and social proof.",
      minQty: 50, maxQty: 5000, wholesalePerK: 8.00, retailPerK: 19.99,
      features: ["Joins within 1–2 minutes of going live", "Boosts live discovery ranking", "Stable viewer count", "Safe delivery method"],
    },
    // ── Instagram Mentions & Tags ──
    {
      catSlug: "instagram-mentions",
      title: "Instagram Mentions & Tags Package",
      description: "Get your brand or profile mentioned and tagged by other accounts to expand organic discovery.",
      minQty: 10, maxQty: 500, wholesalePerK: 10.00, retailPerK: 24.99,
      features: ["Real account mentions", "Expands discoverability", "Great for brand awareness", "Natural pacing delivery"],
    },

    // ── YouTube Subscribers ──
    {
      catSlug: "youtube-subscribers",
      title: "YouTube Subscribers — Fast Growth",
      description: "Grow your channel's subscriber count quickly. Helps reach monetization thresholds faster.",
      minQty: 100, maxQty: 50000, wholesalePerK: 3.50, retailPerK: 7.99,
      features: ["Gradual delivery for safety", "No password required", "Channel URL only needed", "30-day refill guarantee", "Safe for monetized channels"],
    },
    {
      catSlug: "youtube-subscribers",
      title: "YouTube Subscribers — Real & Active",
      description: "Real YouTube users who subscribe and occasionally watch. High retention for serious creators.",
      minQty: 100, maxQty: 5000, wholesalePerK: 9.00, retailPerK: 19.99,
      features: ["Active YouTube users", "Occasional view activity", "90%+ retention", "Slow natural drip", "Monetization safe"],
    },
    {
      catSlug: "youtube-subscribers",
      title: "YouTube Subscribers — Budget Package",
      description: "Affordable subscriber boost to quickly establish social proof on new channels.",
      minQty: 100, maxQty: 100000, wholesalePerK: 1.00, retailPerK: 2.49,
      features: ["Best price per subscriber", "Fast delivery", "Great for new channels", "Up to 100K bulk"],
    },
    // ── YouTube Views ──
    {
      catSlug: "youtube-views",
      title: "YouTube Video Views — High Retention",
      description: "Watch views that count towards monetization. High average view duration for algorithm boost.",
      minQty: 500, maxQty: 1000000, wholesalePerK: 0.80, retailPerK: 1.99,
      features: ["60–70% average retention", "Counts for monetization", "AdSense safe", "Gradual delivery", "Works on any video"],
    },
    {
      catSlug: "youtube-views",
      title: "YouTube Views — Fast Cheap",
      description: "Budget views to push view counts up quickly. Ideal for social proof and discovery.",
      minQty: 1000, maxQty: 5000000, wholesalePerK: 0.10, retailPerK: 0.29,
      features: ["Lowest price", "Starts instantly", "Up to 5M per video", "Bulk orders welcome"],
    },
    // ── YouTube Watch Hours ──
    {
      catSlug: "youtube-watch-hours",
      title: "YouTube Watch Hours — Monetization Package",
      description: "Targeted watch hours toward the 4,000-hour YPP threshold. Safe, real-retention views.",
      minQty: 500, maxQty: 5000, wholesalePerK: 12.00, retailPerK: 24.99,
      features: ["Counts toward YPP 4K hours", "60–70% watch duration", "AdSense compliant", "Progress tracking", "30-day delivery guarantee"],
    },
    // ── YouTube Likes ──
    {
      catSlug: "youtube-likes",
      title: "YouTube Video Likes",
      description: "Real likes on any YouTube video. Improves social proof and boosts video in search rankings.",
      minQty: 50, maxQty: 50000, wholesalePerK: 1.50, retailPerK: 3.99,
      features: ["Works on any video", "Real-looking accounts", "Drip delivery available", "Algorithm boost"],
    },
    // ── YouTube Shorts Views ──
    {
      catSlug: "youtube-shorts-views",
      title: "YouTube Shorts Views — Viral Boost",
      description: "Massive views for YouTube Shorts to trigger the algorithm recommendation engine.",
      minQty: 5000, maxQty: 5000000, wholesalePerK: 0.05, retailPerK: 0.15,
      features: ["Up to 5M views", "Counts toward Shorts milestones", "Instant delivery", "Best for trending content"],
    },

    // ── YouTube Live Stream Viewers ──
    {
      catSlug: "youtube-live-viewers",
      title: "YouTube Live Stream Viewers",
      description: "Boost concurrent viewers on your live stream to improve visibility and attract organic audience.",
      minQty: 20, maxQty: 2000, wholesalePerK: 15.00, retailPerK: 34.99,
      features: ["Joins within minutes of going live", "Stable concurrent viewer count", "Boosts live search ranking", "Custom duration available"],
    },
    // ── YouTube Community Post Likes ──
    {
      catSlug: "youtube-community-likes",
      title: "YouTube Community Post Likes",
      description: "Boost engagement on your YouTube Community tab posts, polls, and images.",
      minQty: 50, maxQty: 20000, wholesalePerK: 1.20, retailPerK: 2.99,
      features: ["Works on polls, images & text posts", "Fast delivery", "Boosts channel engagement rate"],
    },

    // ── TikTok Followers ──
    {
      catSlug: "tiktok-followers",
      title: "TikTok Followers — Fast Delivery",
      description: "Grow your TikTok following quickly. Helps boost FYP distribution for new videos.",
      minQty: 100, maxQty: 100000, wholesalePerK: 1.00, retailPerK: 2.49,
      features: ["Instant start", "Public accounts only", "FYP distribution boost", "30-day refill policy"],
    },
    {
      catSlug: "tiktok-followers",
      title: "TikTok Followers — Real & Engaged",
      description: "Real TikTok users who enjoy content. Higher retention and potential for actual engagement.",
      minQty: 100, maxQty: 10000, wholesalePerK: 4.00, retailPerK: 9.99,
      features: ["Real active TikTok accounts", "Higher engagement potential", "85%+ retention", "Drip-feed delivery"],
    },
    {
      catSlug: "tiktok-followers",
      title: "TikTok Followers — Cheap Bulk",
      description: "Massive follower counts at the lowest price. Perfect for establishing authority quickly.",
      minQty: 500, maxQty: 500000, wholesalePerK: 0.30, retailPerK: 0.79,
      features: ["Lowest price on the market", "Up to 500K per order", "Fast processing", "Great for new accounts"],
    },
    // ── TikTok Views ──
    {
      catSlug: "tiktok-views",
      title: "TikTok Video Views — FYP Booster",
      description: "Views that signal engagement to TikTok's algorithm, pushing your videos to the For You Page.",
      minQty: 1000, maxQty: 10000000, wholesalePerK: 0.03, retailPerK: 0.09,
      features: ["Up to 10M views per video", "FYP algorithm signal", "60-second start", "Watch time included"],
    },
    // ── TikTok Likes ──
    {
      catSlug: "tiktok-likes",
      title: "TikTok Video Likes",
      description: "High-quality likes on any TikTok video. Boosts engagement rate and algorithmic distribution.",
      minQty: 100, maxQty: 100000, wholesalePerK: 0.40, retailPerK: 0.99,
      features: ["Any public video", "Instant delivery", "Safe delivery method", "High quality accounts"],
    },
    // ── TikTok Shares ──
    {
      catSlug: "tiktok-shares",
      title: "TikTok Video Shares",
      description: "Shares are the most powerful virality signal on TikTok. Trigger chain reactions with a shares boost.",
      minQty: 50, maxQty: 10000, wholesalePerK: 5.00, retailPerK: 12.99,
      features: ["Highest virality signal", "Algorithm multiplier effect", "Natural pacing delivery", "Best for trending videos"],
    },

    // ── TikTok Saves ──
    {
      catSlug: "tiktok-saves",
      title: "TikTok Video Saves",
      description: "Saves signal high-value content to TikTok's algorithm, boosting long-term video distribution.",
      minQty: 50, maxQty: 50000, wholesalePerK: 0.80, retailPerK: 1.99,
      features: ["Strong algorithm signal", "Boosts long-term reach", "Safe delivery method", "Any public video"],
    },
    // ── TikTok Live Views ──
    {
      catSlug: "tiktok-live-views",
      title: "TikTok Live Viewers",
      description: "Boost your TikTok LIVE viewer count to climb the live discovery feed and attract real viewers.",
      minQty: 50, maxQty: 10000, wholesalePerK: 6.00, retailPerK: 14.99,
      features: ["Joins within 1–2 minutes", "Boosts live discovery ranking", "Stable concurrent count", "Flexible duration"],
    },

    // ── Twitter Followers ──
    {
      catSlug: "twitter-followers",
      title: "Twitter/X Followers — Fast",
      description: "Grow your Twitter/X following quickly to build authority and increase tweet impressions.",
      minQty: 100, maxQty: 50000, wholesalePerK: 2.00, retailPerK: 4.99,
      features: ["Instant delivery start", "Mixed profile accounts", "30-day refill guarantee", "Public accounts only"],
    },
    {
      catSlug: "twitter-followers",
      title: "Twitter/X Followers — Real Active Users",
      description: "Active Twitter users who engage with content. Higher credibility for blue-tick applications.",
      minQty: 100, maxQty: 10000, wholesalePerK: 6.00, retailPerK: 14.99,
      features: ["Real active Twitter users", "High retention (85%+)", "Gradual natural delivery", "Credibility boost"],
    },
    // ── Twitter Likes ──
    {
      catSlug: "twitter-likes",
      title: "Twitter/X Post Likes",
      description: "Boost any tweet's like count. Increases post visibility in followers' feeds.",
      minQty: 50, maxQty: 50000, wholesalePerK: 0.60, retailPerK: 1.49,
      features: ["Works on any tweet", "Instant delivery", "Diverse account mix", "Retweet option available"],
    },
    // ── Twitter Retweets ──
    {
      catSlug: "twitter-retweets",
      title: "Twitter/X Retweets",
      description: "Retweets expand your tweet's reach significantly. Great for viral content campaigns.",
      minQty: 20, maxQty: 10000, wholesalePerK: 3.00, retailPerK: 7.99,
      features: ["Multiplies organic reach", "Works on any tweet", "Gradual natural delivery", "Safe for verified accounts"],
    },
    // ── Twitter Impressions ──
    {
      catSlug: "twitter-impressions",
      title: "Twitter/X Tweet Impressions",
      description: "Boost impression counts to show advertisers and collaborators your content reach.",
      minQty: 1000, maxQty: 1000000, wholesalePerK: 0.10, retailPerK: 0.29,
      features: ["Up to 1M per tweet", "Instant delivery", "Counts in Twitter Analytics", "Bulk pricing available"],
    },

    // ── Twitter Bookmarks ──
    {
      catSlug: "twitter-bookmarks",
      title: "Twitter/X Post Bookmarks",
      description: "Bookmarks are a private engagement signal that boosts tweet ranking in the algorithm.",
      minQty: 20, maxQty: 20000, wholesalePerK: 1.00, retailPerK: 2.49,
      features: ["Strong hidden algorithm signal", "Works on any tweet", "Safe and undetectable", "Fast delivery"],
    },
    // ── Twitter Spaces Listeners ──
    {
      catSlug: "twitter-spaces-listeners",
      title: "Twitter/X Spaces Listeners",
      description: "Boost the listener count on your live Twitter Spaces to attract organic attendees.",
      minQty: 20, maxQty: 2000, wholesalePerK: 10.00, retailPerK: 24.99,
      features: ["Joins within minutes of going live", "Boosts Spaces discovery", "Stable listener count"],
    },

    // ── Facebook Followers ──
    {
      catSlug: "facebook-followers",
      title: "Facebook Page Followers — Real",
      description: "Grow your Facebook page following to boost organic reach and ad performance.",
      minQty: 100, maxQty: 50000, wholesalePerK: 2.00, retailPerK: 4.99,
      features: ["Page URL only needed", "Real Facebook accounts", "Instant delivery start", "Improves ad relevance score"],
    },
    {
      catSlug: "facebook-followers",
      title: "Facebook Page Likes + Followers",
      description: "Combined page likes and followers for maximum social proof on your Facebook page.",
      minQty: 100, maxQty: 20000, wholesalePerK: 3.00, retailPerK: 6.99,
      features: ["Both likes and follows", "Boosts page credibility", "Gradual delivery", "Business pages supported"],
    },
    // ── Facebook Post Likes ──
    {
      catSlug: "facebook-likes",
      title: "Facebook Post Likes — Instant",
      description: "Add likes to any public Facebook post quickly. Great for product launches and announcements.",
      minQty: 50, maxQty: 50000, wholesalePerK: 0.60, retailPerK: 1.49,
      features: ["Any public post/photo/video", "Instant start", "Real-looking accounts", "Bulk pricing available"],
    },
    // ── Facebook Video Views ──
    {
      catSlug: "facebook-video-views",
      title: "Facebook Video Views — High Speed",
      description: "Massive view counts for any Facebook video. Boosts organic distribution on the platform.",
      minQty: 1000, maxQty: 5000000, wholesalePerK: 0.08, retailPerK: 0.19,
      features: ["Works on any video", "Instant delivery", "Up to 5M views", "Algorithm boost signal"],
    },
    // ── Facebook Reviews ──
    {
      catSlug: "facebook-reviews",
      title: "Facebook Page 5-Star Reviews",
      description: "Boost your Facebook business page rating with real-looking 5-star reviews.",
      minQty: 5, maxQty: 100, wholesalePerK: 50.00, retailPerK: 99.99,
      features: ["5-star ratings only", "Detailed review text available", "Boosts local SEO", "Business pages only", "Natural delivery pacing"],
    },
    // ── Facebook Group Members ──
    {
      catSlug: "facebook-group-members",
      title: "Facebook Group Members",
      description: "Grow your Facebook Group membership to build community and improve group activity signals.",
      minQty: 100, maxQty: 20000, wholesalePerK: 2.50, retailPerK: 5.99,
      features: ["Public & closed groups supported", "Gradual delivery", "Improves group engagement metrics"],
    },
    // ── Facebook Story Views ──
    {
      catSlug: "facebook-story-views",
      title: "Facebook Story Views",
      description: "Boost the view count on your Facebook Stories for increased visibility and social proof.",
      minQty: 100, maxQty: 20000, wholesalePerK: 0.15, retailPerK: 0.39,
      features: ["Instant delivery", "Works on active stories", "No password required"],
    },
  ];

  let created = 0;
  for (const offer of offerDefs) {
    const catId = categoryMap[offer.catSlug];
    if (!catId) { console.warn(`  ⚠ No category found for ${offer.catSlug}`); continue; }

    const existing = await db.select().from(offersTable).where(eq(offersTable.title, offer.title));
    if (existing.length > 0) continue;

    await db.insert(offersTable).values({
      categoryId: catId,
      title: offer.title,
      description: offer.description,
      minQuantity: offer.minQty,
      maxQuantity: offer.maxQty,
      wholesalePricePerK: String(offer.wholesalePerK),
      retailPricePerK: String(offer.retailPerK),
      featuresJson: JSON.stringify(offer.features),
    });
    created++;
  }

  console.log(`✅ Created ${created} new offers across all platforms.`);
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
