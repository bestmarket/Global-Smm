import { Link } from "wouter";
import { useListPlatforms } from "@workspace/api-client-react";
import { ArrowRight, Zap, Shield, Globe, TrendingUp, Users, Check, Star } from "lucide-react";
import { SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PublicNav from "@/components/public-nav";

const PLATFORM_ICONS: Record<string, React.ComponentType<any>> = {
  instagram: SiInstagram,
  youtube: SiYoutube,
  tiktok: SiTiktok,
  twitter: SiX,
  x: SiX,
  facebook: SiFacebook,
};

const PLATFORM_COLORS: Record<string, string> = {
  instagram: "from-pink-600 to-purple-600",
  youtube: "from-red-600 to-red-700",
  tiktok: "from-slate-700 to-slate-900",
  twitter: "from-sky-500 to-blue-600",
  x: "from-slate-700 to-slate-900",
  facebook: "from-blue-600 to-blue-700",
};

const STATS = [
  { value: "2.4M+", label: "Followers Delivered" },
  { value: "48K+", label: "Orders Completed" },
  { value: "99.7%", label: "Uptime SLA" },
  { value: "< 2min", label: "Avg Start Time" },
];

const FEATURES = [
  { icon: Zap, title: "Instant Delivery", description: "Most orders start within 60 seconds of payment confirmation." },
  { icon: Shield, title: "Guaranteed Retention", description: "If drop exceeds 5% in 30 days, we auto-refill at no cost." },
  { icon: Globe, title: "Global Coverage", description: "Pay via card, mobile money, crypto — we accept 40+ payment methods worldwide." },
  { icon: TrendingUp, title: "Real Analytics", description: "Track order progress, delivery speed, and engagement rates in real time." },
];

export default function LandingPage() {
  const { data: platforms, isLoading } = useListPlatforms();

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="gradient-radial-indigo absolute inset-0 pointer-events-none" />
        <div className="absolute inset-0 gradient-radial-indigo-corner pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-24 relative">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="secondary" className="mb-6 text-xs font-medium px-3 py-1 border border-primary/20 bg-primary/10 text-primary">
              Enterprise-Grade SMM Infrastructure
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6 leading-tight">
              Social growth at{" "}
              <span className="text-gradient-indigo">machine speed</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              The wholesale SMM engine trusted by agencies and growth teams. 
              Real followers, instant start, multi-gateway payments, and bulletproof retention guarantees.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/services/instagram">
                <Button size="lg" className="gap-2 glow-indigo-sm w-full sm:w-auto" data-testid="button-get-started">
                  Browse Services <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/free-trial">
                <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-free-trial">
                  Claim Free Trial
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-20">
            {STATS.map(({ value, label }) => (
              <div key={label} className="text-center p-4 rounded-xl border border-white/5 bg-card/50">
                <div className="text-2xl font-bold text-foreground">{value}</div>
                <div className="text-xs text-muted-foreground mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platforms */}
      <section className="py-20 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">Choose your platform</h2>
            <p className="text-muted-foreground">Premium growth services for every major social network.</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-28 rounded-xl bg-card animate-pulse border border-white/5" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {(platforms ?? DEFAULT_PLATFORMS).map((p) => {
                const slug = p.slug.toLowerCase();
                const Icon = PLATFORM_ICONS[slug] ?? Globe;
                const gradient = PLATFORM_COLORS[slug] ?? "from-indigo-600 to-purple-600";
                return (
                  <Link
                    key={p.id}
                    href={`/services/${p.slug}`}
                    className="group relative p-5 rounded-xl border border-white/5 bg-card hover:border-primary/30 transition-all duration-200 hover:glow-indigo-sm overflow-hidden"
                    data-testid={`card-platform-${p.id}`}
                  >
                    <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 bg-gradient-to-br ${gradient} transition-opacity`} />
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center mb-3`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-sm font-medium text-foreground">{p.displayName}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">View packages</div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">Built for serious operators</h2>
            <p className="text-muted-foreground">Every feature designed for agencies managing hundreds of orders simultaneously.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="p-5 rounded-xl border border-white/5 bg-card">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="w-4.5 h-4.5 text-primary" />
                </div>
                <h3 className="font-semibold text-sm mb-1.5">{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-white/5">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <div className="p-10 rounded-2xl border border-primary/20 bg-primary/5 relative overflow-hidden">
            <div className="gradient-radial-indigo absolute inset-0 pointer-events-none opacity-50" />
            <div className="relative">
              <h2 className="text-2xl sm:text-3xl font-bold mb-3">Try it free, right now</h2>
              <p className="text-muted-foreground mb-7 text-sm">Get 10 followers delivered instantly with no payment required. One trial per account.</p>
              <Link href="/free-trial">
                <Button size="lg" className="gap-2 glow-indigo-sm" data-testid="button-cta-trial">
                  Claim 10 Free Followers <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-primary flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-medium">GrowthPulse</span>
          </div>
          <div className="flex gap-5 text-xs text-muted-foreground">
            <Link href="/track" className="hover:text-foreground transition-colors">Track Order</Link>
            <Link href="/support" className="hover:text-foreground transition-colors">Support</Link>
            <Link href="/admin/login" className="hover:text-foreground transition-colors">Admin</Link>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 GrowthPulse. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

const DEFAULT_PLATFORMS = [
  { id: 1, slug: "instagram", displayName: "Instagram", iconSvgPath: null },
  { id: 2, slug: "youtube", displayName: "YouTube", iconSvgPath: null },
  { id: 3, slug: "tiktok", displayName: "TikTok", iconSvgPath: null },
  { id: 4, slug: "twitter", displayName: "X / Twitter", iconSvgPath: null },
  { id: 5, slug: "facebook", displayName: "Facebook", iconSvgPath: null },
];
