import { useParams, Link } from "wouter";
import { useGetSeoPageBySlug, getGetSeoPageBySlugQueryKey, useListOffers, getListOffersQueryKey } from "@workspace/api-client-react";
import { ArrowRight, BookOpen } from "lucide-react";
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
      <div className="min-h-screen bg-white">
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
      <div className="min-h-screen bg-white">
        <SeoHead noIndex title="Page Not Found" />
        <PublicNav />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Guide Not Found</h1>
          <p className="text-gray-500 mb-6">This page may have been moved or doesn't exist.</p>
          <Link href="/">
            <button className="px-5 py-2.5 text-sm font-semibold text-white bg-primary rounded-full hover:bg-primary/90 transition-colors">
              Back to Home
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const topOffers = (offers ?? []).slice(0, 3);

  return (
    <div className="min-h-screen bg-white">
      <SeoHead
        title={page.metaTitle.replace(" | GrowthPulse", "")}
        description={page.metaDescription}
        keywords={page.metaKeywords ?? undefined}
      />
      <PublicNav />

      {/* Breadcrumb */}
      <div className="border-b border-gray-100 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-xs text-gray-400">
          <Link href="/" className="hover:text-gray-700 transition-colors font-medium">Home</Link>
          <span>/</span>
          {page.platform && (
            <>
              <Link href={`/services/${page.platform.slug}`} className="hover:text-gray-700 transition-colors font-medium capitalize">
                {page.platform.displayName}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-gray-600 truncate font-medium">{page.h1Title}</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-10">

          {/* Main content */}
          <div>
            {page.countryTarget && (
              <span className="inline-block mb-4 text-xs font-bold text-primary bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                {page.countryTarget.toUpperCase()}
              </span>
            )}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">{page.h1Title}</h1>
            <p className="text-gray-500 mb-8 text-base leading-relaxed">{page.metaDescription}</p>

            {/* CTA strip */}
            {page.platform && (
              <div className="p-5 rounded-2xl border border-indigo-100 bg-indigo-50 mb-8 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-gray-900 text-sm">Ready to boost your {page.platform.displayName}?</p>
                  <p className="text-xs text-gray-500 mt-0.5">Browse packages starting from $0.99</p>
                </div>
                <Link href={`/services/${page.platform.slug}`}>
                  <button className="flex items-center gap-1.5 text-xs font-bold text-white bg-primary px-4 py-2 rounded-full hover:bg-primary/90 transition-colors shrink-0">
                    View Packages <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </Link>
              </div>
            )}

            {/* Article content */}
            {page.contentBody && (
              <div
                className="prose prose-gray prose-sm max-w-none
                  prose-headings:font-bold prose-headings:text-gray-900
                  prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-3
                  prose-h3:text-base prose-h3:mt-5 prose-h3:mb-2
                  prose-p:text-gray-500 prose-p:leading-relaxed
                  prose-li:text-gray-500
                  prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                  prose-strong:text-gray-800
                  prose-ol:pl-4 prose-ul:pl-4"
                dangerouslySetInnerHTML={{ __html: page.contentBody }}
              />
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            {topOffers.length > 0 && (
              <div className="p-5 rounded-2xl border border-gray-100 bg-white shadow-sm">
                <h3 className="font-bold text-gray-900 text-sm mb-4">Recommended Packages</h3>
                <div className="space-y-3">
                  {topOffers.map(offer => (
                    <div key={offer.id} className="p-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-indigo-100 transition-colors">
                      <p className="text-xs font-semibold text-gray-800 leading-snug mb-1.5">{offer.title}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-primary font-bold">${Number(offer.retailPricePerK).toFixed(2)}/1K</span>
                        <Link href={`/order/${offer.id}`}>
                          <button className="text-xs text-primary font-semibold hover:underline">Order →</button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
                {page.platform && (
                  <Link href={`/services/${page.platform.slug}`}>
                    <button className="w-full mt-3 text-xs font-semibold text-gray-600 border border-gray-200 rounded-full py-2 hover:border-primary/30 hover:text-primary transition-colors flex items-center justify-center gap-1.5">
                      All Packages <ArrowRight className="w-3 h-3" />
                    </button>
                  </Link>
                )}
              </div>
            )}

            {/* Trust signals */}
            <div className="p-5 rounded-2xl border border-gray-100 bg-white shadow-sm space-y-2.5">
              <h3 className="font-bold text-gray-900 text-sm">Why GrowthPulse?</h3>
              {[
                "Instant delivery on most packages",
                "30-day retention guarantee",
                "No password required ever",
                "24/7 human support",
                "Card, crypto & mobile money",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-gray-500">
                  <span className="text-emerald-500 font-bold mt-0.5">✓</span>
                  {item}
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl border border-gray-100 bg-white shadow-sm">
              <p className="text-xs text-gray-500 mb-3 font-medium">Need help with your order?</p>
              <Link href="/support">
                <button className="w-full text-xs font-semibold text-gray-700 border border-gray-200 rounded-full py-2.5 hover:bg-gray-50 transition-colors">
                  Open Support Ticket
                </button>
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
