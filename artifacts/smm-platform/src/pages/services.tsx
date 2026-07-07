import { useParams, Link, useLocation } from "wouter";
import {
  useListPlatforms, useListCategories, useListOffers,
  getListCategoriesQueryKey, getListOffersQueryKey,
} from "@workspace/api-client-react";
import { useState } from "react";
import {
  ArrowRight, Zap, ShieldCheck, Clock, Globe, Star, TrendingUp,
  BarChart2, Award, CheckCircle2, ChevronDown, ChevronUp, ExternalLink, Check,
  Linkedin, ChevronRight,
} from "lucide-react";
import {
  SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook,
  SiPinterest, SiSnapchat, SiTwitch, SiTelegram, SiThreads, SiSpotify,
} from "react-icons/si";
import { Skeleton } from "@/components/ui/skeleton";
import SeoHead from "@/components/seo-head";
import PublicNav from "@/components/public-nav";

const PLATFORM_CONFIG: Record<string, {
  label: string;
  Icon: React.ComponentType<any>;
  iconBg: string;
  heroBg: string;
  badgeBg: string;
  badgeText: string;
  accentColor: string;
}> = {
  instagram: {
    label: "Instagram",
    Icon: SiInstagram,
    iconBg: "bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400",
    heroBg: "from-pink-50 via-rose-50 to-orange-50",
    badgeBg: "bg-pink-100",
    badgeText: "text-pink-700",
    accentColor: "text-pink-600",
  },
  youtube: {
    label: "YouTube",
    Icon: SiYoutube,
    iconBg: "bg-red-500",
    heroBg: "from-red-50 to-rose-50",
    badgeBg: "bg-red-100",
    badgeText: "text-red-700",
    accentColor: "text-red-600",
  },
  tiktok: {
    label: "TikTok",
    Icon: SiTiktok,
    iconBg: "bg-slate-800",
    heroBg: "from-slate-50 to-gray-50",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-700",
    accentColor: "text-slate-700",
  },
  twitter: {
    label: "X / Twitter",
    Icon: SiX,
    iconBg: "bg-slate-900",
    heroBg: "from-slate-50 to-sky-50",
    badgeBg: "bg-sky-100",
    badgeText: "text-sky-700",
    accentColor: "text-sky-600",
  },
  x: {
    label: "X / Twitter",
    Icon: SiX,
    iconBg: "bg-slate-900",
    heroBg: "from-slate-50 to-sky-50",
    badgeBg: "bg-sky-100",
    badgeText: "text-sky-700",
    accentColor: "text-sky-600",
  },
  facebook: {
    label: "Facebook",
    Icon: SiFacebook,
    iconBg: "bg-blue-600",
    heroBg: "from-blue-50 to-indigo-50",
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-700",
    accentColor: "text-blue-600",
  },
  linkedin: {
    label: "LinkedIn",
    Icon: Linkedin,
    iconBg: "bg-sky-700",
    heroBg: "from-sky-50 to-blue-50",
    badgeBg: "bg-sky-100",
    badgeText: "text-sky-700",
    accentColor: "text-sky-700",
  },
  pinterest: {
    label: "Pinterest",
    Icon: SiPinterest,
    iconBg: "bg-rose-600",
    heroBg: "from-rose-50 to-pink-50",
    badgeBg: "bg-rose-100",
    badgeText: "text-rose-700",
    accentColor: "text-rose-600",
  },
  snapchat: {
    label: "Snapchat",
    Icon: SiSnapchat,
    iconBg: "bg-yellow-400",
    heroBg: "from-yellow-50 to-amber-50",
    badgeBg: "bg-yellow-100",
    badgeText: "text-yellow-700",
    accentColor: "text-yellow-700",
  },
  twitch: {
    label: "Twitch",
    Icon: SiTwitch,
    iconBg: "bg-purple-600",
    heroBg: "from-purple-50 to-violet-50",
    badgeBg: "bg-purple-100",
    badgeText: "text-purple-700",
    accentColor: "text-purple-600",
  },
  telegram: {
    label: "Telegram",
    Icon: SiTelegram,
    iconBg: "bg-cyan-500",
    heroBg: "from-cyan-50 to-sky-50",
    badgeBg: "bg-cyan-100",
    badgeText: "text-cyan-700",
    accentColor: "text-cyan-600",
  },
  threads: {
    label: "Threads",
    Icon: SiThreads,
    iconBg: "bg-gray-900",
    heroBg: "from-gray-50 to-slate-50",
    badgeBg: "bg-gray-100",
    badgeText: "text-gray-700",
    accentColor: "text-gray-700",
  },
  spotify: {
    label: "Spotify",
    Icon: SiSpotify,
    iconBg: "bg-emerald-500",
    heroBg: "from-emerald-50 to-green-50",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-700",
    accentColor: "text-emerald-600",
  },
};

function getDeliveryLabel(title: string): string {
  if (/instant|fast/i.test(title)) return "Instant";
  if (/premium|real|organic/i.test(title)) return "2–5 Days";
  return "Instant";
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
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const label = PLATFORM_CONFIG[platform]?.label ?? platform.charAt(0).toUpperCase() + platform.slice(1);

  const faqs = [
    { q: `Is it safe to buy ${label} followers?`, a: `Yes — GrowthPulse uses gradual, organic-looking delivery. We never require your password.` },
    { q: "Will the followers drop?", a: "All packages include a 30-day retention guarantee. If your count drops, we refill automatically." },
    { q: "How fast does delivery start?", a: "Instant packages start within 60 seconds of payment. Premium packages begin within 1–3 hours." },
    { q: "What payment methods are accepted?", a: "Card, Apple Pay, Google Pay (Paddle), Paystack (NGN/GHS), Flutterwave, and crypto via NOWPayments." },
  ];

  return (
    <div className="mt-12 space-y-10 border-t border-gray-100 pt-10">
      <div className="max-w-3xl">
        <h2 className="text-xl font-bold text-gray-900 mb-3 capitalize">{label} Marketing Services</h2>
        <p className="text-gray-500 text-sm leading-relaxed">
          GrowthPulse helps creators, brands and agencies grow their {label} presence with real engagement. Instant delivery, premium quality, and a 30-day guarantee on every order.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" /> Frequently Asked Questions
        </h2>
        <div className="space-y-2 max-w-2xl">
          {faqs.map((faq, i) => (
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
                <div className="px-5 pb-4 text-sm text-gray-500 leading-relaxed border-t border-gray-50 pt-3">{faq.a}</div>
              )}
            </div>
          ))}
        </div>
      </div>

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
  const [, navigate] = useLocation();
  const platform = params.platform ?? "instagram";

  const { data: platforms, isLoading: platformsLoading } = useListPlatforms();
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

  const cfg = PLATFORM_CONFIG[platform] ?? PLATFORM_CONFIG.instagram;
  const { Icon, iconBg, heroBg, accentColor } = cfg;
  const displayName = currentPlatform?.displayName ?? cfg.label;

  return (
    <div className="min-h-screen bg-white">
      <SeoHead
        title={`Buy ${displayName} Followers, Likes & More`}
        description={`Boost your ${displayName} presence with real followers, likes, and views. Instant start, 30-day guarantee.`}
        keywords={`buy ${displayName.toLowerCase()} followers, ${displayName.toLowerCase()} likes, ${displayName.toLowerCase()} views`}
      />
      <PublicNav />

      <div className="flex min-h-[calc(100vh-64px)]">
        {/* ─── Desktop Platform Sidebar ─── */}
        <aside className="hidden lg:flex flex-col w-[200px] xl:w-[220px] shrink-0 border-r border-gray-100 bg-gray-50/50 py-4 sticky top-16 h-[calc(100vh-64px)] overflow-y-auto">
          <p className="px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Platforms</p>
          {platformsLoading
            ? [...Array(8)].map((_, i) => <div key={i} className="mx-3 mb-1 h-9 rounded-xl bg-gray-100 animate-pulse" />)
            : (platforms ?? []).map(p => {
                const pc = PLATFORM_CONFIG[p.slug];
                if (!pc) return null;
                const PIcon = pc.Icon;
                const isActive = p.slug === platform;
                return (
                  <Link key={p.slug} href={`/services/${p.slug}`}
                    onClick={() => setActiveCategory(undefined)}
                    className={`mx-2 mb-0.5 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? "bg-white shadow-sm border border-gray-200 text-gray-900"
                        : "text-gray-500 hover:bg-white hover:text-gray-800 hover:shadow-sm"
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg ${pc.iconBg} flex items-center justify-center shrink-0`}>
                      <PIcon className={`w-3.5 h-3.5 ${p.slug === "snapchat" ? "text-black" : "text-white"}`} />
                    </div>
                    <span className="truncate">{p.displayName}</span>
                    {isActive && <ChevronRight className="w-3 h-3 text-primary ml-auto shrink-0" />}
                  </Link>
                );
              })}
        </aside>

        {/* ─── Main Content ─── */}
        <main className="flex-1 min-w-0">
          {/* Mobile platform strip */}
          <div className="lg:hidden border-b border-gray-100 bg-white sticky top-16 z-20">
            <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-hide">
              {(platforms ?? []).map(p => {
                const pc = PLATFORM_CONFIG[p.slug];
                if (!pc) return null;
                const PIcon = pc.Icon;
                const isActive = p.slug === platform;
                return (
                  <Link key={p.slug} href={`/services/${p.slug}`}
                    onClick={() => setActiveCategory(undefined)}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl shrink-0 transition-all ${
                      isActive ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg ${isActive ? "bg-white/20" : pc.iconBg} flex items-center justify-center`}>
                      <PIcon className={`w-3.5 h-3.5 ${isActive ? "text-white" : p.slug === "snapchat" ? "text-black" : "text-white"}`} />
                    </div>
                    <span className="text-[10px] font-semibold whitespace-nowrap">{p.displayName}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Platform Hero */}
          <div className={`bg-gradient-to-br ${heroBg} border-b border-gray-100`}>
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
                <div className={`w-14 h-14 rounded-2xl ${iconBg} flex items-center justify-center shrink-0 shadow-md`}>
                  <Icon className={`w-7 h-7 ${platform === "snapchat" ? "text-black" : "text-white"}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-2xl font-extrabold text-gray-900">{displayName} Services</h1>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">● Live</span>
                  </div>
                  <p className="text-gray-500 text-sm max-w-xl">
                    Real {displayName} growth — followers, likes, views, and more. Instant delivery, 30-day guarantee.
                  </p>
                </div>
              </div>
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

          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            {/* Category filter */}
            <div className="flex gap-2 flex-wrap mb-7">
              <button
                onClick={() => setActiveCategory(undefined)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeCategory === undefined ? "bg-gray-900 text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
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
                        activeCategory === c.id ? "bg-gray-900 text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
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
                <Globe className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-400 font-medium">No packages available yet for this platform.</p>
                <p className="text-gray-400 text-sm mt-1">Check back soon or try another category.</p>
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
                      className={`group relative flex flex-col rounded-2xl border overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-xl
                        ${isMostPopular ? "border-primary shadow-md shadow-indigo-100/60" : "border-gray-200 shadow-sm hover:border-gray-300"}`}
                    >
                      {badge && (
                        <div className={`${badge.bg} ${badge.text} text-center text-xs font-bold py-1.5 tracking-wide`}>
                          {badge.label}
                        </div>
                      )}

                      <div className="flex flex-col flex-1 p-5 bg-white">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3 gap-2">
                          <h3 className="font-bold text-gray-900 text-sm leading-snug">{offer.title}</h3>
                          <div className={`shrink-0 flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full whitespace-nowrap
                            ${delivery === "Instant" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                            <Zap className="w-2.5 h-2.5" /> {delivery}
                          </div>
                        </div>

                        {offer.description && (
                          <p className="text-xs text-gray-500 mb-3 leading-relaxed line-clamp-2">{offer.description}</p>
                        )}

                        {/* Quantity range visual */}
                        <div className="flex items-center gap-2 mb-3 p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                          <div className="text-center flex-1">
                            <p className="text-xs font-bold text-gray-900">{offer.minQuantity.toLocaleString()}</p>
                            <p className="text-[10px] text-gray-400">Min</p>
                          </div>
                          <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full w-1/3 bg-primary rounded-full" />
                          </div>
                          <div className="text-center flex-1">
                            <p className="text-xs font-bold text-gray-900">{offer.maxQuantity.toLocaleString()}</p>
                            <p className="text-[10px] text-gray-400">Max</p>
                          </div>
                        </div>

                        {features.length > 0 && (
                          <ul className="space-y-1.5 mb-4 flex-1">
                            {features.slice(0, 4).map((f: string, i: number) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                {f}
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="flex items-center gap-0.5 mb-4">
                          {[...Array(4)].map((_, i) => <Star key={i} className="w-3 h-3 text-amber-400 fill-amber-400" />)}
                          <Star className="w-3 h-3 text-amber-300 fill-amber-200" />
                          <span className="text-[10px] text-gray-400 ml-1">4.8 (2.1K)</span>
                        </div>

                        {/* Price + CTA */}
                        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-2xl font-extrabold text-gray-900">from ${minPrice}</div>
                            <div className="text-[10px] text-gray-400 mt-0.5">
                              ${pricePerK.toFixed(2)} per 1K
                            </div>
                          </div>
                          <Link href={`/order/${offer.id}`}>
                            <button className={`flex items-center gap-1.5 text-xs font-bold px-5 py-2.5 rounded-xl transition-all ${
                              isMostPopular
                                ? "bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/20"
                                : "bg-gray-900 text-white hover:bg-gray-700"
                            }`}>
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
            <div className="mt-10 flex flex-wrap justify-center gap-5 p-5 rounded-2xl bg-gray-50 border border-gray-100">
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

            <SeoSection platform={platform} />
          </div>
        </main>
      </div>
    </div>
  );
}
