"use client";

import { motion } from "framer-motion";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ProductGrid } from "@/components/product/ProductCard";
import { CloseIcon, SearchIcon } from "@/components/quote/icons";
import { haystack, matches, queryWords } from "@/lib/search";
import type { CategoryListItem, ProductCardData, ProductsPage } from "@/types";

const BASE = "/urunler";
const PAGE_SIZE = 24;
const LIMIT_KEY = "catalog-limit:";

interface CatalogProps {
  page: ProductsPage | null;
  categories: CategoryListItem[];
  products: ProductCardData[];
}

// The anchor's scroll-margin is the fixed header's height, so CSS stays the one place that knows it.
const hdrOffset = (el: HTMLElement) => parseFloat(getComputedStyle(el).scrollMarginTop);

let hydrated = false;
const fromBrowser = (slug: string | undefined) => {
  const q = new URLSearchParams(location.search).get("q") ?? "";
  const saved = Number(sessionStorage.getItem(`${LIMIT_KEY}${slug ?? ""}|${q}`));
  return { q, limit: Math.max(saved, PAGE_SIZE) };
};

// Two rows: the tabs are the top-level groups (Şarjlı Ürünler, Armatürler, Dış Mekân), and the active group's
// subcategories show as chips under them. Fifteen leaf tabs in one row was three screens wide.
const topLevel = (categories: CategoryListItem[]) => categories.filter((c) => !c.parent && c.count > 0);
const childrenOf = (categories: CategoryListItem[], id: string) => categories.filter((c) => c.parent?._id === id && c.count > 0);

// useSearchParams needs a Suspense boundary on a static page; isolating it here keeps the grid server-rendered.
function QueryFromUrl({ onChange }: { onChange: (q: string) => void }) {
  const q = useSearchParams().get("q") ?? "";
  useEffect(() => onChange(q), [q, onChange]);
  return null;
}

// Every product ships with the page (≈15 KB gzip for 104), so category and search changes never hit the
// server: the URL is updated with the History API, which Next keeps in sync with usePathname/useSearchParams.
export function Catalog({ page, categories, products }: CatalogProps) {
  const pathname = usePathname();
  const activeSlug = pathname.startsWith(`${BASE}/`) ? decodeURIComponent(pathname.slice(BASE.length + 1)) : undefined;
  const active = categories.find((c) => c.slug.current === activeSlug);

  // A client-side mount (back from a product) starts from the URL and the remembered count, so its very first
  // commit already has the old height: Chrome may restore the scroll right after it. The server render and
  // hydration can't read either, so a hard load restores them in the layout effect below instead.
  const [initial] = useState(() => (hydrated ? fromBrowser(activeSlug) : { q: "", limit: PAGE_SIZE }));
  const [query, setQuery] = useState(initial.q);
  const written = useRef(initial.q);
  const syncFromUrl = useCallback((q: string) => {
    if (q === written.current) return;
    written.current = q;
    setQuery(q);
  }, []);

  // Debounced so typing doesn't flood the history; `written` keeps our own write from echoing back into the input.
  useEffect(() => {
    if (query === written.current) return;
    const t = setTimeout(() => {
      written.current = query;
      const params = new URLSearchParams(location.search);
      if (query) params.set("q", query);
      else params.delete("q");
      const search = params.toString();
      history.replaceState(null, "", search ? `${location.pathname}?${search}` : location.pathname);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const indexed = useMemo(() => products.map((p) => ({ p, text: haystack(p.name, p.category?.title, p.summary) })), [products]);
  const words = queryWords(query);
  const searched = words.length ? indexed.filter((x) => matches(x.text, words)).map((x) => x.p) : products;

  const parentOf = useMemo(() => new Map(categories.map((c) => [c._id, c.parent?._id])), [categories]);
  const inActive = (p: ProductCardData) => !active || p.category._id === active._id || parentOf.get(p.category._id) === active._id;
  const shown = searched.filter(inActive);
  const countFor = (id: string) => searched.filter((p) => p.category._id === id || parentOf.get(p.category._id) === id).length;
  const group = active?.parent ? categories.find((c) => c._id === active.parent!._id) : active;

  const filterKey = `${activeSlug ?? ""}|${query}`;
  const [limit, setLimit] = useState(initial.limit);
  // Set only when the reader changes the filter (the restore below sets prevKey with the query, so it never lands here).
  const [pinKey, setPinKey] = useState<string | null>(null);
  const [prevKey, setPrevKey] = useState(filterKey);
  if (filterKey !== prevKey) {
    setPrevKey(filterKey);
    setLimit(PAGE_SIZE);
    setPinKey(filterKey);
  }
  const hasMore = shown.length > limit;

  // The loaded count is remembered per URL, so coming back from a product rebuilds the same height before the
  // browser restores the scroll position; otherwise the page is 24 cards long and the scroll clamps upward.
  const loadMore = () => {
    setLimit(limit + PAGE_SIZE);
    sessionStorage.setItem(`${LIMIT_KEY}${filterKey}`, String(limit + PAGE_SIZE));
  };

  // The button stays as the visible fallback; reaching it loads the next batch on its own.
  const moreRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = moreRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && loadMore(), { rootMargin: "0px 0px 400px" });
    io.observe(el);
    return () => io.disconnect();
  });

  // While the bar is stuck, a shorter result list would leave the reader in the footer: pin the results' start
  // under the bar instead. Above that point the scroll position is left alone. Never on mount or back navigation:
  // there the scroll belongs to the browser.
  const anchorRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = anchorRef.current;
    if (pinKey !== null && el && el.getBoundingClientRect().top < hdrOffset(el)) el.scrollIntoView({ block: "start", behavior: "instant" });
  }, [pinKey]);

  // After hydration: restores query and loaded count before paint. A no-op when the initial state already had them.
  useLayoutEffect(() => {
    const { q, limit } = fromBrowser(activeSlug);
    hydrated = true;
    written.current = q;
    setQuery(q);
    setPrevKey(`${activeSlug ?? ""}|${q}`);
    setLimit(limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount only; later URL changes go through QueryFromUrl
  }, []);

  // The bar only gets its backdrop and shadow once it is stuck under the header.
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = anchorRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(e.boundingClientRect.top < hdrOffset(el)), {
      rootMargin: `-${hdrOffset(el)}px 0px 0px`,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const tabs = [
    { id: "all", href: BASE, title: page?.allLabel, n: searched.length, current: !activeSlug },
    ...topLevel(categories).map((c) => ({
      id: c._id,
      href: `${BASE}/${c.slug.current}`,
      title: c.title,
      n: countFor(c._id),
      current: c._id === group?._id,
    })),
  ];
  const subs = group ? childrenOf(categories, group._id) : [];
  const subChips =
    group && subs.length > 1
      ? [
          { id: group._id, href: `${BASE}/${group.slug.current}`, title: page?.allLabel, n: countFor(group._id), current: active?._id === group._id },
          ...subs.map((c) => ({ id: c._id, href: `${BASE}/${c.slug.current}`, title: c.title, n: countFor(c._id), current: c._id === active?._id })),
        ]
      : [];

  // On a phone both rows scroll sideways: bring the current tab and chip into view, or "Armatürler" sits
  // cut off at the edge. The rows are scrolled, not the page.
  const tabsRef = useRef<HTMLElement>(null);
  const subsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    for (const row of [tabsRef.current, subsRef.current]) {
      const el = row?.querySelector<HTMLElement>('[aria-current="page"]');
      if (!row || !el) continue;
      const left = el.offsetLeft - row.offsetLeft;
      if (left < row.scrollLeft || left + el.offsetWidth > row.scrollLeft + row.clientWidth) {
        row.scrollTo({ left: Math.max(0, left - 16), behavior: "smooth" });
      }
    }
  }, [activeSlug]);

  const heading = active?.title ?? page?.pageTitle ?? "";
  const intro = active ? active.description : page?.pageSubtitle;

  // Keeps the site-name suffix buildMetadata put on the server-rendered title.
  const suffix = useRef<string | null>(null);
  useEffect(() => {
    if (suffix.current === null) {
      const i = document.title.lastIndexOf(" | ");
      suffix.current = i >= 0 ? document.title.slice(i) : "";
      return;
    }
    document.title = `${heading}${suffix.current}`;
  }, [heading]);

  const onChip = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (e.currentTarget.pathname === location.pathname) return;
    history.pushState(null, "", `${e.currentTarget.pathname}${location.search}`);
  };

  return (
    <section className="band paper catalog" aria-labelledby="catH">
      <Suspense fallback={null}>
        <QueryFromUrl onChange={syncFromUrl} />
      </Suspense>
      {/* keyed so a category change replays the entrance instead of swapping text in place */}
      <div className="wrap cat-head" key={activeSlug ?? ""}>
        <h1 id="catH">{heading}</h1>
        {intro && <p>{intro}</p>}
      </div>
      <div className="cat-anchor" ref={anchorRef} />
      <div className={`cat-bar${stuck ? " stuck" : ""}`}>
        <div className="wrap cat-bar-in">
          <nav className="cat-tabs" aria-label="Kategoriler" ref={tabsRef}>
            {tabs.map((t) => (
              <a key={t.id} href={t.href} onClick={onChip} aria-current={t.current ? "page" : undefined} data-empty={t.n ? undefined : ""}>
                {t.title}
                <sup>{t.n}</sup>
                {t.current && <motion.span className="cat-tab-line" layoutId="cat-tab-line" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
              </a>
            ))}
          </nav>
          <label className={`cat-search${query ? " filled" : ""}`}>
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={page?.searchPlaceholder}
              aria-label={page?.searchPlaceholder}
              enterKeyHint="search"
              autoComplete="off"
            />
            {query && (
              <button type="button" aria-label={page?.clearLabel} onClick={() => setQuery("")}>
                <CloseIcon />
              </button>
            )}
          </label>
        </div>
        {subChips.length > 0 && (
          <div className="wrap">
            <nav className="cat-subs" aria-label={group?.title} key={group?._id} ref={subsRef}>
              {subChips.map((t) => (
                <a key={t.id} href={t.href} onClick={onChip} aria-current={t.current ? "page" : undefined} data-empty={t.n ? undefined : ""}>
                  {t.title}
                  <span>{t.n}</span>
                </a>
              ))}
            </nav>
          </div>
        )}
      </div>
      <div className="wrap">
        <p className="cat-count" aria-live="polite">
          {shown.length} {page?.countLabel}
        </p>
        {shown.length ? (
          <ProductGrid key={activeSlug ?? ""} products={shown.slice(0, limit)} />
        ) : (
          <div className="cat-empty">
            <p>{page?.emptyText}</p>
            {query && (
              <button className="btn btn-paper" type="button" onClick={() => setQuery("")}>
                {page?.clearLabel}
              </button>
            )}
          </div>
        )}
        {hasMore && (
          <div className="cat-more">
            <button ref={moreRef} className="btn btn-paper" type="button" onClick={loadMore}>
              {page?.loadMoreLabel}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
