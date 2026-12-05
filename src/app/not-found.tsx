import { cachedFetch } from "@/sanity/lib/client";
import { notFoundQuery } from "@/sanity/lib/queries";
import { NotFoundScene } from "@/components/notfound/NotFoundScene";
import type { NotFoundTexts } from "@/types";

// Site URLs, unknown ones included (the (site)/[...slug] catch-all), get (site)/not-found.tsx with the header and
// footer. This one only covers what is left outside the site layout, inside the root layout alone, so the scene
// carries its own logo link.
export default async function NotFound() {
  const texts = await cachedFetch<NotFoundTexts | null>(notFoundQuery, {}, { next: { tags: ["layout"] } });
  return <NotFoundScene texts={texts} standalone />;
}
