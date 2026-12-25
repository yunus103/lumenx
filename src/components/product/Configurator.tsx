"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Lightbox } from "@/components/ui/Lightbox";
import { SanityImage } from "@/components/ui/SanityImage";
import { useQuote } from "@/components/quote/QuoteProvider";
import { WaIcon } from "@/components/quote/icons";
import { finishInfo, finishKind, isPerTable, isTableLamp, photoFor, shortName, waLink } from "@/lib/catalog";
import { KINFO, nearestKelvin, rgbStr, swatchBg } from "@/lib/light";
import { usePrice } from "@/components/product/PriceProvider";
import { finish3D, shade3D } from "@/three/finishes";
import { MODELS, MODE_LABELS, hasCallButton, hasModel, type Mode } from "@/three/models";
import type { ViewerState } from "@/three/types";
import type { ChargeTierKey, ChargeTiers, Product } from "@/types";
import { ProductViewer } from "./ProductViewer";

type Power = ChargeTierKey;
const POWER: Record<Power, { label: string; detail: string }> = {
  ekonomik: { label: "Ekonomik 3 W", detail: "27 saate kadar, Type-C şarj" },
  premium: { label: "Premium 5 W", detail: "48 saate kadar, şarj kaseti" },
};

const LEVELS = ["Düşük", "Orta", "Yüksek"];
const ICON_BELL = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 11.5V7.2a4 4 0 0 1 8 0v4.3l1.2 1.3H2.8z" />
    <path d="M6.6 14.3a1.5 1.5 0 0 0 2.8 0" />
  </svg>
);
const ICON_PWR = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path d="M8 1.8v5.4" />
    <path d="M4.6 4a5 5 0 1 0 6.8 0" />
  </svg>
);

const kName = (k: number) => KINFO[k]?.[0] ?? KINFO[nearestKelvin(k)][0];
const kUse = (k: number) => KINFO[k]?.[1] ?? KINFO[nearestKelvin(k)][1];

const ARROW = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// CSS background continuing a photo past its left and right edges: one vertical gradient per side, built
// from the edge pixel columns of its (tiny, same-origin data URI) placeholder, so backdrops with a falloff
// match too.
function edgeColor(src: string) {
  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, c.width, c.height);
      const column = (x: number) =>
        Array.from({ length: c.height }, (_, y) => {
          const i = (y * c.width + x) * 4;
          return `rgb(${data[i]} ${data[i + 1]} ${data[i + 2]}) ${(((y + 0.5) / c.height) * 100).toFixed(1)}%`;
        }).join(", ");
      // 51% each so the halves overlap: at 50% an odd frame width left a 1 px seam down the middle
      resolve(
        `linear-gradient(${column(0)}) left / 51% 100% no-repeat, linear-gradient(${column(c.width - 1)}) right / 51% 100% no-repeat`
      );
    };
    img.src = src;
  });
}

function Qty({ id, value, onChange }: { id: string; value: number; onChange: (v: number) => void }) {
  const set = (v: number) => {
    setDraft(null);
    onChange(Math.max(1, Math.min(9999, v | 0)));
  };
  // what is being typed, so the field can be emptied on the way to a new number; blur falls back to the value
  const [draft, setDraft] = useState<string | null>(null);
  const type = (raw: string) => {
    const n = parseInt(raw, 10);
    if (n >= 1) onChange(Math.min(9999, n));
    setDraft(raw);
  };
  return (
    <div className="qty">
      <button type="button" aria-label="Azalt" onClick={() => set(value - 1)}>
        −
      </button>
      <input id={id} type="number" inputMode="numeric" min={1} value={draft ?? value} aria-label="Adet" onChange={(e) => type(e.target.value)} onBlur={() => setDraft(null)} />
      <button type="button" aria-label="Artır" onClick={() => set(value + 1)}>
        +
      </button>
    </div>
  );
}

// what a shade option changes: the heading over the swatches and the word after the colour's name
const SHADE_WORDS = {
  kumas: { title: "Abajur", word: "abajur" },
  cam: { title: "Cam rengi", word: "cam" },
  seramik: { title: "Seramik rengi", word: "seramik" },
};

export function Configurator({ product: p, tiers }: { product: Product; tiers?: ChargeTiers }) {
  const { add, whatsappNumber } = useQuote();
  const finishes = p.finishes ?? [];
  const shades = p.shades ?? [];
  const ks = p.kelvinOptions?.length ? p.kelvinOptions : (p.category?.kelvinOptions ?? []);
  const gallery = p.gallery ?? [];

  const [finishId, setFinishId] = useState(finishes[0]?._id);
  const [shadeId, setShadeId] = useState(shades[0]?._id);
  const [k, setK] = useState(ks[0]);
  const [power, setPower] = useState<Power>("premium");
  // the battery tier in force: the switch's pick, or the only tier the lamp is sold with
  const battery = p.chargeOptions ? power : p.chargeOnly;
  const [options, setOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries((p.options ?? []).filter((o) => o.values?.length).map((o) => [o.name, o.values![0]]))
  );
  // per-table products are ordered by the table; stations, poles and fittings usually one at a time
  const tableLamp = isTableLamp(p);
  const [qty, setQty] = useState(isPerTable(p) ? 10 : 1);

  // An option value that is also a finish name (Amore: Gövde "Ahşap" and the Ahşap finish) is one choice, so the
  // two stay in step: picking either selects the other, and leaving it falls back to the other side's first entry.
  const finishNames = new Set(finishes.map((f) => f.name));
  const pickFinish = (f: (typeof finishes)[number]) => {
    setFinishId(f._id);
    setOptions((s) =>
      Object.fromEntries(
        (p.options ?? [])
          .filter((o) => o.values?.length)
          .map((o) => [o.name, o.values!.includes(f.name) ? f.name : finishNames.has(s[o.name]) ? o.values![0] : s[o.name]])
      )
    );
  };
  const pickOption = (values: string[], name: string, v: string) => {
    setOptions((s) => ({ ...s, [name]: v }));
    const linked = finishes.find((f) => f.name === v);
    if (linked) setFinishId(linked._id);
    else if (finish && values.includes(finish.name)) {
      const other = finishes.find((f) => !values.includes(f.name));
      if (other) setFinishId(other._id);
    }
  };
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const swipeX = useRef<number | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  // 3D viewer (products with a model): view, ambience and the lamp's switch and level
  const model = useMemo(() => (hasModel(p.modelKey) ? { key: p.modelKey, family: MODELS[p.modelKey] } : null), [p.modelKey]);
  const [view, setView] = useState<"3d" | "photo">(model ? "3d" : "photo");
  const [mode, setMode] = useState<Mode>("aksam");
  const [on, setOn] = useState(true);
  const [call, setCall] = useState(false);
  const callable = hasCallButton(p.modelKey);
  // the standalone call button has no lamp light of its own, only the red call light
  const ownLight = p.modelKey !== "garson-cagri-butonu";
  const [lvl, setLvl] = useState(2);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [touched, setTouched] = useState(false);

  const finish = finishes.find((f) => f._id === finishId);
  const shade = shades.find((s) => s._id === shadeId);

  // not memoized by hand: the React Compiler does it, and ProductViewer skips a state it has already applied
  const viewerState: ViewerState = {
    finish: finish3D(finish ?? {}),
    shade: shade ? shade3D(shade) : null,
    k: k ?? 2700,
    on,
    lvl,
    power: battery ?? "premium",
    mode,
  };

  // the light colour of the power button's glow follows the chosen Kelvin, as in the demo
  useEffect(() => {
    if (k) document.documentElement.style.setProperty("--glow", rgbStr(k));
  }, [k]);
  const name = shortName(p.name, p.category?.title);
  const shadeWords = shade && SHADE_WORDS[shade.material];
  const word = finish && finishKind(finish) === "wood" ? "gövde" : "kasa";

  // charging lamps end the gallery with the chosen battery tier's underside photo, which swaps with the tier
  const tier = battery ? tiers?.[battery] : undefined;
  const photos = useMemo(() => [...(p.gallery ?? []), ...(tier?.image?.asset ? [tier.image] : [])], [p.gallery, tier]);
  const variant = photoFor(p.variantPhotos, gallery[0], finishId, shadeId);
  const shownImage = (galleryIndex !== null && photos[galleryIndex]) || variant.image;
  // the underside photo is framed with backdrop to spare, so on desktop it fills the slot (components.css)
  const tierShown = !!tier?.image?.asset && galleryIndex === gallery.length;
  // the finish photo is usually one of the gallery images, so arrows continue from it
  const shownIndex = galleryIndex ?? gallery.findIndex((g) => g.asset._id === variant.image?.asset._id);
  const step = (d: number) => setGalleryIndex((Math.max(shownIndex, 0) + d + photos.length) % photos.length);
  const closeZoom = useCallback(() => setZoom(null), []);

  // a contained photo leaves bands beside it; fill them with the colour of the photo's own side edges
  const lqip = shownImage?.asset.metadata?.lqip;
  const [edges, setEdges] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!lqip || edges[lqip]) return;
    edgeColor(lqip).then((c) => setEdges((e) => ({ ...e, [lqip]: c })));
  }, [lqip, edges]);
  const caption =
    galleryIndex !== null
      ? galleryIndex === gallery.length
        ? tier?.imageNote
        : null
      : variant.exact && finish
        ? `${finish.name}${shade ? `, ${shade.name.toLocaleLowerCase("tr")} ${shadeWords!.word}` : ""}`
        : finishes.length > 1
          ? model && !failed
            ? "Fotoğraftaki renk farklı olabilir. Seçtiğiniz renk 3D görünümde."
            : "Fotoğraftaki renk seçiminizden farklı olabilir."
          : null;

  // the chosen tier's price; if only the other tier has one, that one
  const tierPrice = battery ? (battery === "premium" ? p.premiumPriceUsd : p.priceUsd) : undefined;
  const price = usePrice(tierPrice || p.priceUsd, tierPrice ? undefined : p.premiumPriceUsd);
  // the headline quotes the lowest tier, as the catalogue card does
  const fromPrice = usePrice(p.priceUsd, p.premiumPriceUsd);

  const detailParts = [
    finish && `${finish.name} ${word === "gövde" ? "ahşap gövde" : "kasa"}`,
    shade && `${shade.name} ${shadeWords!.word}`,
    k && `${k} K`,
    battery && POWER[battery].label,
    ...Object.entries(options).map(([n, v]) => `${n}: ${v}`),
  ].filter(Boolean) as string[];
  const detail = detailParts.join(", ");

  const summaryRows: [string, string][] = [
    // "Ahşap rengi", not "Gövde": some products also have a "Gövde" option (Amore: Mermer / Metal / Ahşap)
    ...(finish ? [[word === "gövde" ? "Ahşap rengi" : "Kasa", finish.name + (finish.ral ? ` (RAL ${finish.ral})` : "")] as [string, string]] : []),
    ...(shade ? [[shadeWords!.title, shade.name] as [string, string]] : []),
    ...(k ? [["Işık", `${kName(k)} (${k} K)`] as [string, string]] : []),
    ...(battery ? [["Batarya", POWER[battery].label] as [string, string]] : []),
    ...Object.entries(options),
    ["Adet", String(qty)],
  ];

  const askHref = waLink(whatsappNumber, `Merhaba, ${p.name} hakkında bilgi almak istiyorum.\n${detail ? `${detail}, ` : ""}${qty} adet`);

  const addToQuote = () =>
    add({
      slug: p.slug.current,
      name: p.name,
      detail,
      qty,
      image: shownImage?.asset._id ? { asset: { _id: shownImage.asset._id } } : undefined,
    });

  const info = finish && finishInfo(finish);
  const copyCode = async () => {
    if (!info?.copy) return;
    try {
      await navigator.clipboard.writeText(info.copy);
      setCopied("Kopyalandı");
    } catch {
      setCopied(info.copy);
    }
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <>
      <div className="pv-grid">
        <div className={`viewer${view === "photo" ? " photo" : ""}${touched ? " touched" : ""}`}>
          {model && !failed && (
            <>
              <ProductViewer
                model={model}
                state={viewerState}
                onReady={() => setReady(true)}
                onInteract={() => setTouched(true)}
                call={call}
                onCallToggle={setCall}
                onFail={() => {
                  setFailed(true);
                  setView("photo");
                }}
              />
              <div className={`v-load${ready ? " done" : ""}`}>
                <span>3D sahne hazırlanıyor</span>
              </div>
            </>
          )}
          <figure
            className={`v-photo${tierShown ? " tier-shot" : ""}`}
            hidden={view !== "photo"}
            style={lqip && edges[lqip] ? { background: edges[lqip] } : undefined}
            onClick={() => setZoom(Math.max(shownIndex, 0))}
            onTouchStart={(e) => (swipeX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - (swipeX.current ?? e.changedTouches[0].clientX);
              if (photos.length > 1 && Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
              swipeX.current = null;
            }}
          >
            {shownImage && (
              <SanityImage
                key={shownImage.asset._id}
                image={shownImage}
                alt={`${p.name} stüdyo fotoğrafı`}
                fill
                sizes="(max-width: 999px) 100vw, 60vw"
                objectFit="contain"
                quality={85}
                priority
              />
            )}
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
          {model && (
            <div className="v-top">
              <div className="seg" role="group" aria-label="Görünüm">
                <button
                  type="button"
                  aria-pressed={view === "3d"}
                  disabled={failed}
                  title={failed ? "Tarayıcınız 3D önizlemeyi desteklemiyor" : undefined}
                  onClick={() => setView("3d")}
                >
                  3D
                </button>
                <button type="button" aria-pressed={view === "photo"} onClick={() => setView("photo")}>
                  Fotoğraf
                </button>
              </div>
              {view === "3d" && (
                <div className="seg" role="group" aria-label="Ortam">
                  {(Object.keys(MODE_LABELS) as Mode[]).map((m) => (
                    <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
                      {MODE_LABELS[m]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {view === "3d" && model ? (
            <div className="v-bot">
              <div className="power">
                {callable && (
                  <button className="pwr call" type="button" aria-pressed={call} onClick={() => setCall(!call)}>
                    <i>{ICON_BELL}</i>
                    <span>{call ? "Çağrı açık" : "Garson çağır"}</span>
                  </button>
                )}
                {ownLight && (
                  <>
                  <button className="pwr" type="button" aria-pressed={on} aria-label="Işık" onClick={() => setOn(!on)}>
                    <i>{ICON_PWR}</i>
                    <span aria-hidden="true">{on ? "Açık" : "Kapalı"}</span>
                  </button>
                  <div className="dim" role="group" aria-label="Işık seviyesi">
                    {LEVELS.map((n, i) => (
                      <button
                        key={n}
                        type="button"
                        aria-label={n}
                        title={n}
                        aria-pressed={on && i === lvl}
                        className={on && i <= lvl ? "lit" : undefined}
                        onClick={() => {
                          setLvl(i);
                          setOn(true);
                        }}
                      >
                        <b style={{ height: 5 + i * 5 }} />
                      </button>
                    ))}
                  </div>
                  </>
                )}
              </div>
              <span className="v-hint">Sürükleyerek çevirin, tekerlekle yakınlaştırın</span>
            </div>
          ) : (
            photos.length > 1 && (
              <>
                <div className="v-thumbs" role="group" aria-label="Fotoğraflar">
                  {photos.map((img, i) => (
                    <button key={img.asset._id ?? i} type="button" aria-label={`Fotoğraf ${i + 1}`} aria-pressed={shownIndex === i} onClick={() => setGalleryIndex(i)}>
                      <SanityImage image={img} width={112} height={134} sizes="56px" objectFit="cover" noBlur />
                    </button>
                  ))}
                </div>
                <div className="v-arrows">
                  <button type="button" aria-label="Önceki fotoğraf" onClick={() => step(-1)}>
                    {ARROW("M10 3 5 8l5 5")}
                  </button>
                  <button type="button" aria-label="Sonraki fotoğraf" onClick={() => step(1)}>
                    {ARROW("m6 3 5 5-5 5")}
                  </button>
                </div>
              </>
            )
          )}
        </div>
        <Lightbox
          images={photos}
          index={zoom}
          onIndexChange={(i) => {
            setZoom(i);
            setGalleryIndex(i);
          }}
          onClose={closeZoom}
        />

        <div className="cfg">
          <div className="cfg-head">
            <h1 data-long={name.length > 18 || undefined}>{name}</h1>
            <span className="meta">{p.summary || p.category?.title}</span>
            <div className={`price${fromPrice.pending ? " wait" : ""}`}>
              {fromPrice.text ? (
                <>
                  Başlangıç fiyatı {fromPrice.text}
                  <span>{finishes.length > 1 ? ", adet ve kaplamaya göre değişir" : ", adede göre değişir"}</span>
                </>
              ) : (
                <span>Adet ve seçeneklere göre projeye özel fiyatlandırılır</span>
              )}
            </div>
          </div>

          {finish && info && (
            <div className="opt">
              <div className="opt-h">
                <h2>{word === "gövde" ? "Ahşap rengi" : "Kasa rengi"}</h2>
                <span>{finish.name}</span>
              </div>
              <div className="sw">
                {finishes.map((f) => (
                  <button
                    key={f._id}
                    type="button"
                    aria-label={f.name}
                    title={f.name}
                    aria-pressed={f._id === finishId}
                    style={{ background: swatchBg(f.hex ?? "#888888", finishKind(f) === "metal") }}
                    onClick={() => {
                      pickFinish(f);
                      setGalleryIndex(null);
                    }}
                  />
                ))}
              </div>
              <div className="code-card">
                <i style={{ background: swatchBg(finish.hex ?? "#888888", finishKind(finish) === "metal") }} />
                <div>
                  <b>
                    {finish.name}
                    {info.code && <span className="code">{info.code}</span>}
                  </b>
                  <p>{info.line}</p>
                  <small>{info.note}</small>
                </div>
                {info.copy && (
                  <button className="copy" type="button" onClick={copyCode}>
                    {copied ?? "Kodu kopyala"}
                  </button>
                )}
              </div>
            </div>
          )}

          {shade && (
            <div className="opt">
              <div className="opt-h">
                <h2>{shadeWords!.title}</h2>
                <span>{shade.name}</span>
              </div>
              <div className="sw">
                {shades.map((s) => (
                  <button
                    key={s._id}
                    type="button"
                    aria-label={`${s.name} ${SHADE_WORDS[s.material].word}`}
                    title={s.name}
                    aria-pressed={s._id === shadeId}
                    style={{ background: swatchBg(s.hex ?? "#cccccc", false) }}
                    onClick={() => {
                      setShadeId(s._id);
                      setGalleryIndex(null);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {k && (
            <div className="opt">
              <div className="opt-h">
                <h2>Işık rengi</h2>
                <span>
                  {kName(k)} ({k} K)
                </span>
              </div>
              <div className="kopts" style={{ "--n": ks.length } as React.CSSProperties}>
                {ks.length === 1 ? (
                  <div className="kopt is-info">
                    <span className="sw-k" style={{ background: `rgb(${rgbStr(k)})` }} />
                    <b>{k} K</b>
                    <span>{kName(k)}</span>
                  </div>
                ) : (
                  ks.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className="kopt"
                      aria-pressed={v === k}
                      onClick={() => {
                        setK(v);
                        setOn(true);
                      }}
                    >
                      <span className="sw-k" style={{ background: `rgb(${rgbStr(v)})` }} />
                      <b>{v} K</b>
                      <span>{kName(v)}</span>
                    </button>
                  ))
                )}
              </div>
              {tableLamp && <p className="kdesc">Önerilen kullanım: {kUse(k)}.</p>}
            </div>
          )}

          {p.chargeOptions && (
            <div className="opt">
              <div className="opt-h">
                <h2>Batarya</h2>
              </div>
              <div className="chips">
                {(Object.keys(POWER) as Power[]).map((key) => (
                  <button key={key} type="button" data-tier={key} aria-pressed={power === key} onClick={() => setPower(key)}>
                    {POWER[key].label}
                    <small>{POWER[key].detail}</small>
                  </button>
                ))}
              </div>
              {tier?.summary && <p className="kdesc">{tier.summary}</p>}
            </div>
          )}

          {!p.chargeOptions && p.chargeOnly && tier?.summary && (
            <div className="opt">
              <div className="opt-h">
                <h2>Batarya</h2>
                <span>{POWER[p.chargeOnly].label}</span>
              </div>
              <p className="kdesc">{tier.summary}</p>
            </div>
          )}

          {(p.options ?? [])
            .filter((o) => o.values?.length)
            .map((o) => (
              <div className="opt" key={o.name}>
                <div className="opt-h">
                  <h2>{o.name}</h2>
                </div>
                <div className="chips">
                  {o.values!.map((v) => (
                    <button key={v} type="button" aria-pressed={options[o.name] === v} onClick={() => pickOption(o.values!, o.name, v)}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}

          <div className="summary">
            <h2>Seçiminiz</h2>
            <dl>
              {summaryRows.map(([a, b]) => (
                <div key={a} className="contents">
                  <dt>{a}</dt>
                  <dd>{b}</dd>
                </div>
              ))}
            </dl>
            {price.text && (
              <div className={`summary-price${price.pending ? " wait" : ""}`}>
                {/* the headline quotes the cheaper tier, so with both tiers this names the chosen one */}
                <span>{p.chargeOptions ? `${power === "premium" ? "Premium" : "Ekonomik"} ile adet fiyatı` : "Başlangıç adet fiyatı"}</span>
                <b>{price.text}</b>
                <span>Toplam, {qty} adet</span>
                <b className="total">{price.total(qty)}</b>
                <p>Son fiyat adet ve seçeneklere göre teklifte belli olur.</p>
              </div>
            )}
          </div>

          <div className="buy actions-main">
            <div className="actions">
              <Qty id="qty" value={qty} onChange={setQty} />
              <button className="btn btn-amber" type="button" onClick={addToQuote}>
                Teklif listesine ekle
              </button>
            </div>
            <a className="btn btn-line" href={askHref} target="_blank" rel="noopener">
              <WaIcon />
              WhatsApp&apos;tan sorun
            </a>
          </div>
        </div>
      </div>

      <div className="pbar">
        <Qty id="qty2" value={qty} onChange={setQty} />
        <button className="btn btn-amber" type="button" onClick={addToQuote}>
          <span className="pb-l">
            Teklife ekle<small>{(!price.pending && price.total(qty)) || [finish?.name, shade?.name, k && `${k} K`].filter(Boolean).join(", ")}</small>
          </span>
        </button>
        <a className="btn btn-line wa-mini" href={askHref} target="_blank" rel="noopener" aria-label="WhatsApp'tan sorun">
          <WaIcon />
        </a>
      </div>
    </>
  );
}
