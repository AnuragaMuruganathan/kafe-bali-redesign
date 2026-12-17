"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LINKS } from "@/lib/content";
import { HERO_PHOTOS } from "@/lib/photos";
import Letter from "./Letter";

type Scene = ReturnType<typeof import("@/lib/heroScene").createHero>;

/** One tile's share of a photo. Phones stack the tiles two by two and use a crop made for that shape. */
function Face({ n, i }: { n: number; i: number }) {
  if (n < 0) return <Letter i={i} />;
  const p = HERO_PHOTOS[n];
  return (
    <picture>
      <source media="(max-width: 699px)" srcSet={`/img/${p.src}-tall.webp`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/img/${p.src}.webp`} alt="" decoding="async" style={{ "--px": `${p.x * 100}%`, "--py": `${p.y * 100}%` } as CSSProperties} />
    </picture>
  );
}

export default function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const grid = useRef<HTMLSpanElement>(null);
  const scene = useRef<Scene | null>(null);
  const [gl, setGl] = useState(false);
  const [photo, setPhoto] = useState(0);
  const [faces, setFaces] = useState([-1, 0]); // photo on the front and back of every tile, -1: logo letters
  const [open, setOpen] = useState<boolean | null>(null);
  const turns = useRef(1);
  const busy = useRef(false);

  useEffect(() => {
    const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
    setOpen(h >= 7 && h < 23);
  }, []);

  useEffect(() => {
    // The lit WebGL slabs answer to a mouse. Touch screens keep the CSS 3D tiles: same turn, no GPU scene to load.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (min-width: 700px)").matches) return;
    let dead = false;
    const g = grid.current!;
    import("@/lib/heroScene").then(({ createHero }) => {
      if (dead) return;
      try {
        const played = Number(g.querySelector(".slab")?.getAnimations()[0]?.currentTime ?? 0);
        scene.current = createHero(canvas.current!, g, { startOnPhoto: played > 2300, onPhoto: setPhoto, onReady: () => setGl(true) });
      } catch {
        /* no WebGL: the CSS tiles underneath stay in place */
      }
    });
    const onScroll = () => scene.current?.scroll(Math.min(1, scrollY / innerHeight));
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      dead = true;
      removeEventListener("scroll", onScroll);
      scene.current?.destroy();
      scene.current = null;
      setGl(false);
    };
  }, []);

  /** The CSS version of the turn: the next photo goes on the hidden side, then each tile steps back and flips. */
  const turnTiles = async (from: number) => {
    if (busy.current) return;
    busy.current = true;
    const next = (photo + 1) % HERO_PHOTOS.length;
    const img = new Image();
    img.src = `/img/${HERO_PHOTOS[next].src}${matchMedia("(max-width: 699px)").matches ? "-tall" : ""}.webp`;
    await img.decode().catch(() => {});
    const a = turns.current * 180;
    turns.current += 1;
    setFaces((f) => (turns.current % 2 ? [f[0], next] : [next, f[1]]));
    setPhoto(next);
    await new Promise(requestAnimationFrame);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tiles = [...(grid.current?.children ?? [])] as HTMLElement[];
    await Promise.all(
      tiles.map((tile, i) => {
        const time = { duration: still ? 0 : 950, delay: still ? 0 : Math.abs(i - from) * 90, fill: "both" as const };
        const slab = tile.firstElementChild!;
        tile.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0.12)" }, { transform: "scaleX(1)" }], { ...time, pseudoElement: "::before" });
        return slab.animate(
          [
            { transform: `translateZ(0) rotateY(${a}deg)`, easing: "cubic-bezier(.6,0,.85,.6)" },
            { transform: `translateZ(-90px) rotateY(${a + 90}deg)`, easing: "cubic-bezier(.15,.4,.35,1)" },
            { transform: `translateZ(0) rotateY(${a + 180}deg)` },
          ],
          time,
        ).finished;
      }),
    ).catch(() => {});
    busy.current = false;
  };

  const at = (x: number, y: number) => {
    const cells = [...grid.current!.children].map((c) => c.getBoundingClientRect());
    const i = cells.findIndex((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
    const r = cells[i];
    return { i, x: r ? ((x - r.left) / r.width) * 2 - 1 : 0, y: r ? ((y - r.top) / r.height) * 2 - 1 : 0 };
  };

  return (
    <section id="top" className="sec hero" aria-labelledby="hero-h">
      <div className="wrap hero-grid">
        <button
          type="button"
          className={`stage ${gl ? "gl" : ""}`}
          aria-label={`Photo: ${HERO_PHOTOS[photo].alt}. Press to turn the tiles to the next photo.`}
          onClick={(e) => {
            const from = Math.max(0, e.detail ? at(e.clientX, e.clientY).i : 0);
            if (gl) scene.current?.turn(from);
            else turnTiles(from);
          }}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const p = at(e.clientX, e.clientY);
            scene.current?.point(p.i, p.x, p.y);
          }}
          onPointerLeave={() => scene.current?.point(-1, 0, 0)}
        >
          <span ref={grid} className="hero-tiles">
            {[0, 1, 2, 3].map((i) => (
              <span className="tile" key={i}>
                <span className="slab">
                  <span className="face"><Face n={faces[0]} i={i} /></span>
                  <span className="face back"><Face n={faces[1]} i={i} /></span>
                  <span className="edge" /><span className="edge right" />
                </span>
              </span>
            ))}
          </span>
          <canvas ref={canvas} aria-hidden="true" />
        </button>
        <div className="hero-copy">
          <h1 id="hero-h">Ubud&rsquo;s local hang out for home cooked &amp; healthy comfort food</h1>
          <div className="hero-side">
            <p>Organic where we can, grown close by, and cooked for vegans, keto eaters and coffee freaks at the same table.</p>
            <div className="row">
              <a className="btn btn-red" href="#book">Book a table</a>
              <a className="btn btn-line" href={LINKS.order} target="_blank" rel="noopener">Order online</a>
            </div>
            <p className="open-now">
              {open === null ? "Open daily, 7 am to 11 pm" : open ? "Open now, until 11 pm" : "Closed now, back at 7 am"}
              <span>Jl. Hanoman 44B</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
