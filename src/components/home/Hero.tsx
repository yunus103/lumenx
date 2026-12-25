"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { rgbStr } from "@/lib/light";
import type { HeroSlide, HomePage } from "@/types";

// Pre-rendered frames of the 3D scene, cross-faded (the demo's hero). Each scene has a lit and an unlit frame,
// desktop (d) and phone (m), in public/renders: hero-<scene>-<d|m>-<on|off>.webp
const K = 2700; // table lamps are 2700 K only
const LEVELS = [0, 0.38, 0.68, 1];
const LEVEL_NAMES = ["Kapalı", "Düşük", "Orta", "Yüksek"];
const HOLD_MS = 5000;
const PRELOAD_MS = 1500;

type HeroProps = Partial<
  Pick<HomePage, "heroTitle" | "heroText" | "heroPrimaryLabel" | "heroPrimaryLink" | "heroSecondaryLabel" | "heroSecondaryLink" | "heroSlides">
>;

function Frame({ scene, lit, first }: { scene: string; lit: boolean; first: boolean }) {
  const src = (d: string) => `/renders/hero-${scene}-${d}-${lit ? "on" : "off"}.webp`;
  return (
    <picture className={`hero-frame${lit ? " lit" : ""}`}>
      <source media="(max-width: 759px)" srcSet={src("m")} />
      <img src={src("d")} alt="" width={2400} height={1350} fetchPriority={first && lit ? "high" : undefined} />
    </picture>
  );
}

const decodeFrames = (el: HTMLElement) => Promise.all([...el.querySelectorAll("img")].map((img) => img.decode()));

const MOTION = "(prefers-reduced-motion: reduce)";
const watchMotion = (cb: () => void) => {
  const mq = matchMedia(MOTION);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const mayAutoplay = () =>
  !matchMedia(MOTION).matches && !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

export function Hero({ heroSlides, ...props }: HeroProps) {
  const slides: HeroSlide[] = heroSlides ?? [];
  const count = slides.length;
  const root = useRef<HTMLElement>(null);
  const slideEls = useRef<(HTMLDivElement | null)[]>([]);

  const [index, setIndex] = useState(0);
  // the slide on its way in: shown once its frames are decoded, so a slow connection never fades to an empty scene
  const [target, setTarget] = useState(0);
  const [loaded, setLoaded] = useState([0]);
  const [lv, setLv] = useState(3);
  // the unlit frames load only after the visitor touches the light; until then the lit frame stays at full
  const [touched, setTouched] = useState(false);
  const [dimmable, setDimmable] = useState(false);
  const [inView, setInView] = useState(true);
  const [choice, setChoice] = useState<boolean | null>(null);
  const autoplay = useSyncExternalStore(watchMotion, mayAutoplay, () => true);
  const playing = choice ?? autoplay;

  const load = useCallback((i: number) => setLoaded((l) => (l.includes(i) ? l : [...l, i])), []);
  const go = useCallback((i: number) => {
    load(i);
    setTarget(i);
  }, [load]);

  useEffect(() => {
    document.documentElement.style.setProperty("--glow", rgbStr(K));
  }, []);

  useEffect(() => {
    let onScreen = true;
    const update = () => setInView(onScreen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      update();
    }, { threshold: 0.25 });
    io.observe(root.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!playing || !inView || count < 2 || target !== index) return;
    const next = (index + 1) % count;
    const preload = setTimeout(() => load(next), PRELOAD_MS);
    const advance = setTimeout(() => go(next), HOLD_MS);
    return () => {
      clearTimeout(preload);
      clearTimeout(advance);
    };
  }, [playing, inView, count, index, target, lv, load, go]);

  useEffect(() => {
    const el = slideEls.current[target];
    if (target === index || !el) return;
    let stale = false;
    decodeFrames(el).then(
      () => !stale && setIndex(target),
      // a frame that failed to load: stay on this slide, the next turn tries again
      () => !stale && setTarget(index),
    );
    return () => {
      stale = true;
    };
  }, [target, index, touched]);

  useEffect(() => {
    const el = slideEls.current[index];
    if (!touched || dimmable || !el) return;
    const ready = () => setDimmable(true);
    decodeFrames(el).then(ready, ready);
  }, [touched, dimmable, index]);

  const pickL = (v: number) => {
    setTouched(true);
    setLv(v);
  };

  const slide = slides[index];
  const light = lv ? `${K}\u00a0K, ${LEVEL_NAMES[lv].toLocaleLowerCase("tr")}` : "kapalı";

  return (
    <section className="hero" id="top" aria-label="Giriş" ref={root}>
      <div className="hero-media" style={{ "--lv": dimmable ? LEVELS[lv] : 1 } as React.CSSProperties}>
        {slides.map((s, i) => (
          <div
            key={s._key}
            ref={(el) => {
              slideEls.current[i] = el;
            }}
            className={`hero-slide${i === index ? " on" : ""}`}
            data-scene={s.scene}
          >
            {loaded.includes(i) && (
              <>
                {touched && <Frame scene={s.scene} lit={false} first={false} />}
                <Frame scene={s.scene} lit first={i === 0} />
              </>
            )}
          </div>
        ))}
        <button className="hero-hit" type="button" aria-label="Lambaya dokunun: ışık seviyesini değiştirir" onClick={() => pickL((lv + 3) % 4)} />
      </div>
      <div className="wrap hero-in">
        <div className="hero-copy">
          <h1>{props.heroTitle}</h1>
          {props.heroText && <p className="lede">{props.heroText}</p>}
          <div className="cta-row">
            {props.heroPrimaryLabel && props.heroPrimaryLink && (
              <Link prefetch={false} className="btn btn-light" href={props.heroPrimaryLink}>
                {props.heroPrimaryLabel}
              </Link>
            )}
            {props.heroSecondaryLabel && props.heroSecondaryLink && (
              <Link prefetch={false} className="btn btn-line" href={props.heroSecondaryLink}>
                {props.heroSecondaryLabel}
              </Link>
            )}
          </div>
        </div>
        <div className="hero-ctl">
          {count > 1 && (
            <div className="hero-nav" role="group" aria-label="Sahneler">
              {slides.map((s, i) => (
                <button key={s._key} type="button" className="hero-dot" aria-label={s.caption} aria-current={i === target || undefined} onClick={() => go(i)} />
              ))}
              <button
                type="button"
                className="hero-play"
                aria-label={playing ? "Sahne geçişini durdur" : "Sahne geçişini başlat"}
                onClick={() => setChoice(!playing)}
              >
                <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true">
                  <path d={playing ? "M2 1h3v10H2zM7 1h3v10H7z" : "M2.5 1l8 5-8 5z"} />
                </svg>
              </button>
            </div>
          )}
          <div className="seg seg-l" role="group" aria-label="Işık seviyesi">
            {LEVEL_NAMES.map((n, i) => (
              <button key={n} type="button" aria-pressed={i === lv} onClick={() => pickL(i)}>
                {n}
              </button>
            ))}
          </div>
          {slide && (
            <p className="hero-cap">
              {slide.slug ? (
                <Link prefetch={false} href={`/urun/${slide.slug}`}>
                  {slide.caption}
                </Link>
              ) : (
                slide.caption
              )}
              , {light}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
