import type { Metadata } from "next";
import { cachedFetch } from "@/sanity/lib/client";
import { notFoundQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { NotFoundScene } from "@/components/notfound/NotFoundScene";
import type { NotFoundTexts } from "@/types";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ title: "Sayfa bulunamadı", noIndex: true });
}

export default async function NotFound() {
  const texts = await cachedFetch<NotFoundTexts | null>(notFoundQuery, {}, { next: { tags: ["layout"] } });
  return <NotFoundScene texts={texts} />;
}
