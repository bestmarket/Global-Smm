import { Helmet } from "react-helmet-async";

interface SeoHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
}

const DEFAULT_TITLE = "GrowthPulse — Enterprise SMM Platform";
const DEFAULT_DESC = "Buy real Instagram followers, YouTube subscribers, TikTok views and more. Instant start, guaranteed retention, multi-gateway payments. Trusted by 48,000+ marketers worldwide.";
const DEFAULT_KEYWORDS = "buy instagram followers, buy youtube subscribers, buy tiktok views, smm panel, social media marketing, buy social media followers";

export default function SeoHead({ title, description, keywords, ogImage, canonicalUrl, noIndex = false }: SeoHeadProps) {
  const resolvedTitle = title ? `${title} | GrowthPulse` : DEFAULT_TITLE;
  const resolvedDesc = description ?? DEFAULT_DESC;
  const resolvedKeywords = keywords ?? DEFAULT_KEYWORDS;

  return (
    <Helmet>
      <title>{resolvedTitle}</title>
      <meta name="description" content={resolvedDesc} />
      <meta name="keywords" content={resolvedKeywords} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      {!noIndex && <meta name="robots" content="index, follow, max-image-preview:large" />}

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={resolvedTitle} />
      <meta property="og:description" content={resolvedDesc} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={resolvedTitle} />
      <meta name="twitter:description" content={resolvedDesc} />
      {ogImage && <meta name="twitter:image" content={ogImage} />}

      {/* Canonical */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* Schema.org */}
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "GrowthPulse",
        "url": "https://growthpulse.io",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://growthpulse.io/services/{search_term_string}",
          "query-input": "required name=search_term_string",
        },
      })}</script>
    </Helmet>
  );
}
