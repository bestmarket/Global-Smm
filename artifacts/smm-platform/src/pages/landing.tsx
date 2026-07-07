import { Link } from "wouter";
import { useListPlatforms } from "@workspace/api-client-react";
import {
  ArrowRight, Zap, Shield, Clock, Star, Check, ChevronRight, Linkedin,
} from "lucide-react";
import {
  SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook,
  SiPinterest, SiSnapchat, SiTwitch, SiTelegram, SiThreads, SiSpotify,
} from "react-icons/si";
import PublicNav from "@/components/public-nav";
import SeoHead from "@/components/seo-head";
import { useEffect, useState } from "react";

const PLATFORM_CONFIG: Record<string, {
  label: string;
  Icon: React.ComponentType<any>;
  iconColor: string;
  bg: string;
  lightBg: string;
  border: string;
  accent: string;
  services: string[];
  startPrice: string;
}> = {
  instagram: {
    label: "Instagram",
    Icon: SiInstagram,
    iconColor: "text-white",
    bg: "bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400",
    lightBg: "bg-pink-50",
    border: "border-pink-100",
    accent: "text-pink-600",
    services: ["Followers", "Likes", "Views", "Comments"],
    startPrice: "$0.79",
  },
  youtube: {
    label: "YouTube",
    Icon: SiYoutube,
    iconColor: "text-white",
    bg: "bg-red-500",
    lightBg: "bg-red-50",
    border: "border-red-100",
    accent: "text-red-600",
    services: ["Subscribers", "Views", "Watch Hours", "Likes"],
    startPrice: "$0.75",
  },
  tiktok: {
    label: "TikTok",
    Icon: SiTiktok,
    iconColor: "text-white",
    bg: "bg-slate-800",
    lightBg: "bg-slate-50",
    border: "border-slate-200",
    accent: "text-slate-700",
    services: ["Followers", "Views", "Likes", "Shares"],
    startPrice: "$0.09",
  },
  twitter: {
    label: "X / Twitter",
    Icon: SiX,
    iconColor: "text-white",
    bg: "bg-slate-900",
    lightBg: "bg-slate-50",
    border: "border-slate-200",
    accent: "text-slate-800",
    services: ["Followers", "Likes", "Retweets", "Impressions"],
    startPrice: "$1.29",
  },
  facebook: {
    label: "Facebook",
    Icon: SiFacebook,
    iconColor: "text-white",
    bg: "bg-blue-600",
    lightBg: "bg-blue-50",
    border: "border-blue-100",
    accent: "text-blue-600",
    services: ["Followers", "Post Likes", "Video Views", "Reviews"],
    startPrice: "$0.19",
  },
  linkedin: {
    label: "LinkedIn",
    Icon: Linkedin,
    iconColor: "text-white",
    bg: "bg-sky-700",
    lightBg: "bg-sky-50",
    border: "border-sky-100",
    accent: "text-sky-700",
    services: ["Followers", "Post Likes", "Connections", "Views"],
    startPrice: "$1.49",
  },
  pinterest: {
    label: "Pinterest",
    Icon: SiPinterest,
    iconColor: "text-white",
    bg: "bg-rose-600",
    lightBg: "bg-rose-50",
    border: "border-rose-100",
    accent: "text-rose-600",
    services: ["Followers", "Repins", "Board Likes", "Views"],
    startPrice: "$0.59",
  },
  snapchat: {
    label: "Snapchat",
    Icon: SiSnapchat,
    iconColor: "text-black",
    bg: "bg-yellow-400",
    lightBg: "bg-yellow-50",
    border: "border-yellow-100",
    accent: "text-yellow-700",
    services: ["Followers", "Views", "Story Views", "Subscribers"],
    startPrice: "$0.89",
  },
  twitch: {
    label: "Twitch",
    Icon: SiTwitch,
    iconColor: "text-white",
    bg: "bg-purple-600",
    lightBg: "bg-purple-50",
    border: "border-purple-100",
    accent: "text-purple-600",
    services: ["Followers", "Viewers", "Clip Views", "Channel Points"],
    startPrice: "$0.99",
  },
  telegram: {
    label: "Telegram",
    Icon: SiTelegram,
    iconColor: "text-white",
    bg: "bg-cyan-500",
    lightBg: "bg-cyan-50",
    border: "border-cyan-100",
    accent: "text-cyan-600",
    services: ["Members", "Post Views", "Reactions", "Shares"],
    startPrice: "$0.49",
  },
  threads: {
    label: "Threads",
    Icon: SiThreads,
    iconColor: "text-white",
    bg: "bg-gray-900",
    lightBg: "bg-gray-50",
    border: "border-gray-200",
    accent: "text-gray-700",
    services: ["Followers", "Likes", "Reposts", "Comments"],
    startPrice: "$0.69",
  },
  spotify: {
    label: "Spotify",
    Icon: SiSpotify,
    iconColor: "text-white",
    bg: "bg-emerald-500",
    lightBg: "bg-emerald-50",
    border: "border-emerald-100",
    accent: "text-emerald-600",
    services: ["Followers", "Streams", "Playlist Saves", "Monthly Listeners"],
    startPrice: "$0.99",
  },
};

const TICKER_ITEMS = [
  { user: "jessica_m", action: "received 500 Instagram followers", time: "2m" },
  { user: "theartist.co", action: "boosted their TikTok views", time: "5m" },
  { user: "brandhouse", action: "got 10K YouTube views", time: "8m" },
  { user: "contentking", action: "purchased 1,000 Instagram likes", time: "11m" },
  { user: "grow_my_brand", action: "received 2,500 TikTok followers", time: "14m" },
  { user: "layla.creates", action: "boosted their Instagram Reels", time: "17m" },
  { user: "startupiq", action: "ordered YouTube subscribers", time: "20m" },
  { user: "chef.marco_", action: "received 300 Facebook page likes", time: "23m" },
  { user: "musicpromo_hq", action: "boosted 15K Twitter impressions", time: "27m" },
  { user: "nova.style", action: "received 1K Instagram story views", time: "30m" },
  { user: "linktree.pro", action: "got 800 LinkedIn connections", time: "33m" },
  { user: "twitch.streamer", action: "boosted their Twitch viewers", time: "36m" },
];

const TESTIMONIALS = [
  {
    name: "Sarah K.",
    handle: "@sarah.brand",
    rating: 5,
    text: "GrowthPulse is the real deal. I ordered 1,000 Instagram followers and they started arriving within a minute. My engagement went up noticeably. Highly recommend!",
    platform: "Instagram",
    avatar: "SK",
    avatarBg: "bg-pink-100 text-pink-600",
  },
  {
    name: "Marcus T.",
    handle: "@marcustv",
    rating: 5,
    text: "Incredible service. I needed YouTube watch hours to hit monetization and their package delivered exactly what was promised. My channel got approved within 3 weeks.",
    platform: "YouTube",
    avatar: "MT",
    avatarBg: "bg-red-100 text-red-600",
  },
  {
    name: "Aria Chen",
    handle: "@ariabeauty",
    rating: 5,
    text: "I was skeptical at first but after trying the free trial I was blown away. The followers are real looking and the delivery is gradual. My account looks completely natural.",
    platform: "TikTok",
    avatar: "AC",
    avatarBg: "bg-purple-100 text-purple-600",
  },
  {
    name: "James R.",
    handle: "@jamesrfitness",
    rating: 5,
    text: "As a fitness influencer I needed to build credibility fast. GrowthPulse helped me get to 10K and brand deals started rolling in. Worth every penny.",
    platform: "Instagram",
    avatar: "JR",
    avatarBg: "bg-emerald-100 text-emerald-600",
  },
  {
    name: "Daniel M.",
    handle: "@djdaniel_beats",
    rating: 5,
    text: "Boosted my Spotify monthly listeners by 50K in just two weeks. My tracks are being discovered organically now. GrowthPulse is a game changer for musicians.",
    platform: "Spotify",
    avatar: "DM",
    avatarBg: "bg-emerald-100 text-emerald-600",
  },
  {
    name: "Priya S.",
    handle: "@priya.linkin",
    rating: 5,
    text: "Got 2,000 LinkedIn followers in a week. My posts are getting way more impressions and I've landed three new B2B clients from it. The ROI is insane.",
    platform: "LinkedIn",
    avatar: "PS",
    avatarBg: "bg-sky-100 text-sky-600",
  },
];

const HOW_IT_WORKS = [
  { step: "1", title: "Choose your platform", desc: "Select from 12 major social networks including Instagram, YouTube, TikTok, Twitch, Spotify and more." },
  { step: "2", title: "Pick your package", desc: "Browse packages by category — followers, views, likes, streams. Choose quantity and checkout in seconds." },
  { step: "3", title: "Watch your growth", desc: "Delivery starts within 60 seconds. Track your order in real-time with your unique order ID." },
];

function ActivityTicker() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIndex(i => (i + 1) % TICKER_ITEMS.length), 3000);
    return () => clearInterval(t);
  }, []);
  const item = TICKER_ITEMS[index];
  return (
    <div className="bg-gray-900 text-white py-2.5 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-3">
        <span className="shrink-0 text-xs font-bold text-primary uppercase tracking-widest">Live</span>
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
        <span className="text-xs text-gray-300 truncate">
          <span className="font-semibold text-white">{item.user}</span> {item.action} · {item.time} ago
        </span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { data: livePlatforms } = useListPlatforms();

  const displayPlatforms = livePlatforms
    ? livePlatforms.map(p => ({ slug: p.slug, config: PLATFORM_CONFIG[p.slug] ?? null, displayName: p.displayName })).filter(p => p.config)
    : Object.entries(PLATFORM_CONFIG).map(([slug, config]) => ({ slug, config, displayName: config.label }));

  return (
    <div className="min-h-screen bg-white">
      <PublicNav />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-gray-950 text-white pt-24 pb-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_40%_0%,rgba(99,102,241,0.15),transparent_60%)]" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/15 border border-primary/30 text-xs font-semibold text-primary mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              12 Platforms · 100K+ Orders Delivered
            </div>
            <h1 className="text-5xl sm:text-6xl font-extrabold leading-[1.08] tracking-tight mb-6">
              Grow any social<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-violet-400 to-pink-400">platform, instantly</span>
            </h1>
            <p className="text-lg text-gray-400 mb-10 max-w-xl leading-relaxed">
              Enterprise-grade SMM services for Instagram, YouTube, TikTok, Spotify, Twitch and 7 more platforms. Real engagement, instant delivery, 30-day guarantee.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/services/instagram">
                <button className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40">
                  Start Growing <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/free-trial">
                <button className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-all border border-white/15">
                  <Zap className="w-4 h-4 text-primary" /> Free Trial
                </button>
              </Link>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
            {[
              { value: "12+", label: "Platforms" },
              { value: "12M+", label: "Orders Delivered" },
              { value: "4.9 ★", label: "Average Rating" },
              { value: "500K+", label: "Happy Customers" },
            ].map(({ value, label }) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="text-2xl font-extrabold text-white">{value}</div>
                <div className="text-xs text-gray-400 mt-1 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ActivityTicker />

      {/* Platforms */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Choose your platform</h2>
            <p className="text-gray-500 text-base">Premium growth services for every major social network</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
            {displayPlatforms.map(({ slug, config, displayName }) => {
              if (!config) return null;
              const { Icon, iconColor, bg, lightBg, border, accent, services, startPrice } = config;
              return (
                <Link
                  key={slug}
                  href={`/services/${slug}`}
                  className={`group relative p-4 rounded-2xl border ${border} ${lightBg} hover:shadow-md transition-all duration-200 hover:-translate-y-0.5`}
                >
                  <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3 shadow-sm`}>
                    <Icon className={`w-5 h-5 ${iconColor}`} />
                  </div>
                  <div className="font-bold text-gray-900 mb-0.5 text-sm leading-tight">{displayName}</div>
                  <div className={`text-xs font-semibold ${accent} mb-2`}>from {startPrice}</div>
                  <ul className="space-y-0.5">
                    {services.slice(0, 3).map(s => (
                      <li key={s} className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Check className="w-2.5 h-2.5 text-gray-400 shrink-0" />
                        {s}
                      </li>
                    ))}
                  </ul>
                  <div className={`mt-3 flex items-center gap-1 text-xs font-semibold ${accent} group-hover:gap-2 transition-all`}>
                    View <ChevronRight className="w-3 h-3" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50 border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">How it works</h2>
            <p className="text-gray-500 text-base">Get started in under 2 minutes</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map(({ step, title, desc }) => (
              <div key={step} className="relative text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary text-white font-extrabold text-xl flex items-center justify-center mx-auto mb-5 shadow-md shadow-indigo-200/50">
                  {step}
                </div>
                <h3 className="font-bold text-gray-900 mb-2 text-lg">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Features */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Why GrowthPulse?</h2>
            <p className="text-gray-500 text-base">The most trusted SMM platform for creators, brands, and agencies</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Zap, title: "Instant Delivery", desc: "Orders start within 60 seconds of payment. No waiting, no delays." },
              { icon: Shield, title: "30-Day Guarantee", desc: "If your numbers drop within 30 days, we refill for free — no questions asked." },
              { icon: Clock, title: "24/7 Support", desc: "Our support team responds within 15 minutes, any time of day or night." },
              { icon: Star, title: "Real Engagement", desc: "Premium packages use real, high-quality accounts for maximum credibility." },
              { icon: Check, title: "No Password Needed", desc: "We only need your username or post link — we never ask for your password." },
              { icon: ArrowRight, title: "All Payment Methods", desc: "Card, Apple Pay, Google Pay, crypto, M-Pesa, Paystack, Flutterwave and more." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50 border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Loved by creators worldwide</h2>
            <p className="text-gray-500 text-base">Join 500,000+ happy customers across 12 platforms</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TESTIMONIALS.map(({ name, handle, rating, text, platform, avatar, avatarBg }) => (
              <div key={handle} className="p-5 rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex items-start gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-full ${avatarBg} font-bold text-sm flex items-center justify-center shrink-0`}>
                    {avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-sm">{name}</p>
                    <p className="text-xs text-gray-400">{handle} · {platform}</p>
                  </div>
                </div>
                <div className="flex gap-0.5 mb-3">
                  {[...Array(rating)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-indigo-950 via-slate-900 to-gray-950 text-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-extrabold mb-4">Ready to grow?</h2>
          <p className="text-gray-400 mb-8 text-base">Start with a free trial or browse packages for your platform.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/services/instagram">
              <button className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-8 py-3.5 rounded-full font-semibold text-sm transition-all shadow-lg shadow-primary/25">
                Browse Services <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <Link href="/free-trial">
              <button className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white px-8 py-3.5 rounded-full font-semibold text-sm transition-all border border-white/15">
                <Zap className="w-4 h-4 text-primary" /> Free Trial
              </button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-white border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">GrowthPulse</span>
          </div>
          <p className="text-xs text-gray-400">© {new Date().getFullYear()} GrowthPulse. All rights reserved.</p>
          <div className="flex gap-5">
            {["Terms", "Privacy", "Support"].map(l => (
              <a key={l} href="#" className="text-xs text-gray-400 hover:text-gray-700 transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
