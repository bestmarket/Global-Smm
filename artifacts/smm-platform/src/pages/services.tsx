import { useParams, Link } from "wouter";
import { useListPlatforms, useListCategories, useListOffers } from "@workspace/api-client-react";
import { getListCategoriesQueryKey, getListOffersQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import {
  ArrowRight, Zap, ShieldCheck, Clock, Globe, Star, TrendingUp,
  Users, BarChart2, Award, CheckCircle2, ChevronDown, ChevronUp, ExternalLink
} from "lucide-react";
import { SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook } from "react-icons/si";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

const PLATFORM_GRADIENTS: Record<string, string> = {
  instagram: "from-pink-600/20 via-purple-600/10 to-orange-500/10",
  youtube: "from-red-600/20 via-red-500/10 to-background",
  tiktok: "from-cyan-500/20 via-pink-500/10 to-background",
  twitter: "from-sky-500/20 via-blue-500/10 to-background",
  x: "from-slate-500/20 via-slate-400/10 to-background",
  facebook: "from-blue-600/20 via-blue-500/10 to-background",
  linkedin: "from-blue-700/20 via-blue-600/10 to-background",
  pinterest: "from-red-500/20 via-pink-500/10 to-background",
};

const PLATFORM_ACCENT: Record<string, string> = {
  instagram: "text-pink-400",
  youtube: "text-red-400",
  tiktok: "text-cyan-400",
  twitter: "text-sky-400",
  x: "text-slate-300",
  facebook: "text-blue-400",
  linkedin: "text-blue-400",
  pinterest: "text-red-400",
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

function getDeliveryLabel(title: string): string {
  if (/instant|fast/i.test(title)) return "Instant Start";
  if (/premium|high.quality/i.test(title)) return "1–3 Days";
  if (/real|organic/i.test(title)) return "2–5 Days";
  return "Instant Start";
}

function parseFeaturesJson(json: string | null): string[] {
  if (!json) return [];
  try { return JSON.parse(json) as string[]; } catch { return []; }
}

function getPopularBadge(index: number, title: string): { label: string; className: string } | null {
  if (index === 0 || /most popular|best seller/i.test(title)) return { label: "Most Popular", className: "bg-primary text-primary-foreground" };
  if (/best value|cheap/i.test(title) || index === 2) return { label: "Best Value", className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" };
  if (/premium|real|organic/i.test(title)) return { label: "Premium Quality", className: "bg-amber-500/20 text-amber-400 border-amber-500/30" };
  return null;
}

const SEO_CONTENT: Record<string, { intro: string; faqs: { q: string; a: string }[]; guides: { title: string; body: string }[] }> = {
  instagram: {
    intro: `Instagram is the world's most powerful visual social media platform, with over 2 billion monthly active users. For creators, businesses, and brands, a strong Instagram presence translates directly into revenue, sponsorship opportunities, and brand authority. Whether you're launching a new account or accelerating an established profile, GrowthPulse delivers premium Instagram growth services backed by real, high-quality accounts.`,
    faqs: [
      { q: "Is it safe to buy Instagram followers?", a: "Yes — GrowthPulse uses gradual, organic-looking delivery that complies with Instagram's guidelines. We never require your password." },
      { q: "Will the followers drop?", a: "All packages include a 30-day retention guarantee. If your count drops by more than 5%, we refill automatically." },
      { q: "How fast does delivery start?", a: "Instant packages start within 60 seconds of payment. Premium packages begin within 1–3 hours." },
      { q: "What payment methods are accepted?", a: "Card, Apple Pay, Google Pay (Paddle), Paystack (NGN/GHS), Flutterwave (M-Pesa, MoMo), and crypto (USDT/USDC) via NOWPayments." },
    ],
    guides: [
      { title: "How to Grow Instagram Fast in 2025", body: "Consistency, Reels, and strategic hashtags are the three pillars. Post 5× per week, use 10–15 niche hashtags, and create short-form video Reels — these get 3× the organic reach of static posts." },
      { title: "Best Instagram Hashtag Strategy", body: "Mix broad (1M+ posts), niche (100K–500K), and micro (10K–50K) hashtags. Avoid banned hashtags and rotate sets every 30 days to prevent shadow-banning." },
      { title: "Instagram Algorithm Explained", body: "Instagram's algorithm prioritizes saves, shares, and comments over likes. Ask questions in your captions, create shareable infographics, and respond to every comment within the first hour." },
    ],
  },
  youtube: {
    intro: `YouTube is the second largest search engine in the world, making it the ultimate platform for long-form content, education, and monetization. With 500 hours of video uploaded every minute, standing out requires both great content and strategic growth. GrowthPulse helps YouTube creators reach the subscriber thresholds needed for monetization and brand partnerships — faster.`,
    faqs: [
      { q: "Will buying subscribers affect my monetization?", a: "Our premium real subscriber packages are monetization-safe. Avoid mixing with very cheap bot services from elsewhere." },
      { q: "What's the YouTube Partner Program threshold?", a: "1,000 subscribers + 4,000 watch hours (or 10M Shorts views) in the past 12 months." },
      { q: "Do you offer YouTube watch hours?", a: "Yes — we offer targeted watch hours from real viewers to help you hit the 4,000-hour monetization threshold." },
    ],
    guides: [
      { title: "YouTube SEO: Rank Your Videos in 2025", body: "Use your target keyword in the title (first 60 characters), description (first 200 characters), and 2–3 tags. Thumbnails with faces and contrasting colors increase click-through rates by up to 38%." },
      { title: "How to Get 1,000 YouTube Subscribers Fast", body: "Post weekly, create series-based content, add end screens promoting your channel, and collaborate with creators in adjacent niches." },
    ],
  },
  tiktok: {
    intro: `TikTok has become the fastest-growing social media platform in history, with over 1 billion monthly active users. Its algorithm is uniquely meritocratic — new accounts can go viral overnight. But having an established following dramatically increases your chances of being pushed to the For You Page (FYP) consistently. GrowthPulse's TikTok growth services help you build the social proof needed to accelerate organic discovery.`,
    faqs: [
      { q: "Do TikTok followers help with the algorithm?", a: "Yes — accounts with higher follower counts get prioritized distribution when TikTok tests new videos." },
      { q: "Can I buy TikTok views for specific videos?", a: "Yes — specify the video URL when ordering to direct views to a specific post." },
    ],
    guides: [
      { title: "How to Go Viral on TikTok in 2025", body: "Hook viewers in the first 0.5 seconds, use trending sounds, and post during peak hours (6–10 PM local time). Reply to comments with video responses to multiply your content output." },
    ],
  },
  twitter: {
    intro: `Twitter (now X) remains the premier platform for real-time conversation, news, and thought leadership. A strong Twitter presence signals credibility and opens doors to partnerships, media coverage, and direct audience engagement. GrowthPulse offers premium Twitter/X follower and engagement packages to help you build the authority your brand deserves.`,
    faqs: [
      { q: "Will my new followers engage with my content?", a: "Premium real follower packages include accounts that actively use the platform. Fast packages prioritize speed over engagement." },
    ],
    guides: [
      { title: "Twitter Growth Strategy for 2025", body: "Tweet 3–5× per day, engage with trending topics in your niche, and post long-form thread content — threads get 3× more impressions than single tweets." },
    ],
  },
  facebook: {
    intro: `Facebook remains the world's largest social network with over 3 billion monthly active users. For businesses, a strong Facebook page with significant followers and engagement is essential for local discovery, paid ad performance, and community building. GrowthPulse's Facebook growth services help brands build the social proof needed to convert visitors into customers.`,
    faqs: [
      { q: "Can I buy followers for a Facebook business page?", a: "Yes — enter your page URL when ordering. We support both personal profiles and business pages." },
    ],
    guides: [
      { title: "Facebook Business Page Growth in 2025", body: "Post a mix of video (3× more reach), carousels (drives engagement), and native articles. Use Facebook Groups to build community around your brand's topic." },
    ],
  },
};

function SeoSection({ platform }: { platform: string }) {
  const content = SEO_CONTENT[platform] ?? SEO_CONTENT.instagram;
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="mt-16 space-y-10 border-t border-white/5 pt-12">
      <div className="max-w-3xl">
        <h2 className="text-2xl font-bold mb-4 capitalize">{platform} Marketing Services</h2>
        <p className="text-muted-foreground leading-relaxed">{content.intro}</p>
      </div>

      {/* Guides */}
      <div>
        <h2 className="text-xl font-semibold mb-5 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" /> Growth Guides & Tutorials
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {content.guides.map((g, i) => (
            <div key={i} className="p-5 rounded-xl border border-white/5 bg-card">
              <h3 className="font-semibold text-sm mb-2">{g.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{g.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div>
        <h2 className="text-xl font-semibold mb-5 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-primary" /> Frequently Asked Questions
        </h2>
        <div className="space-y-2 max-w-2xl">
          {content.faqs.map((faq, i) => (
            <div key={i} className="rounded-xl border border-white/5 bg-card overflow-hidden">
              <button
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-3 text-sm font-medium hover:bg-white/5 transition-colors"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span>{faq.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground" />}
              </button>
              {openFaq === i && (
                <div className="px-5 pb-4 text-xs text-muted-foreground leading-relaxed border-t border-white/5 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Authority links */}
      <div className="p-5 rounded-xl border border-white/5 bg-card/50">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <ExternalLink className="w-4 h-4 text-primary" /> Further Reading from Industry Leaders
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            { url: "https://sproutsocial.com/insights/", label: "Sprout Social Insights" },
            { url: "https://buffer.com/resources/", label: "Buffer Resources" },
            { url: "https://hootsuite.com/resources/", label: "Hootsuite Blog" },
            { url: "https://later.com/blog/", label: "Later Blog" },
            { url: "https://socialmediaexaminer.com/", label: "Social Media Examiner" },
          ].map((link, i) => (
            <a
              key={i}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs bg-background border border-white/10 text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors"
            >
              <ExternalLink className="w-2.5 h-2.5" />
              {link.label}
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
  const gradient = PLATFORM_GRADIENTS[platform] ?? "from-primary/20 to-background";
  const accent = PLATFORM_ACCENT[platform] ?? "text-primary";
  const seo = PLATFORM_SEO[platform] ?? { title: `${platform} Services`, desc: `Buy ${platform} followers and engagement.`, keywords: `buy ${platform} followers` };

  return (
    <div className="min-h-screen bg-background">
      <SeoHead title={seo.title} description={seo.desc} keywords={seo.keywords} />
      <PublicNav />

      {/* Platform Hero */}
      <div className={`relative overflow-hidden border-b border-white/5 bg-gradient-to-br ${gradient}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-card border border-white/10 flex items-center justify-center shrink-0">
              <Icon className={`w-6 h-6 ${accent}`} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold capitalize">{platform} Services</h1>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">Live</Badge>
              </div>
              <p className="text-muted-foreground text-sm max-w-xl">{seo.desc}</p>
            </div>
          </div>

          {/* Platform stat strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: Zap, label: "Avg Start Time", value: "< 60s" },
              { icon: Users, label: "Orders Delivered", value: "48K+" },
              { icon: ShieldCheck, label: "Retention", value: "30-Day" },
              { icon: Globe, label: "Payment Methods", value: "40+" },
            ].map(({ icon: Ic, label, value }) => (
              <div key={label} className="flex items-center gap-2.5 p-3 rounded-xl bg-card/60 border border-white/5">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Ic className="w-3.5 h-3.5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold">{value}</p>
                  <p className="text-[10px] text-muted-foreground">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Category tabs */}
        <div className="flex gap-2 flex-wrap mb-8">
          <button
            onClick={() => setActiveCategory(undefined)}
            className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
              activeCategory === undefined
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-white/5 text-muted-foreground hover:text-foreground"
            }`}
            data-testid="filter-all"
          >
            All Services
          </button>
          {catLoading
            ? [...Array(4)].map((_, i) => <Skeleton key={i} className="w-24 h-8 rounded-md" />)
            : platformCategories.map(c => (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(c.id)}
                  className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                    activeCategory === c.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-white/5 text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`filter-category-${c.id}`}
                >
                  {c.name}
                </button>
              ))}
        </div>

        {/* Offers grid */}
        {offersLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : (offers ?? []).length === 0 ? (
          <div className="text-center py-20">
            <Globe className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No packages available yet. Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(offers ?? []).map((offer, idx) => {
              const features = parseFeaturesJson(offer.featuresJson ?? null);
              const delivery = getDeliveryLabel(offer.title);
              const popular = getPopularBadge(idx, offer.title);
              const pricePerK = Number(offer.retailPricePerK);
              const minPrice = (pricePerK * offer.minQuantity / 1000).toFixed(2);

              return (
                <div
                  key={offer.id}
                  className={`group relative p-5 rounded-xl border transition-all duration-200 flex flex-col overflow-hidden
                    ${popular?.label === "Most Popular"
                      ? "border-primary/40 bg-primary/5 shadow-lg shadow-primary/10"
                      : "border-white/5 bg-card hover:border-primary/20"
                    }`}
                  data-testid={`card-offer-${offer.id}`}
                >
                  {/* Background orb */}
                  <div className="absolute top-0 right-0 w-36 h-36 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-primary/10 transition-colors" />

                  {/* Popular badge */}
                  {popular && (
                    <div className="absolute top-0 left-0 right-0">
                      <div className={`text-center text-[10px] font-semibold py-1 px-2 ${popular.className} border-b`}>
                        {popular.label}
                      </div>
                    </div>
                  )}

                  <div className={`flex flex-col flex-1 ${popular ? "mt-6" : ""}`}>
                    <div className="flex items-start justify-between mb-3 relative">
                      <h3 className="font-semibold text-sm leading-snug pr-2">{offer.title}</h3>
                      <Badge variant="secondary" className="shrink-0 text-[10px] border-0 bg-card-foreground/5 text-muted-foreground flex items-center gap-1 whitespace-nowrap">
                        <Clock className="w-2.5 h-2.5" /> {delivery}
                      </Badge>
                    </div>

                    {offer.description && (
                      <p className="text-xs text-muted-foreground mb-3 leading-relaxed line-clamp-2">{offer.description}</p>
                    )}

                    {features.length > 0 && (
                      <ul className="space-y-1.5 mb-4 flex-1">
                        {features.slice(0, 4).map((f: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                            <ShieldCheck className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Rating stars */}
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < 4 ? "text-amber-400 fill-amber-400" : "text-amber-400/40"}`} />
                      ))}
                      <span className="text-[10px] text-muted-foreground ml-1">4.8 (2.1K reviews)</span>
                    </div>

                    <div className="pt-3 border-t border-white/5 flex items-center justify-between relative">
                      <div>
                        <div className="text-lg font-bold text-foreground leading-none">
                          from ${minPrice}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          ${pricePerK.toFixed(2)}/1K · {offer.minQuantity.toLocaleString()}–{offer.maxQuantity.toLocaleString()}
                        </div>
                      </div>
                      <Link href={`/order/${offer.id}`}>
                        <Button
                          size="sm"
                          className={`gap-1.5 text-xs ${popular?.label === "Most Popular" ? "" : "bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/20"}`}
                          variant={popular?.label === "Most Popular" ? "default" : "ghost"}
                          data-testid={`button-order-${offer.id}`}
                        >
                          Buy Now <ArrowRight className="w-3 h-3" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Trust bar */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 p-5 rounded-xl border border-white/5 bg-card/30">
          {[
            { icon: ShieldCheck, text: "No password ever required" },
            { icon: Zap, text: "Delivery starts in 60 seconds" },
            { icon: Award, text: "30-day retention guarantee" },
            { icon: BarChart2, text: "Real-time order tracking" },
          ].map(({ icon: Ic, text }) => (
            <div key={text} className="flex items-center gap-2 text-xs text-muted-foreground">
              <Ic className="w-3.5 h-3.5 text-primary shrink-0" />
              {text}
            </div>
          ))}
        </div>

        {/* SEO content */}
        <SeoSection platform={platform} />
      </div>
    </div>
  );
}
