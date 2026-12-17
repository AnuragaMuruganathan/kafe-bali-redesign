"use client";
import { useEffect, useRef, useState } from "react";
import { JUICES } from "@/lib/content";

type Scene = Awaited<ReturnType<typeof import("@/lib/juiceScene").createJuices>>;

export default function Juices() {
  const sec = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const [i, setI] = useState(3);
  const [ready, setReady] = useState(false);
  const [flat, setFlat] = useState(false); // no WebGL: the still picture stays
  const chosen = useRef(3);
  const pick = (n: number) => {
    setI(n);
    chosen.current = n;
    scene.current?.pick(n);
  };

  useEffect(() => {
    let dead = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        import("@/lib/juiceScene")
          .then(({ createJuices }) => createJuices(canvas.current!, { section: sec.current!, still, onPick: pick, onReady: () => !dead && setReady(true) }))
          .then((s) => {
            if (dead) return s.destroy();
            scene.current = s;
            s.pick(chosen.current);
          })
          .catch(() => !dead && setFlat(true));
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(sec.current!);
    // With a mouse and a fast link, fetch the scene early so a jump from the menu finds it waiting.
    const warm = matchMedia("(hover: hover)").matches ? window.setTimeout(() => void import("@/lib/juiceScene"), 3500) : 0;
    return () => {
      dead = true;
      io.disconnect();
      clearTimeout(warm);
      scene.current?.destroy();
      scene.current = null;
      setReady(false);
    };
  }, []);

  return (
    <section id="juices" ref={sec} className="sec juices" style={{ backgroundColor: JUICES[3].bg }} aria-labelledby="juices-h">
      <div className="juice-grid">
        <div className="juice-copy">
          <h2 id="juices-h">Cold pressed, four ways</h2>
          <div className="pours" role="radiogroup" aria-label="Choose a juice">
            {JUICES.map((j, n) => (
              <label key={j.name} className={n === i ? "on" : ""}>
                <input type="radio" name="juice" checked={n === i} onChange={() => pick(n)} />
                <span className="chip" style={{ background: `linear-gradient(${j.bright}, ${j.deep})` }} />
                <span className="pour-t">
                  <b>{j.name}</b>
                  <span>{j.mix}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="juice-note">65K a glass, and never with a plastic straw. The drinks list also has kombucha, jamu, smoothies and raw cacao.</p>
        </div>
        <div className="juice-view" role="img" aria-label={`Four glasses of cold pressed juice with steel straws, ${JUICES[i].name} in front`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/img/glasses-${flat ? "full" : "empty"}.webp`} alt="" loading="lazy" decoding="async" className={ready ? "gone" : ""} />
          <canvas ref={canvas} className={ready ? "ready" : ""} />
        </div>
      </div>
    </section>
  );
}
