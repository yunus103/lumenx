import { toPlainText } from "@portabletext/react";
import { getSiteUrl } from "@/lib/utils";
import { SiteSettings, BlogPost, SocialLink, Product } from "@/types";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }}
    />
  );
}

export function organizationJsonLd(settings?: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings?.siteName,
    url: getSiteUrl(),
    logo: settings?.logo?.asset?.url ?? `${getSiteUrl()}/brand/lumenx.svg`,
    ...(settings?.contactInfo?.phone && { telephone: settings.contactInfo.phone }),
    ...(settings?.contactInfo?.email && { email: settings.contactInfo.email }),
    ...(settings?.contactInfo?.address && {
      address: {
        "@type": "PostalAddress",
        streetAddress: settings.contactInfo.address,
        addressLocality: "Beyoğlu",
        addressRegion: "İstanbul",
        addressCountry: "TR",
      },
    }),
    sameAs: settings?.socialLinks?.map((s: SocialLink) => s.url).filter(Boolean) || [],
  };
}

export function websiteJsonLd(settings?: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings?.siteName || "Site Adı",
    url: getSiteUrl(),
    ...(settings?.siteTagline && { alternateName: settings.siteTagline }),
  };
}

export function articleJsonLd(post?: BlogPost, settings?: SiteSettings) {
  const url = `${getSiteUrl()}/blog/${post?.slug?.current}`;
  const publisherName = settings?.siteName || "Site Adı";

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post?.title,
    datePublished: post?.publishedAt,
    dateModified: post?._updatedAt || post?.publishedAt,
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    ...(post?.mainImage?.asset?.url && { image: [post.mainImage.asset.url] }),
    author: {
      "@type": "Organization",
      name: publisherName,
    },
    publisher: {
      "@type": "Organization",
      name: publisherName,
      ...(settings?.logo?.asset?.url && {
        logo: {
          "@type": "ImageObject",
          url: settings.logo.asset.url,
        },
      }),
    },
    description: post?.excerpt,
  };
}

export function faqPageJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function breadcrumbListJsonLd(items: { label: string; href: string }[]) {
  const siteUrl = getSiteUrl();
  // an empty CMS label falls back to the URL's last segment
  const fallbackLabel = (href: string) => {
    const slug = decodeURIComponent(href.split(/[?#]/)[0].split("/").filter(Boolean).pop() ?? "");
    return slug.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toLocaleUpperCase("tr-TR"));
  };
  const allItems = [
    { label: "Ana Sayfa", href: "/" },
    ...items.filter((item) => item.href !== "/").map((item) => ({ ...item, label: item.label || fallbackLabel(item.href) })),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: allItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href.startsWith("http") ? item.href : `${siteUrl}${item.href}`,
    })),
  };
}

export function productJsonLd(product: Product, settings?: SiteSettings) {
  const image = product.gallery?.map((g) => g.asset?.url).filter(Boolean);
  const url = `${getSiteUrl()}/urun/${product.slug.current}`;
  const plain = (product.summary || (product.description?.length ? toPlainText(product.description) : "")).replace(/\s+/g, " ").trim();
  const description = plain.length > 300 ? `${plain.slice(0, 297).trimEnd()}...` : plain;
  const prices = [product.priceUsd, product.premiumPriceUsd].filter((p): p is number => typeof p === "number" && p > 0);
  const showOffer = !!settings?.priceMode && settings.priceMode !== "hidden" && prices.length > 0;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url,
    category: product.category?.title,
    ...(description && { description }),
    ...(image?.length && { image }),
    ...(settings?.siteName && { brand: { "@type": "Brand", name: settings.siteName } }),
    ...(showOffer && {
      offers: {
        "@type": "Offer",
        price: Math.min(...prices),
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url,
      },
    }),
  };
}
