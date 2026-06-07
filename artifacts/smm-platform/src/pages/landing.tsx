import { Link } from "wouter";
import { useListPlatforms, useListOffers } from "@workspace/api-client-react";
import { getListOffersQueryKey } from "@workspace/api-client-react";
import { ArrowRight, Zap, Shield, Clock, Star, Check, ChevronRight } from "lucide-react";
import { SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook } from "react-icons/si";
import PublicNav from "@/components/public-nav";
import { useEffect, useState } from "react";

const PLATFORM_CONFIG = [
  {
    slug: "instagram",
    label: "Instagram",
    Icon: SiInstagram,
    iconColor: "text-white",
    bg: "bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400",
    lightBg: "bg-pink-50",
    border: "border-pink-100",
    accent: "text-pink-600",
    services: ["Followers", "Likes", "Views", "Comments", "Saves"],
    startPrice: "$0.79",
  },
  {
    slug: "youtube",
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
  {
    slug: "tiktok",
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
  {
    slug: "twitter",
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
  {
    slug: "facebook",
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
];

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
    name: "Luna Digital",
    handle: "@lunadigital",
    rating: 5,
    text: "We manage 20+ client accounts. GrowthPulse's reliability and support is unmatched. Orders always start on time and the retention is great. Our agency's go-to.",
    platform: "Multi-platform",
    avatar: "LD",
    avatarBg: "bg-indigo-100 text-indigo-600",
  },
  {
    name: "Priya M.",
    handle: "@priyamakeup",
    rating: 5,
    text: "The TikTok views package pushed my tutorial video onto the FYP and I gained 5,000 organic followers from it. That's an ROI I didn't expect!",
    platform: "TikTok",
    avatar: "PM",
    avatarBg: "bg-cyan-100 text-cyan-600",
  },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Choose your service",
    desc: "Select your platform and the type of engagement you want — followers, likes, views, or comments.",
  },
  {
    step: "2",
    title: "Enter your details",
    desc: "Provide your username or post URL. No password ever required. Your account stays completely safe.",
  },
  {
    step: "3",
    title: "Watch your account grow",
    desc: "Payment is processed securely and delivery begins automatically within 60 seconds.",
  },
];

function ActivityTicker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="bg-gray-50 border-y border-gray-100 py-3 overflow-hidden">
      <div className="flex gap-0 ticker-scroll whitespace-nowrap">
        {doubled.map((item, i) => (
          <div key={i} className="inline-flex items-center gap-2 px-6 text-sm text-gray-600 shrink-0">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
            <span className="font-semibold text-gray-800">@{item.user}</span>
            <span>{item.action}</span>
            <span className="text-gray-400 text-xs">· {item.time} ago</span>
            <span className="text-gray-200 mx-2">|</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { data: platforms } = useListPlatforms();

  return (
    <div className="min-h-screen bg-white">
      <PublicNav />

      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/40 pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 relative text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-semibold px-4 py-2 rounded-full mb-8 border border-indigo-100">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
            Trusted by 500,000+ creators & businesses worldwide
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-tight tracking-tight text-gray-900 mb-5">
            Grow your social media{" "}
            <span className="text-gradient-indigo">the smart way.</span>
          </h1>

          <p className="text-lg text-gray-500 max-w-xl mx-auto mb-10 leading-relaxed">
            Buy real followers, likes, views, and comments for Instagram, TikTok, YouTube, and more. Instant delivery, guaranteed retention, no password required.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14">
            <Link href="/services/instagram" className="flex items-center gap-2 bg-primary text-white font-semibold px-7 py-3.5 rounded-full text-sm shadow-md shadow-indigo-200/60 hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-indigo-200/60 hover:-translate-y-0.5">
              Browse Services <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/free-trial" className="flex items-center gap-2 border border-gray-200 text-gray-700 font-semibold px-7 py-3.5 rounded-full text-sm hover:border-gray-300 hover:bg-gray-50 transition-all">
              <Zap className="w-4 h-4 text-primary" />
              Try for Free
            </Link>
          </div>

          {/* Trust row */}
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-gray-500 mb-14">
            {[
              "✓ No password required",
              "✓ Instant delivery",
              "✓ 30-day guarantee",
              "✓ 24/7 support",
            ].map(t => <span key={t} className="font-medium">{t}</span>)}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
            {[
              { value: "12M+", label: "Orders Delivered" },
              { value: "4.9 ★", label: "Average Rating" },
              { value: "500K+", label: "Happy Customers" },
            ].map(({ value, label }) => (
              <div key={label} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                <div className="text-2xl font-extrabold text-gray-900">{value}</div>
                <div className="text-xs text-gray-500 mt-1 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Activity Ticker */}
      <ActivityTicker />

      {/* Platforms */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Choose your platform</h2>
            <p className="text-gray-500 text-base">Premium growth services for every major social network</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {PLATFORM_CONFIG.map(({ slug, label, Icon, iconColor, bg, lightBg, border, accent, services, startPrice }) => (
              <Link
                key={slug}
                href={`/services/${slug}`}
                className={`group relative p-5 rounded-2xl border ${border} ${lightBg} hover:shadow-md transition-all duration-200 hover:-translate-y-0.5`}
              >
                <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center mb-4 shadow-sm`}>
                  <Icon className={`w-5 h-5 ${iconColor}`} />
                </div>
                <div className="font-bold text-gray-900 mb-1 text-base">{label}</div>
                <div className={`text-xs font-semibold ${accent} mb-3`}>from {startPrice}</div>
                <ul className="space-y-1">
                  {services.map(s => (
                    <li key={s} className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Check className="w-3 h-3 text-gray-400 shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
                <div className={`mt-4 flex items-center gap-1 text-xs font-semibold ${accent} group-hover:gap-2 transition-all`}>
                  View packages <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Zap, title: "Instant Delivery", desc: "Most orders begin within 60 seconds of payment confirmation. Watch your metrics climb in real time." },
              { icon: Shield, title: "Safe & Secure", desc: "We never ask for your password. Our delivery methods are designed to comply with platform guidelines." },
              { icon: Clock, title: "30-Day Guarantee", desc: "If your count drops by more than 5% within 30 days, we automatically refill at no extra cost." },
              { icon: Star, title: "Real Quality", desc: "Accounts with profile photos, posts, and activity. High retention, no bots, no fake-looking drops." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-6 rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50 border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">What our customers say</h2>
            <div className="flex items-center justify-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />)}
              <span className="ml-2 text-sm font-semibold text-gray-700">4.9 / 5</span>
            </div>
            <p className="text-gray-500 text-sm">Based on 12,000+ verified reviews</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TESTIMONIALS.map(({ name, handle, rating, text, platform, avatar, avatarBg }) => (
              <div key={name} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(rating)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">"{text}"</p>
                <div className="flex items-center gap-3 pt-3 border-t border-gray-50">
                  <div className={`w-9 h-9 rounded-full ${avatarBg} flex items-center justify-center text-xs font-bold shrink-0`}>
                    {avatar}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{name}</div>
                    <div className="text-xs text-gray-400">{handle} · {platform}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment methods */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-6">Accepted payment methods</p>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { label: "💳 Card", desc: "Visa, Mastercard, Amex" },
              { label: "🍎 Apple Pay", desc: "One-tap checkout" },
              { label: "🤖 Google Pay", desc: "Android & web" },
              { label: "🏦 Bank Transfer", desc: "Paystack / Flutterwave" },
              { label: "📱 Mobile Money", desc: "M-Pesa, MTN MoMo" },
              { label: "₿ Crypto", desc: "USDT, USDC, BTC" },
            ].map(({ label, desc }) => (
              <div key={label} className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2.5 bg-white">
                <span className="text-sm font-semibold text-gray-800">{label}</span>
                <span className="text-xs text-gray-400 hidden sm:inline">— {desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="py-20 bg-gradient-to-br from-primary to-violet-600">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-extrabold text-white mb-4">Ready to grow your account?</h2>
          <p className="text-indigo-100 text-base mb-8">Start with a free trial — no credit card, no password, no risk.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link href="/free-trial" className="bg-white text-primary font-bold px-8 py-3.5 rounded-full text-sm shadow-lg hover:bg-gray-50 transition-all">
              Claim Free Trial
            </Link>
            <Link href="/services/instagram" className="border border-white/40 text-white font-semibold px-8 py-3.5 rounded-full text-sm hover:bg-white/10 transition-all">
              Browse Packages →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                  <Zap className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold text-gray-900">GrowthPulse</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">The world's most trusted social media growth platform.</p>
            </div>
            <div>
              <div className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-3">Services</div>
              {["Instagram", "YouTube", "TikTok", "X / Twitter", "Facebook"].map(p => (
                <Link key={p} href={`/services/${p.toLowerCase().replace(" / twitter", "").replace("x", "twitter").replace("x / twitter", "twitter")}`}
                  className="block text-sm text-gray-500 hover:text-gray-900 mb-2 transition-colors">
                  {p}
                </Link>
              ))}
            </div>
            <div>
              <div className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-3">Support</div>
              {[
                { href: "/track", label: "Track Order" },
                { href: "/free-trial", label: "Free Trial" },
                { href: "/support", label: "Help Center" },
                { href: "/admin/login", label: "Admin Login" },
              ].map(({ href, label }) => (
                <Link key={href} href={href} className="block text-sm text-gray-500 hover:text-gray-900 mb-2 transition-colors">{label}</Link>
              ))}
            </div>
            <div>
              <div className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-3">Trust</div>
              {["No password required", "30-day guarantee", "Encrypted payments", "24/7 live support"].map(t => (
                <div key={t} className="flex items-center gap-1.5 text-sm text-gray-500 mb-2">
                  <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                  {t}
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-400">© 2026 GrowthPulse. All rights reserved.</p>
            <p className="text-xs text-gray-400">Delivery starts in 60 seconds · No password ever required · 30-day refill guarantee</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
