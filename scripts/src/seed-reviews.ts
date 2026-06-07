import { db, reviewsTable } from "@workspace/db";

const reviews = [
  { name: "Sarah K.", handle: "@sarah.brand", platform: "instagram", rating: 5, body: "GrowthPulse is the real deal. I ordered 1,000 Instagram followers and they started arriving within a minute. My engagement went up noticeably. Highly recommend to any creator looking to grow fast!", avatarInitials: "SK", verified: true, approved: true },
  { name: "Marcus T.", handle: "@marcustv", platform: "youtube", rating: 5, body: "Incredible service. I needed YouTube watch hours to hit monetization and their package delivered exactly what was promised. My channel got approved within 3 weeks. Worth every single dollar.", avatarInitials: "MT", verified: true, approved: true },
  { name: "Aria Chen", handle: "@ariabeauty", platform: "tiktok", rating: 5, body: "I was skeptical at first but after trying the free trial I was blown away. The followers look completely natural and the delivery is gradual. My account looks completely organic. Will be ordering again!", avatarInitials: "AC", verified: true, approved: true },
  { name: "James R.", handle: "@jamesrfitness", platform: "instagram", rating: 5, body: "As a fitness influencer I needed to build credibility fast. GrowthPulse helped me get to 10K and brand deals started rolling in. Worth every penny — best investment I have made in my channel.", avatarInitials: "JR", verified: true, approved: true },
  { name: "Luna Digital", handle: "@lunadigital_agency", platform: "instagram", rating: 5, body: "We manage 20+ client accounts and GrowthPulse is our go-to platform. Reliability and support is unmatched. Orders always start on time and retention is excellent. Absolutely recommend for agencies.", avatarInitials: "LD", verified: true, approved: true },
  { name: "Priya M.", handle: "@priyamakeup", platform: "tiktok", rating: 5, body: "The TikTok views package pushed my tutorial video onto the FYP and I gained 5,000 organic followers from it. That ROI was completely unexpected! Going to order again immediately.", avatarInitials: "PM", verified: false, approved: true },
  { name: "David W.", handle: "@davidw_travel", platform: "instagram", rating: 5, body: "Fast delivery, real-looking followers, and the support team was incredibly helpful. Delivery started within seconds of payment. GrowthPulse is now my go-to SMM panel, period.", avatarInitials: "DW", verified: true, approved: true },
  { name: "Nadia S.", handle: "@nadiascooks", platform: "facebook", rating: 5, body: "My Facebook page needed a boost. Ordered 2,000 page likes and got them delivered smoothly over 3 days. Looks completely organic. My ad costs dropped by 30% after the social proof went up!", avatarInitials: "NS", verified: false, approved: true },
  { name: "Kevin L.", handle: "@kevinl_music", platform: "youtube", rating: 5, body: "Hit 4,000 watch hours in under a month using GrowthPulse. Got monetization approved and now earning from my passion. The customer support answered every question within hours. Five stars.", avatarInitials: "KL", verified: true, approved: true },
  { name: "Fatima B.", handle: "@fatima.official", platform: "twitter", rating: 5, body: "Ordered Twitter followers for my business account. The followers look authentic and my profile looks much more credible now. Got a press mention within 2 weeks because of the improved social proof!", avatarInitials: "FB", verified: false, approved: true },
  { name: "Tom G.", handle: "@tomg_photography", platform: "instagram", rating: 4, body: "Good service overall. Followers arrived quickly and most stayed. Lost a small percentage over 3 weeks but that was within the 5% guarantee so they refilled automatically. Solid platform.", avatarInitials: "TG", verified: true, approved: true },
  { name: "Zoe P.", handle: "@zoepetersen", platform: "tiktok", rating: 5, body: "Got 10,000 TikTok views on my dance video and it ended up going semi-viral — 80K additional organic views on top! The algorithm boost from the initial views was very real. Amazing results.", avatarInitials: "ZP", verified: false, approved: true },
  { name: "Andre M.", handle: "@andre.ecom", platform: "facebook", rating: 5, body: "Running an ecom brand and the Facebook page likes dramatically improved my ad social proof. CPM dropped significantly. GrowthPulse is now part of our monthly marketing budget.", avatarInitials: "AM", verified: true, approved: true },
  { name: "Isabella R.", handle: "@bellafit_ig", platform: "instagram", rating: 5, body: "Ordered 500 followers for my fitness account. All arrived within 2 hours and my account now looks established enough to attract brand partnerships. The free trial got me hooked instantly!", avatarInitials: "IR", verified: false, approved: true },
  { name: "Chris H.", handle: "@chrishwrites", platform: "twitter", rating: 5, body: "My Twitter following was at 200 for two years. Ordered 2,000 followers and went from invisible to getting replies and retweets from bigger accounts. The social proof snowball effect is real.", avatarInitials: "CH", verified: true, approved: true },
];

async function seedReviews() {
  console.log("Seeding reviews...");
  let inserted = 0;
  for (const r of reviews) {
    try {
      await db.insert(reviewsTable).values(r);
      inserted++;
    } catch {
      // skip duplicates
    }
  }
  console.log(`Inserted ${inserted} reviews.`);
  process.exit(0);
}

seedReviews();
