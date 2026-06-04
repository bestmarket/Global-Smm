import { db } from "@workspace/db";
import { seoPagesTable as seoPages, platformsTable as socialPlatforms } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const PLATFORMS = [
  { slug: "instagram", name: "Instagram" },
  { slug: "youtube", name: "YouTube" },
  { slug: "tiktok", name: "TikTok" },
  { slug: "twitter", name: "Twitter/X" },
  { slug: "facebook", name: "Facebook" },
  { slug: "linkedin", name: "LinkedIn" },
  { slug: "pinterest", name: "Pinterest" },
  { slug: "snapchat", name: "Snapchat" },
];

const SERVICES = [
  { slug: "followers", name: "Followers", verb: "gain followers on", unit: "followers" },
  { slug: "likes", name: "Likes", verb: "get more likes on", unit: "likes" },
  { slug: "views", name: "Views", verb: "increase views on", unit: "views" },
  { slug: "comments", name: "Comments", verb: "boost comments on", unit: "comments" },
  { slug: "shares", name: "Shares", verb: "get more shares on", unit: "shares" },
  { slug: "subscribers", name: "Subscribers", verb: "grow subscribers on", unit: "subscribers" },
  { slug: "watch-time", name: "Watch Time", verb: "increase watch time on", unit: "watch hours" },
  { slug: "reels-views", name: "Reels Views", verb: "boost Reels views on", unit: "views" },
  { slug: "story-views", name: "Story Views", verb: "get more Story views on", unit: "views" },
  { slug: "saves", name: "Saves", verb: "get more saves on", unit: "saves" },
];

const COUNTRIES = [
  { slug: "usa", name: "USA", adjective: "American", currency: "USD" },
  { slug: "uk", name: "UK", adjective: "British", currency: "GBP" },
  { slug: "nigeria", name: "Nigeria", adjective: "Nigerian", currency: "NGN" },
  { slug: "ghana", name: "Ghana", adjective: "Ghanaian", currency: "GHS" },
  { slug: "kenya", name: "Kenya", adjective: "Kenyan", currency: "KES" },
  { slug: "south-africa", name: "South Africa", adjective: "South African", currency: "ZAR" },
  { slug: "india", name: "India", adjective: "Indian", currency: "INR" },
  { slug: "canada", name: "Canada", adjective: "Canadian", currency: "CAD" },
  { slug: "australia", name: "Australia", adjective: "Australian", currency: "AUD" },
  { slug: "germany", name: "Germany", adjective: "German", currency: "EUR" },
  { slug: "brazil", name: "Brazil", adjective: "Brazilian", currency: "BRL" },
  { slug: "uae", name: "UAE", adjective: "UAE", currency: "AED" },
  { slug: "philippines", name: "Philippines", adjective: "Filipino", currency: "PHP" },
  { slug: "pakistan", name: "Pakistan", adjective: "Pakistani", currency: "PKR" },
  { slug: "indonesia", name: "Indonesia", adjective: "Indonesian", currency: "IDR" },
];

const GUIDE_TOPICS = [
  { slug: "how-to-grow", title: "How to Grow", intent: "guide on growing" },
  { slug: "best-strategies", title: "Best Strategies", intent: "best strategies for" },
  { slug: "buy-cheap", title: "Buy Cheap", intent: "buy cheap" },
  { slug: "instant-delivery", title: "Instant Delivery", intent: "instant delivery of" },
  { slug: "real-vs-fake", title: "Real vs Fake", intent: "difference between real and fake" },
  { slug: "for-business", title: "For Business", intent: "for business accounts on" },
  { slug: "for-influencers", title: "For Influencers", intent: "guide for influencers on" },
  { slug: "increase-engagement", title: "Increase Engagement", intent: "increase engagement on" },
  { slug: "algorithm-tips", title: "Algorithm Tips", intent: "algorithm tips to boost" },
  { slug: "content-ideas", title: "Content Ideas", intent: "best content ideas for" },
];

const AUTHORITY_LINKS = [
  { url: "https://sproutsocial.com/insights/", anchor: "Sprout Social Insights" },
  { url: "https://buffer.com/resources/", anchor: "Buffer Social Media Resources" },
  { url: "https://hootsuite.com/resources/", anchor: "Hootsuite Resources" },
  { url: "https://later.com/blog/", anchor: "Later Blog" },
  { url: "https://blog.hubspot.com/marketing/social-media", anchor: "HubSpot Social Media Blog" },
  { url: "https://socialmediaexaminer.com/", anchor: "Social Media Examiner" },
  { url: "https://www.socialbakers.com/resources/", anchor: "Socialbakers Resources" },
  { url: "https://neilpatel.com/blog/", anchor: "Neil Patel Blog" },
  { url: "https://moz.com/blog/", anchor: "Moz SEO Blog" },
  { url: "https://ahrefs.com/blog/", anchor: "Ahrefs Blog" },
];

function pickLinks(platform: string, service: string): typeof AUTHORITY_LINKS {
  const shuffled = [...AUTHORITY_LINKS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

function generateContent(
  platform: { name: string; slug: string },
  service: { name: string; slug: string; verb: string; unit: string },
  country: { name: string; adjective: string; currency: string } | null,
  topic: { title: string; intent: string } | null,
): { metaTitle: string; metaDesc: string; h1: string; keywords: string; content: string } {
  const geo = country ? ` in ${country.name}` : "";
  const geoAdj = country ? `${country.adjective} ` : "";
  const topicStr = topic ? ` — ${topic.title}` : "";

  const metaTitle = `Buy ${platform.name} ${service.name}${geo}${topicStr} | GrowthPulse`;
  const metaDesc = `${country ? `${country.adjective} creators — ` : ""}Buy real ${platform.name} ${service.name.toLowerCase()}${geo} at the best price. Instant start, guaranteed retention, 24/7 support. Get started from $0.99.`;

  const h1 = topic
    ? `${topic.title}: ${platform.name} ${service.name}${geo}`
    : `Buy ${platform.name} ${service.name}${geo} — Real, Fast & Affordable`;

  const kwList = [
    `buy ${platform.name.toLowerCase()} ${service.name.toLowerCase()}`,
    `${platform.name.toLowerCase()} ${service.name.toLowerCase()} for sale`,
    `cheap ${platform.name.toLowerCase()} ${service.name.toLowerCase()}`,
    `real ${platform.name.toLowerCase()} ${service.name.toLowerCase()}`,
    `${platform.name.toLowerCase()} ${service.name.toLowerCase()} instant`,
    country ? `buy ${platform.name.toLowerCase()} ${service.name.toLowerCase()} ${country.name}` : "",
    country ? `${platform.name.toLowerCase()} ${service.name.toLowerCase()} ${country.adjective.toLowerCase()}` : "",
    `${platform.name.toLowerCase()} growth service`,
    `increase ${platform.name.toLowerCase()} ${service.name.toLowerCase()}`,
    `${platform.name.toLowerCase()} ${service.name.toLowerCase()} panel`,
  ].filter(Boolean);

  const links = pickLinks(platform.slug, service.slug);

  const content = `
<article>

<h2>Why ${platform.name} ${service.name} Matter${geo ? ` for ${country?.name} Creators` : ""}</h2>
<p>In today's fiercely competitive social media landscape, building a strong ${platform.name} presence${geo} is no longer optional for brands, influencers, and businesses — it's a strategic necessity. Whether you're a startup trying to establish credibility, a content creator looking to land brand deals, or a business trying to reach more ${geoAdj}customers, having a significant ${service.name.toLowerCase()} count on ${platform.name} sends powerful social proof signals that attract organic growth.</p>

<p>Social media algorithms — especially ${platform.name}'s — actively reward accounts with high engagement and ${service.name.toLowerCase()}. When the algorithm sees that your content is getting traction, it pushes it to a wider audience, creating a compounding effect that can dramatically accelerate your growth. That's why smart creators and businesses choose to strategically boost their ${platform.name} ${service.name.toLowerCase()} to kickstart or amplify their organic reach.</p>

<p>According to research published by <a href="${links[0].url}" target="_blank" rel="noopener noreferrer">${links[0].anchor}</a>, accounts with higher engagement rates see up to 3x more organic reach than accounts with minimal engagement — demonstrating the measurable ROI of investing in social growth.</p>

<h2>How Buying ${platform.name} ${service.name} Works on GrowthPulse</h2>
<p>GrowthPulse uses a network of premium SMM (Social Media Marketing) API providers to deliver high-quality ${service.name.toLowerCase()} to your ${platform.name} account. Here's exactly how the process works:</p>
<ol>
  <li><strong>Browse Packages</strong> — Choose from our range of ${platform.name} ${service.name.toLowerCase()} packages, starting from as few as 100 ${service.unit} and scaling to 1,000,000+.</li>
  <li><strong>Enter Your Profile</strong> — Type your ${platform.name} username or profile URL. We never ask for your password.</li>
  <li><strong>Choose Your Payment</strong> — Pay securely via Paddle (card, Apple Pay, Google Pay), Paystack${country?.slug === "nigeria" || country?.slug === "ghana" ? " (bank transfer, mobile money)" : ""}, Flutterwave (M-Pesa, MTN MoMo, card), or NOWPayments (USDT, USDC, Bitcoin).</li>
  <li><strong>Instant Start</strong> — Most orders begin processing within 60 seconds of payment confirmation.</li>
  <li><strong>Track Your Order</strong> — Monitor delivery progress in real time using your order ID.</li>
</ol>

<h2>Are These ${service.name} Real?</h2>
<p>This is the most common question we get, and the answer is: it depends on the package you choose. GrowthPulse offers three tiers of ${service.name.toLowerCase()} quality:</p>
<ul>
  <li><strong>Premium Real ${service.name}</strong> — From real active ${platform.name} users. Highest retention (typically 95%+), slowest delivery (1–5 days), highest cost.</li>
  <li><strong>High-Quality ${service.name}</strong> — A mix of real and high-quality accounts. Excellent retention (85%+), medium delivery speed (12–48 hours).</li>
  <li><strong>Fast ${service.name}</strong> — Instant-start delivery. Lower retention (70–80%), but ideal for quickly boosting social proof on new posts or accounts.</li>
</ul>
<p>As <a href="${links[1].url}" target="_blank" rel="noopener noreferrer">${links[1].anchor}</a> explains, a blended approach — combining organic growth strategies with strategic boosts — tends to produce the best long-term results for social media growth.</p>

<h2>Strategies to Maximize Your ${platform.name} Growth${geo}</h2>
<p>Buying ${service.name.toLowerCase()} is just one piece of the puzzle. Here are proven strategies that ${geoAdj}creators use to maximize their ${platform.name} presence:</p>

<h3>1. Post Consistently with High-Quality Content</h3>
<p>Consistency is the single most important factor in ${platform.name} growth. Aim to post at least 3–5 times per week. Focus on creating content that educates, entertains, or inspires your target audience. Use high-resolution images, well-edited videos, and compelling captions with relevant hashtags.</p>

<h3>2. Optimize Your Posting Schedule</h3>
<p>Different audiences are active at different times. For ${geoAdj}audiences, peak engagement typically occurs between 7–9 AM, 12–2 PM, and 7–10 PM local time. Use ${platform.name}'s native analytics to identify when your specific followers are most active.</p>

<h3>3. Leverage All Content Formats</h3>
<p>${platform.name} rewards creators who use all available content formats. Beyond standard posts, actively create Stories, Reels (short-form video), and Live sessions. The algorithm typically gives a temporary boost to accounts that adopt new features early.</p>

<h3>4. Engage With Your Community</h3>
<p>Reply to every comment within the first hour of posting — this signals to the algorithm that your content is generating discussion. Engage with accounts in your niche by leaving thoughtful comments and sharing relevant content. Building genuine relationships accelerates organic growth significantly.</p>

<h3>5. Use Strategic Hashtags</h3>
<p>Research shows that using 8–15 highly relevant hashtags outperforms both fewer hashtags and the "30 hashtag" approach. Mix broad hashtags (1M+ posts) with niche-specific hashtags (10K–500K posts) for the best reach and discoverability.</p>

<h3>6. Collaborate and Cross-Promote</h3>
<p>Partner with other creators in complementary niches for collaborations, shoutouts, and joint content. This exposes your account to an already-engaged audience that is likely to be interested in your content.</p>

<h2>Country-Specific Tips${geo ? ` for ${country?.name}` : ""}</h2>
${country ? `<p>The ${country.name} ${platform.name} market has some unique characteristics that creators should understand. ${geoAdj}users tend to be highly engaged with locally-relevant content. Brands and agencies looking to reach ${country.adjective.toLowerCase()} audiences should consider creating content in local languages or dialects alongside English, as this significantly increases engagement and relatability.</p>

<p>Payment preferences in ${country.name} lean towards ${country.currency}-denominated transactions. GrowthPulse supports native ${country.name} payment methods through our Paystack and Flutterwave integrations, making it easy for ${country.adjective.toLowerCase()} creators and businesses to purchase growth services without currency conversion fees.</p>` : `<p>Our platform serves creators and businesses from over 150 countries worldwide. Regardless of where you're located, GrowthPulse offers a payment method that works for you — from international cards via Paddle to regional mobile money through Flutterwave and Paystack, to cryptocurrency for borderless transactions.</p>`}

<h2>Frequently Asked Questions</h2>

<h3>Is it safe to buy ${platform.name} ${service.name.toLowerCase()}?</h3>
<p>Yes, when done correctly. GrowthPulse never requires your password or account access. We only need your public ${platform.name} username or URL. Our delivery methods comply with ${platform.name}'s terms of service guidelines for gradual, natural-looking delivery.</p>

<h3>How quickly will I see results?</h3>
<p>Fast packages start within 60 seconds. Premium packages start within 1–3 hours. Large orders (100K+) are delivered gradually over 1–7 days to maintain a natural growth pattern.</p>

<h3>What if ${service.name.toLowerCase()} drop?</h3>
<p>All GrowthPulse packages come with a 30-day retention guarantee. If your ${service.name.toLowerCase()} drop by more than 5% within 30 days, we automatically top them up at no additional cost.</p>

<h3>Can I split a large order across multiple posts?</h3>
<p>Yes. Simply place separate orders for each post or profile, or contact our support team and we'll configure a split delivery for you.</p>

<h3>Do you offer refunds?</h3>
<p>Yes. If we cannot fulfill your order within the promised timeframe, you'll receive a full credit or refund, no questions asked.</p>

<h2>Industry Resources and Further Reading</h2>
<p>Want to go deeper on ${platform.name} growth strategies? Here are some of the best resources from leading industry publications:</p>
<ul>
  <li><a href="${links[0].url}" target="_blank" rel="noopener noreferrer">${links[0].anchor}</a> — In-depth guides on ${platform.name} strategy, posting best practices, and analytics.</li>
  <li><a href="${links[1].url}" target="_blank" rel="noopener noreferrer">${links[1].anchor}</a> — Comprehensive tutorials on growing your social media presence organically.</li>
  <li><a href="${links[2].url}" target="_blank" rel="noopener noreferrer">${links[2].anchor}</a> — Data-driven insights on social media performance and growth benchmarks.</li>
</ul>

</article>
  `.trim();

  return { metaTitle, metaDesc, h1, keywords: kwList.join(", "), content };
}

async function main() {
  console.log("🌱 Seeding SEO pages…");

  const existingPlatforms = await db.select().from(socialPlatforms);
  const platformIdMap = Object.fromEntries(existingPlatforms.map(p => [p.slug, p.id]));

  let inserted = 0;
  let skipped = 0;

  const pages: (typeof seoPages.$inferInsert)[] = [];

  for (const platform of PLATFORMS) {
    for (const service of SERVICES) {
      for (const country of COUNTRIES) {
        const slug = `buy-${platform.slug}-${service.slug}-${country.slug}`;
        const { metaTitle, metaDesc, h1, keywords, content } = generateContent(platform, service, country, null);
        pages.push({
          slug,
          metaTitle,
          metaDescription: metaDesc,
          metaKeywords: keywords,
          h1Title: h1,
          contentBody: content,
          countryTarget: country.slug,
          platformId: platformIdMap[platform.slug] ?? null,
        });
      }

      for (const topic of GUIDE_TOPICS) {
        const slug = `${platform.slug}-${service.slug}-${topic.slug}`;
        const { metaTitle, metaDesc, h1, keywords, content } = generateContent(platform, service, null, topic);
        pages.push({
          slug,
          metaTitle,
          metaDescription: metaDesc,
          metaKeywords: keywords,
          h1Title: h1,
          contentBody: content,
          countryTarget: null,
          platformId: platformIdMap[platform.slug] ?? null,
        });
      }

      const baseSlug = `buy-${platform.slug}-${service.slug}`;
      const base = generateContent(platform, service, null, null);
      pages.push({
        slug: baseSlug,
        metaTitle: base.metaTitle,
        metaDescription: base.metaDesc,
        metaKeywords: base.keywords,
        h1Title: base.h1,
        contentBody: base.content,
        countryTarget: null,
        platformId: platformIdMap[platform.slug] ?? null,
      });
    }
  }

  console.log(`Generated ${pages.length} pages. Upserting…`);

  const CHUNK = 50;
  for (let i = 0; i < pages.length; i += CHUNK) {
    const chunk = pages.slice(i, i + CHUNK);
    await db
      .insert(seoPages)
      .values(chunk)
      .onConflictDoUpdate({
        target: seoPages.slug,
        set: {
          metaTitle: seoPages.metaTitle,
          metaDescription: seoPages.metaDescription,
          metaKeywords: seoPages.metaKeywords,
          h1Title: seoPages.h1Title,
          contentBody: seoPages.contentBody,
          countryTarget: seoPages.countryTarget,
          platformId: seoPages.platformId,
        },
      });
    inserted += chunk.length;
    process.stdout.write(`\r  ${inserted}/${pages.length} pages upserted`);
  }

  console.log(`\n✅ Done — ${inserted} SEO pages seeded.`);
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
