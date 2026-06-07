import { useParams, Link } from "wouter";
import { useListPlatforms, useListCategories, useListOffers } from "@workspace/api-client-react";
import { getListCategoriesQueryKey, getListOffersQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import {
  ArrowRight, Zap, ShieldCheck, Clock, Globe, Star, TrendingUp,
  Users, BarChart2, Award, CheckCircle2, ChevronDown, ChevronUp, ExternalLink, Check
} from "lucide-react";
import { SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook } from "react-icons/si";
import { Skeleton } from "@/components/ui/skeleton";
import SeoHead from "@/components/seo-head";
import PublicNav from "@/components/public-nav";

const PLATFORM_ICONS: Record<string, React.ComponentType<any>> = {
  instagram: SiInstagram,
  youtube: SiYoutube,
  tiktok: SiTiktok,
  twitter: SiX,
  x: SiX,
  facebook: SiFacebook,
};

const PLATFORM_HERO: Record<string, { bg: string; iconBg: string; badge: string; badgeText: string }> = {
  instagram: {
    bg: "from-pink-50 to-orange-50",
    iconBg: "bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400",
    badge: "bg-pink-100 text-pink-700",
    badgeText: "text-pink-600",
  },
  youtube: {
    bg: "from-red-50 to-rose-50",
    iconBg: "bg-red-500",
    badge: "bg-red-100 text-red-700",
    badgeText: "text-red-600",
  },
  tiktok: {
    bg: "from-slate-50 to-gray-50",
    iconBg: "bg-slate-800",
    badge: "bg-slate-100 text-slate-700",
    badgeText: "text-slate-700",
  },
  twitter: {
    bg: "from-sky-50 to-blue-50",
    iconBg: "bg-slate-900",
    badge: "bg-sky-100 text-sky-700",
    badgeText: "text-sky-600",
  },
  x: {
    bg: "from-slate-50 to-gray-50",
    iconBg: "bg-slate-900",
    badge: "bg-slate-100 text-slate-700",
    badgeText: "text-slate-700",
  },
  facebook: {
    bg: "from-blue-50 to-indigo-50",
    iconBg: "bg-blue-600",
    badge: "bg-blue-100 text-blue-700",
    badgeText: "text-blue-600",
  },
};

const PLATFORM_SEO: Record<string, { title: string; desc: string; keywords: string }> = {
  instagram: {
    title: "Buy Instagram Followers, Likes & Views",
    desc: "Boost your Instagram presence with real followers, likes, views, comments and saves. Instant start, 30-day retention guarantee, all payment methods accepted.",
    keywords: "buy instagram followers, instagram likes, instagram views, instagram comments, grow instagram",
  },
  youtube: {
    title: "Buy YouTube Subscribers, Views & Watch Time",
    desc: "Grow your YouTube channel with real subscribers, video views, and watch hours. Monetization-safe packages, instant delivery, 30-day guarantee.",
    keywords: "buy youtube subscribers, youtube views, youtube watch time, grow youtube channel",
  },
  tiktok: {
    title: "Buy TikTok Followers, Views & Likes",
    desc: "Amplify your TikTok presence with real followers, video views, and likes. Fast delivery, genuine accounts, worldwide coverage.",
    keywords: "buy tiktok followers, tiktok views, tiktok likes, tiktok growth service",
  },
  twitter: {
    title: "Buy Twitter / X Followers & Engagement",
    desc: "Grow your Twitter/X audience with real followers, retweets, likes and impressions. Build credibility and reach instantly.",
    keywords: "buy twitter followers, buy X followers, twitter likes, twitter retweets",
  },
  facebook: {
    title: "Buy Facebook Page Likes, Followers & Views",
    desc: "Boost your Facebook page with real followers, post likes, video views and reactions. Expand your reach to millions instantly.",
    keywords: "buy facebook followers, facebook page likes, facebook video views",
  },
};

const SEO_CONTENT: Record<string, { intro: string; faqs: { q: string; a: string }[]; guides: { title: string; body: string }[] }> = {
  instagram: {
    intro: `Instagram is the world's most powerful visual social media platform, with over 2 billion monthly active users. For creators, businesses, and brands, a strong Instagram presence translates directly into revenue, sponsorship opportunities, and brand authority.`,
    faqs: [
      { q: "Is it safe to buy Instagram followers?", a: "Yes — GrowthPulse uses gradual, organic-looking delivery that complies with Instagram's guidelines. We never require your password." },
      { q: "Will the followers drop?", a: "All packages include a 30-day retention guarantee. If your count drops by more than 5%, we refill automatically." },
      { q: "How fast does delivery start?", a: "Instant packages start within 60 seconds of payment. Premium packages begin within 1–3 hours." },
      { q: "What payment methods are accepted?", a: "Card, Apple Pay, Google Pay (Paddle), Paystack (NGN/GHS), Flutterwave (M-Pesa, MoMo), and crypto (USDT/USDC) via NOWPayments." },
    ],
    guides: [
      { title: "How to Grow Instagram Fast in 2025", body: "Consistency, Reels, and strategic hashtags are the three pillars. Post 5× per week, use 10–15 niche hashtags, and create short-form video Reels." },
      { title: "Instagram Algorithm Explained", body: "Instagram's algorithm prioritizes saves, shares, and comments over likes. Ask questions in your captions and respond to every comment within the first hour." },
    ],
  },
  youtube: {
    intro: `YouTube is the second largest search engine in the world, making it the ultimate platform for long-form content, education, and monetization. GrowthPulse helps YouTube creators reach the subscriber thresholds needed for monetization and brand partnerships — faster.`,
    faqs: [
      { q: "Will buying subscribers affect my monetization?", a: "Our premium real subscriber packages are monetization-safe. Avoid mixing with very cheap bot services from elsewhere." },
      { q: "What's the YouTube Partner Program threshold?", a: "1,000 subscribers + 4,000 watch hours (or 10M Shorts views) in the past 12 months." },
      { q: "Do you offer YouTube watch hours?", a: "Yes — we offer targeted watch hours from real viewers to help you hit the 4,000-hour monetization threshold." },
    ],
    guides: [
      { title: "YouTube SEO: Rank Your Videos in 2025", body: "Use your target keyword in the title (first 60 characters), description (first 200 characters), and 2–3 tags. Thumbnails with faces increase click-through rates by up to 38%." },
    ],
  },
  tiktok: {
    intro: `TikTok has become the fastest-growing social media platform in history, with over 1 billion monthly active users. GrowthPulse's TikTok growth services help you build the social proof needed to accelerate organic discovery.`,
    faqs: [
      { q: "Do TikTok followers help with the algorithm?", a: "Yes — accounts with higher follower counts get prioritized distribution when TikTok tests new videos." },
      { q: "Can I buy TikTok views for specific videos?", a: "Yes — specify the video URL when ordering to direct views to a specific post." },
    ],
    guides: [
      { title: "How to Go Viral on TikTok in 2025", body: "Hook viewers in the first 0.5 seconds, use trending sounds, and post during peak hours (6–10 PM local time). Reply to comments with video responses." },
    ],
  },
  twitter: {
    intro: `Twitter (now X) remains the premier platform for real-time conversation, news, and thought leadership. A strong Twitter presence signals credibility and opens doors to partnerships, media coverage, and direct audience engagement.`,
    faqs: [
      { q: "Will my new followers engage with my content?", a: "Premium real follower packages include accounts that actively use the platform. Fast packages prioritize speed over engagement." },
    ],
    guides: [
      { title: "Twitter Growth Strategy for 2025", body: "Tweet 3–5× per day, engage with trending topics in your niche, and post long-form thread content — threads get 3× more impressions than single tweets." },
    ],
  },
  facebook: {
    intro: `Facebook remains the world's largest social network with over 3 billion monthly active users. For businesses, a strong Facebook page with significant followers and engagement is essential for local discovery and paid ad performance.`,
    faqs: [
      { q: "Can I buy followers for a Facebook business page?", a: "Yes — enter your page URL when ordering. We support both personal profiles and business pages." },
    ],
    guides: [
      { title: "Facebook Business Page Growth in 2025", body: "Post a mix of video (3× more reach), carousels (drives engagement), and native articles. Use Facebook Groups to build community around your brand." },
    ],
  },
};

function getDeliveryLabel(title: string): string {
  if (/instant|fast/i.test(title)) return "Instant Start";
  if (/premium|real|organic/i.test(title)) return "2–5 Days";
  return "Instant Start";
}

function parseFeaturesJson(json: string | null): string[] {
  if (!json) return [];
  try { return JSON.parse(json) as string[]; } catch { return []; }
}

function getCardBadge(index: number, title: string): { label: string; bg: string; text: string } | null {
  if (index === 0 || /most popular|best seller/i.test(title))
    return { label: "Most Popular", bg: "bg-primary", text: "text-white" };
  if (/best value|cheap/i.test(title) || index === 2)
    return { label: "Best Value", bg: "bg-emerald-500", text: "text-white" };
  if (/premium|real|organic/i.test(title))
    return { label: "Premium", bg: "bg-amber-400", text: "text-white" };
  return null;
}

function SeoSection({ platform }: { platform: string }) {
  const content = SEO_CONTENT[platform] ?? SEO_CONTENT.instagram;
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="mt-16 space-y-12 border-t border-gray-100 pt-12">
      <div className="max-w-3xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 capitalize">{platform} Marketing Services</h2>
        <p className="text-gray-500 leading-relaxed">{content.intro}</p>
      </div>

      {/* Guides */}
      {content.guides.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Growth Guides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.guides.map((g, i) => (
              <div key={i} className="p-5 rounded-2xl border border-gray-100 bg-white shadow-sm">
                <h3 className="font-semibold text-gray-900 text-sm mb-2">{g.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{g.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQs */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-5">Frequently Asked Questions</h2>
        <div className="space-y-2 max-w-2xl">
          {content.faqs.map((faq, i) => (
            <div key={i} className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm">
              <button
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-3 text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span>{faq.q}</span>
                {openFaq === i
                  ? <ChevronUp className="w-4 h-4 shrink-0 text-gray-400" />
                  : <ChevronDown className="w-4 h-4 shrink-0 text-gray-400" />}
              </button>
              {openFaq === i && (
                <div className="px-5 pb-4 text-sm text-gray-500 leading-relaxed border-t border-gray-50 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Authority links */}
      <div className="p-5 rounded-2xl border border-gray-100 bg-gray-50">
        <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
          <ExternalLink className="w-4 h-4 text-primary" /> Further Reading
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            { url: "https://sproutsocial.com/insights/", label: "Sprout Social" },
            { url: "https://buffer.com/resources/", label: "Buffer Resources" },
            { url: "https://hootsuite.com/resources/", label: "Hootsuite Blog" },
            { url: "https://later.com/blog/", label: "Later Blog" },
            { url: "https://socialmediaexaminer.com/", label: "Social Media Examiner" },
          ].map((link, i) => (
            <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-white border border-gray-200 text-gray-600 hover:text-primary hover:border-primary/30 transition-colors">
              <ExternalLink className="w-2.5 h-2.5" />{link.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ServicesPage() {
  const params = useParams<{ platform: string }>();
  const platform = params.platform ?? "instagram";

  const { data: platforms } = useListPlatforms();
  const currentPlatform = platforms?.find(p => p.slug === platform);

  const { data: categories, isLoading: catLoading } = useListCategories(
    { platformId: undefined },
    { query: { queryKey: getListCategoriesQueryKey({ platformId: currentPlatform?.id }) } }
  );

  const platformCategories = categories?.filter(c => c.platform?.slug === platform) ?? [];
  const [activeCategory, setActiveCategory] = useState<number | undefined>(undefined);

  const { data: offers, isLoading: offersLoading } = useListOffers(
    { categoryId: activeCategory, platformId: currentPlatform?.id },
    { query: { queryKey: getListOffersQueryKey({ categoryId: activeCategory, platformId: currentPlatform?.id }) } }
  );

  const Icon = PLATFORM_ICONS[platform] ?? Globe;
  const hero = PLATFORM_HERO[platform] ?? PLATFORM_HERO.instagram;
  const seo = PLATFORM_SEO[platform] ?? { title: `${platform} Services`, desc: `Buy ${platform} followers and engagement.`, keywords: `buy ${platform} followers` };
  const displayName = currentPlatform?.displayName ?? platform.charAt(0).toUpperCase() + platform.slice(1);

  const otherPlatforms = ["instagram", "youtube", "tiktok", "twitter", "facebook"].filter(p => p !== platform);

  return (
    <div className="min-h-screen bg-white">
      <SeoHead title={seo.title} description={seo.desc} keywords={seo.keywords} />
      <PublicNav />

      {/* Platform Hero */}
      <div className={`bg-gradient-to-br ${hero.bg} border-b border-gray-100`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
            <div className={`w-14 h-14 rounded-2xl ${hero.iconBg} flex items-center justify-center shrink-0 shadow-md`}>
              <Icon className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-extrabold text-gray-900">{displayName} Services</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                  ● Live
                </span>
              </div>
              <p className="text-gray-500 text-sm max-w-xl">{seo.desc}</p>
            </div>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Avg Start Time", value: "< 60s" },
              { label: "Orders Delivered", value: "48K+" },
              { label: "Retention", value: "30-Day" },
              { label: "Payment Methods", value: "40+" },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-0.5 p-3 rounded-xl bg-white/70 border border-white shadow-sm backdrop-blur-sm">
                <p className="text-base font-extrabold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Category filter tabs */}
        <div className="flex gap-2 flex-wrap mb-8">
          <button
            onClick={() => setActiveCategory(undefined)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              activeCategory === undefined
                ? "bg-primary text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All Services
          </button>
          {catLoading
            ? [...Array(4)].map((_, i) => <Skeleton key={i} className="w-24 h-9 rounded-full" />)
            : platformCategories.map(c => (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(c.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    activeCategory === c.id
                      ? "bg-primary text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {c.name}
                </button>
              ))}
        </div>

        {/* Offers grid */}
        {offersLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
          </div>
        ) : (offers ?? []).length === 0 ? (
          <div className="text-center py-24">
            <Globe className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No packages available yet. Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(offers ?? []).map((offer, idx) => {
              const features = parseFeaturesJson(offer.featuresJson ?? null);
              const delivery = getDeliveryLabel(offer.title);
              const badge = getCardBadge(idx, offer.title);
              const pricePerK = Number(offer.retailPricePerK);
              const minPrice = (pricePerK * offer.minQuantity / 1000).toFixed(2);
              const isMostPopular = badge?.label === "Most Popular";

              return (
                <div
                  key={offer.id}
                  className={`group relative flex flex-col rounded-2xl border overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg
                    ${isMostPopular
                      ? "border-primary shadow-md shadow-indigo-100"
                      : "border-gray-200 shadow-sm hover:border-gray-300"
                    }`}
                >
                  {/* Badge bar */}
                  {badge && (
                    <div className={`${badge.bg} ${badge.text} text-center text-xs font-bold py-1.5 px-3`}>
                      {badge.label}
                    </div>
                  )}

                  <div className="flex flex-col flex-1 p-5 bg-white">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-gray-900 text-sm leading-snug pr-2">{offer.title}</h3>
                      <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-full whitespace-nowrap">
                        <Clock className="w-2.5 h-2.5" /> {delivery}
                      </span>
                    </div>

                    {offer.description && (
                      <p className="text-xs text-gray-500 mb-4 leading-relaxed line-clamp-2">{offer.description}</p>
                    )}

                    {features.length > 0 && (
                      <ul className="space-y-2 mb-4 flex-1">
                        {features.slice(0, 4).map((f: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Stars */}
                    <div className="flex items-center gap-1 mb-4">
                      {[...Array(4)].map((_, i) => <Star key={i} className="w-3 h-3 text-amber-400 fill-amber-400" />)}
                      <Star className="w-3 h-3 text-amber-300 fill-amber-200" />
                      <span className="text-[10px] text-gray-400 ml-1">4.8 (2.1K)</span>
                    </div>

                    {/* Price + CTA */}
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                      <div>
                        <div className="text-xl font-extrabold text-gray-900">from ${minPrice}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">
                          ${pricePerK.toFixed(2)}/1K · {offer.minQuantity.toLocaleString()}–{offer.maxQuantity.toLocaleString()}
                        </div>
                      </div>
                      <Link href={`/order/${offer.id}`}>
                        <button
                          className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full transition-all ${
                            isMostPopular
                              ? "bg-primary text-white hover:bg-primary/90 shadow-sm"
                              : "bg-gray-900 text-white hover:bg-gray-700"
                          }`}
                        >
                          Buy Now <ArrowRight className="w-3 h-3" />
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Trust bar */}
        <div className="mt-10 flex flex-wrap justify-center gap-6 p-6 rounded-2xl bg-gray-50 border border-gray-100">
          {[
            { icon: ShieldCheck, text: "No password ever required" },
            { icon: Zap, text: "Delivery starts in 60 seconds" },
            { icon: Award, text: "30-day retention guarantee" },
            { icon: BarChart2, text: "Real-time order tracking" },
          ].map(({ icon: Ic, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm text-gray-600 font-medium">
              <Ic className="w-4 h-4 text-primary shrink-0" />
              {text}
            </div>
          ))}
        </div>

        {/* Other platforms nav */}
        <div className="mt-12">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Other platforms</h3>
          <div className="flex flex-wrap gap-2">
            {otherPlatforms.map(p => {
              const PIcon = PLATFORM_ICONS[p];
              return (
                <Link key={p} href={`/services/${p}`}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:border-primary/30 hover:text-primary transition-all bg-white hover:bg-indigo-50">
                  {PIcon && <PIcon className="w-3.5 h-3.5" />}
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Link>
              );
            })}
          </div>
        </div>

        <SeoSection platform={platform} />
      </div>
    </div>
  );
}
