import { useParams, Link } from "wouter";
import { useGetSeoPageBySlug, getGetSeoPageBySlugQueryKey, useListOffers, getListOffersQueryKey } from "@workspace/api-client-react";
import { ArrowRight, BookOpen, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import SeoHead from "@/components/seo-head";
import PublicNav from "@/components/public-nav";

export default function GuidePage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? "";

  const { data: page, isLoading } = useGetSeoPageBySlug(slug, {
    query: { enabled: !!slug, queryKey: getGetSeoPageBySlugQueryKey(slug) },
  });

  const { data: offers } = useListOffers(
    { platformId: page?.platformId ?? undefined },
    { query: { enabled: !!page?.platformId, queryKey: getListOffersQueryKey({ platformId: page?.platformId ?? undefined }) } }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <PublicNav />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-screen bg-background">
        <SeoHead noIndex title="Page Not Found" />
        <PublicNav />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Guide Not Found</h1>
          <p className="text-muted-foreground mb-6">This page may have been moved or doesn't exist.</p>
          <Link href="/"><Button>Back to Home</Button></Link>
        </div>
      </div>
    );
  }

  const topOffers = (offers ?? []).slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <SeoHead
        title={page.metaTitle.replace(" | GrowthPulse", "")}
        description={page.metaDescription}
        keywords={page.metaKeywords ?? undefined}
      />
      <PublicNav />

      {/* Breadcrumb */}
      <div className="border-b border-white/5 bg-card/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <span>/</span>
          {page.platform && (
            <>
              <Link href={`/services/${page.platform.slug}`} className="hover:text-foreground transition-colors capitalize">{page.platform.displayName}</Link>
              <span>/</span>
            </>
          )}
          <span className="text-foreground truncate">{page.h1Title}</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-10">

          {/* Main content */}
          <div>
            {page.countryTarget && (
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 text-xs">
                {page.countryTarget.toUpperCase()}
              </Badge>
            )}
            <h1 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">{page.h1Title}</h1>
            <p className="text-muted-foreground mb-8 text-base leading-relaxed">{page.metaDescription}</p>

            {/* CTA strip */}
            {page.platform && (
              <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 mb-8 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm">Ready to boost your {page.platform.displayName}?</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Browse packages starting from $0.99</p>
                </div>
                <Link href={`/services/${page.platform.slug}`}>
                  <Button size="sm" className="gap-1.5 shrink-0">
                    View Packages <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            )}

            {/* Article content */}
            {page.contentBody && (
              <div
                className="prose prose-invert prose-sm max-w-none
                  prose-headings:font-bold prose-headings:text-foreground
                  prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-3
                  prose-h3:text-base prose-h3:mt-5 prose-h3:mb-2
                  prose-p:text-muted-foreground prose-p:leading-relaxed
                  prose-li:text-muted-foreground
                  prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                  prose-strong:text-foreground
                  prose-ol:pl-4 prose-ul:pl-4"
                dangerouslySetInnerHTML={{ __html: page.contentBody }}
              />
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            {topOffers.length > 0 && (
              <div className="p-4 rounded-xl border border-white/5 bg-card">
                <h3 className="font-semibold text-sm mb-4">Recommended Packages</h3>
                <div className="space-y-3">
                  {topOffers.map(offer => (
                    <div key={offer.id} className="p-3 rounded-lg bg-background/50 border border-white/5 hover:border-primary/20 transition-colors">
                      <p className="text-xs font-medium leading-snug mb-1">{offer.title}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-primary font-semibold">${Number(offer.retailPricePerK).toFixed(2)}/1K</span>
                        <Link href={`/order/${offer.id}`}>
                          <button className="text-xs text-primary hover:underline">Order →</button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
                {page.platform && (
                  <Link href={`/services/${page.platform.slug}`}>
                    <Button variant="outline" size="sm" className="w-full mt-3 text-xs gap-1.5">
                      All Packages <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                )}
              </div>
            )}

            {/* Trust signals */}
            <div className="p-4 rounded-xl border border-white/5 bg-card space-y-3">
              <h3 className="font-semibold text-sm">Why GrowthPulse?</h3>
              {[
                "Instant delivery on most packages",
                "30-day retention guarantee",
                "No password required ever",
                "24/7 human support",
                "Pay via card, crypto, mobile money",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="text-primary mt-0.5">✓</span>
                  {item}
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl border border-white/5 bg-card">
              <p className="text-xs text-muted-foreground mb-2 font-medium">Need help?</p>
              <Link href="/support">
                <Button variant="outline" size="sm" className="w-full text-xs">Open Support Ticket</Button>
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
