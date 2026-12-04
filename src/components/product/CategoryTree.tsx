"use client";

import { motion } from "framer-motion";

export interface TreeItem {
  id: string;
  href: string;
  title?: string;
  /** Products in it under the current search. */
  n: number;
  current: boolean;
  /** A group whose subcategory is the current one. */
  inside?: boolean;
  children?: TreeItem[];
}

interface CategoryTreeProps {
  items: TreeItem[];
  onPick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  /** layoutId of the sliding marker; one per rendered tree, so the sidebar and the sheet don't share it. */
  markId: string;
  className?: string;
}

const MARK_SPRING = { type: "spring", stiffness: 420, damping: 38 } as const;

// The catalogue's category filter: "Tümü", then each group as a small heading with its subcategories always
// listed under it. Plain links, so every category stays a crawlable, openable URL.
export function CategoryTree({ items, onPick, markId, className }: CategoryTreeProps) {
  const link = (t: TreeItem, cls: string) => (
    <a className={cls} href={t.href} onClick={onPick} aria-current={t.current ? "page" : undefined} data-empty={t.n ? undefined : ""} data-inside={t.inside ? "" : undefined}>
      {t.current && <motion.span className="ctree-mark" layoutId={markId} transition={MARK_SPRING} />}
      <span className="ctree-t">{t.title}</span>
      <span className="ctree-n">{t.n}</span>
    </a>
  );

  return (
    <nav className={`ctree ${className ?? ""}`} aria-label="Kategoriler">
      <ul>
        {items.map((t) => (
          <li key={t.id} className={t.children ? "ctree-group" : undefined}>
            {link(t, t.children ? "ctree-head" : "ctree-all")}
            {!!t.children?.length && <ul>{t.children.map((c) => <li key={c.id}>{link(c, "ctree-leaf")}</li>)}</ul>}
          </li>
        ))}
      </ul>
    </nav>
  );
}
