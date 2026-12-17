import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cachedFetch } from "@/sanity/lib/client";
import { referenceListQuery, referencesPageQuery } from "@/sanity/lib/queries";
import { buildMetadata, getLayoutData } from "@/lib/seo";
import { PageHero } from "@/components/layout/PageHero";
import { ReferenceItem, type PhotoReference } from "@/components/reference/ReferenceItem";
import { ReferenceLogos } from "@/components/reference/ReferenceLogos";
import type { Reference, ReferencesPage as ReferencesPageType } from "@/types";

const getPage = () => cachedFetch<ReferencesPageType | null>(referencesPageQuery, {}, { next: { tags: ["referencesPage"] } });

// The switch lives in siteSettings, which the "layout" tag already revalidates.
async function assertEnabled() {
  const { settings } = await getLayoutData();
  if (!settings?.referencesEnabled) notFound();
}

export async function generateMetadata(): Promise<Metadata> {
  await assertEnabled();
  const page = await getPage();
  return buildMetadata({ title: page?.pageTitle, description: page?.pageSubtitle, canonicalPath: "/referanslar", pageSeo: page?.seo });
}

export default async function ReferencesPage() {
  await assertEnabled();
  const [page, references] = await Promise.all([
    getPage(),
    // product names and slugs are embedded, so a product change refreshes the page too
    cachedFetch<Reference[]>(referenceListQuery, {}, { next: { tags: ["reference:list", "product:list"] } }),
  ]);

  const withPhotos = references?.filter((r): r is PhotoReference => !!r.cover) ?? [];
  const logoOnly = references?.filter((r) => !r.cover) ?? [];

  return (
    <div className="refs-page">
      <PageHero title={page?.pageTitle ?? ""} subtitle={page?.pageSubtitle} />
      {references?.length ? (
        <div className="refs">
          {withPhotos.map((r, i) => (
            <ReferenceItem key={r._id} reference={r} page={page} priority={i === 0} />
          ))}
          {!!logoOnly.length && <ReferenceLogos references={logoOnly} title={withPhotos.length ? page?.logosTitle : undefined} />}
        </div>
      ) : (
        <p className="wrap refs-empty">{page?.emptyText}</p>
      )}
    </div>
  );
}
