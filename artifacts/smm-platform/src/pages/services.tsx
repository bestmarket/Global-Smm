import { useParams, Link } from "wouter";
import { useListPlatforms, useListCategories, useListOffers } from "@workspace/api-client-react";
import { getListCategoriesQueryKey, getListOffersQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { ArrowRight, Zap, ShieldCheck, Clock, Globe } from "lucide-react";
import { SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook } from "react-icons/si";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PublicNav from "@/components/public-nav";

const PLATFORM_ICONS: Record<string, React.ComponentType<any>> = {
  instagram: SiInstagram,
  youtube: SiYoutube,
  tiktok: SiTiktok,
  twitter: SiX,
  x: SiX,
  facebook: SiFacebook,
};

function getDeliveryBadge(title: string): string {
  if (/instant|fast/i.test(title)) return "Instant Start";
  if (/premium|high.quality/i.test(title)) return "1-3 Days";
  if (/real|organic/i.test(title)) return "2-5 Days";
  return "Instant Start";
}

function parseFeaturesJson(json: string | null): string[] {
  if (!json) return [];
  try { return JSON.parse(json) as string[]; } catch { return []; }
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

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* Header */}
      <div className="border-b border-white/5 bg-card/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Icon className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-xl font-bold capitalize">{platform} Services</h1>
          </div>
          <p className="text-sm text-muted-foreground">Choose a category to browse packages.</p>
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
            All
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
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-52 rounded-xl" />
            ))}
          </div>
        ) : (offers ?? []).length === 0 ? (
          <div className="text-center py-20">
            <Globe className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No packages available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(offers ?? []).map((offer) => {
              const features = parseFeaturesJson(offer.featuresJson ?? null);
              const delivery = getDeliveryBadge(offer.title);
              return (
                <div
                  key={offer.id}
                  className="group p-5 rounded-xl border border-white/5 bg-card hover:border-primary/30 transition-all duration-200 hover:glow-indigo-sm relative overflow-hidden flex flex-col"
                  data-testid={`card-offer-${offer.id}`}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                  <div className="flex items-start justify-between mb-3 relative">
                    <h3 className="font-medium text-sm leading-snug pr-2">{offer.title}</h3>
                    <Badge variant="secondary" className="shrink-0 text-xs border-0 bg-primary/10 text-primary flex items-center gap-1">
                      <Zap className="w-2.5 h-2.5" /> {delivery}
                    </Badge>
                  </div>

                  {offer.description && (
                    <p className="text-xs text-muted-foreground mb-4 leading-relaxed">{offer.description}</p>
                  )}

                  {features.length > 0 && (
                    <ul className="space-y-1.5 mb-4 flex-1">
                      {features.slice(0, 3).map((f: string, i: number) => (
                        <li key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <ShieldCheck className="w-3 h-3 text-primary shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between relative">
                    <div>
                      <div className="text-base font-bold text-foreground">
                        ${Number(offer.retailPricePerK).toFixed(2)}<span className="text-xs text-muted-foreground font-normal">/1K</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {offer.minQuantity.toLocaleString()} – {offer.maxQuantity.toLocaleString()}
                      </div>
                    </div>
                    <Link href={`/order/${offer.id}`}>
                      <Button size="sm" className="gap-1.5 text-xs" data-testid={`button-order-${offer.id}`}>
                        Order <ArrowRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
