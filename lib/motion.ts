import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

/** Smooth scroll, anchor navigation, settle-to-section, and the word turn on headings. */
export function startMotion() {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const header = () => document.querySelector<HTMLElement>(".hdr")!.offsetHeight;
    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: 0, duration: 1.1 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // When the visitor stops close to a section edge, ease the section into a full fit.
    let timer = 0;
    let pointerDown = false;
    const desktop = matchMedia("(min-width: 1024px) and (pointer: fine)");
    const settle = () => {
      if (!desktop.matches || pointerDown || document.activeElement?.matches("input, select, textarea")) return;
      const h = header();
      const y = lenis.scroll;
      let best = Infinity;
      document.querySelectorAll<HTMLElement>("main > section").forEach((s) => {
        const d = s.getBoundingClientRect().top - h;
        if (Math.abs(d) < Math.abs(best)) best = d;
      });
      if (Math.abs(best) > 2 && Math.abs(best) < innerHeight * 0.32) lenis.scrollTo(y + best, { duration: 0.7 });
    };
    lenis.on("scroll", () => {
      clearTimeout(timer);
      timer = window.setTimeout(settle, 220);
    });
    const down = () => (pointerDown = true);
    const up = () => (pointerDown = false);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);

    // Headings: each word turns up on its base edge, like a tile being set down.
    let splits: SplitText[] = [];
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      document.querySelectorAll<HTMLElement>("main > section:not(#top) h2").forEach((h) => {
        const s = new SplitText(h, { type: "words" });
        splits.push(s);
        gsap.from(s.words, {
          rotationX: -92, opacity: 0, transformOrigin: "50% 100%", transformPerspective: 700,
          duration: 0.7, ease: "power3.out", stagger: 0.035,
          scrollTrigger: { trigger: h, start: "top 88%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-set]").forEach((g) => {
        gsap.from(g.children, { y: 26, opacity: 0, duration: 0.65, ease: "power3.out", stagger: 0.06, scrollTrigger: { trigger: g, start: "top 90%", once: true } });
      });
      ScrollTrigger.refresh();
    });

    return () => {
      alive = false;
      clearTimeout(timer);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      gsap.ticker.remove(tick);
      splits.forEach((s) => s.revert());
      splits = [];
      lenis.destroy();
    };
  });
  return () => mm.revert();
}
