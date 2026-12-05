import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";

// Unknown URLs land here instead of the root not-found, so they get the site layout and (site)/not-found.tsx
// like a notFound() from any page. Every named route (studio, api, the site's own pages) outranks a catch-all.
export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ title: "Sayfa bulunamadı", noIndex: true });
}

export default function UnknownPage() {
  notFound();
}
