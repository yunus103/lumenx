import { SanityImage } from "@/components/ui/SanityImage";
import type { ChargeTierKey, ChargeTiers } from "@/types";

const KEYS: ChargeTierKey[] = ["premium", "ekonomik"];

// Premium and Ekonomik side by side, for products with chargeOptions. The tier picked in the configurator is
// highlighted by CSS alone (components.css, `.pv:has(...)`), so this stays a server component.
export function ChargeCompare({ tiers }: { tiers: ChargeTiers }) {
  const rows = tiers.rows ?? [];
  return (
    <section className="tiers" aria-labelledby="tiersH">
      {tiers.title && <h2 id="tiersH">{tiers.title}</h2>}
      <div className="tier-cols">
        {KEYS.map((key) => {
          const t = tiers[key];
          if (!t) return null;
          return (
            <article className="tier" data-tier={key} key={key}>
              {t.image?.asset && (
                <figure className="tier-img">
                  <SanityImage image={t.image} alt={t.imageNote ?? t.label} fill sizes="(max-width: 640px) 50vw, (max-width: 820px) 100vw, 45vw" objectFit="cover" />
                  {t.imageNote && <figcaption>{t.imageNote}</figcaption>}
                </figure>
              )}
              <div className="tier-head">
                <h3>{t.label}</h3>
                {t.tagline && <p>{t.tagline}</p>}
              </div>
              {t.summary && <p className="tier-sum">{t.summary}</p>}
              {rows.length > 0 && (
                <dl className="spec-table">
                  {rows.map((r) => (
                    <div className="spec-row" key={r._key}>
                      <dt>{r.label}</dt>
                      <dd>{r[key]}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </article>
          );
        })}
      </div>
      {/* Phones: one table with a column per tier instead of two tables stacked far apart (CSS picks one) */}
      {rows.length > 0 && (
        <table className="tier-table">
          <thead>
            <tr>
              <td />
              {KEYS.map((key) => tiers[key] && <th key={key} scope="col">{tiers[key]?.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._key}>
                <th scope="row">{r.label}</th>
                {KEYS.map((key) => tiers[key] && <td key={key}>{r[key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
