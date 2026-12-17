"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Letter from "./Letter";

type Props = { src: string; alt: string; cols?: number; rows?: number; pos?: string; className?: string; small?: boolean };

/**
 * A photograph cut across KAFE logo tiles. Tiles start on their red letter side and turn
 * to the photo when they enter the screen; a new `src` turns them again.
 */
export default function Tiles({ src, alt, cols = 4, rows = 1, pos = "50% 50%", className = "", small }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(1); // odd: side B faces the viewer
  const [a, setA] = useState<{ src: string; pos: string } | null>(null);
  const [b, setB] = useState<{ src: string; pos: string } | null>({ src, pos });
  const [armed, setArmed] = useState(false);
  const shown = useRef(src);
  const turnRef = useRef(1);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight) return setArmed(true);
    turnRef.current = 0;
    setTurn(0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setArmed(true);
        requestAnimationFrame(() => {
          turnRef.current = 1;
          setTurn(1);
        });
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (shown.current === src) return;
    shown.current = src;
    let live = true;
    const img = new Image();
    const go = () => {
      if (!live) return;
      setArmed(true);
      turnRef.current += 1;
      (turnRef.current % 2 ? setB : setA)({ src, pos });
      setTurn(turnRef.current);
    };
    img.onload = img.onerror = go;
    img.src = `/img/${src}.webp`;
    return () => {
      live = false;
    };
  }, [src, pos]);

  const face = (f: { src: string; pos: string } | null, i: number) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    if (!f) return <Letter i={i} />;
    const style: CSSProperties = {
      width: `calc(${cols} * 100% + ${cols - 1} * var(--gap))`,
      height: `calc(${rows} * 100% + ${rows - 1} * var(--gap))`,
      left: `calc(${-c} * (100% + var(--gap)))`,
      top: `calc(${-r} * (100% + var(--gap)))`,
      objectPosition: f.pos,
    };
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/img/${f.src}.webp`}
        srcSet={small ? `/img/${f.src}-sm.webp 800w, /img/${f.src}.webp 1200w` : undefined}
        sizes={small ? "(max-width: 700px) 100vw, 700px" : undefined}
        alt="" loading="lazy" decoding="async" style={style}
      />
    );
  };

  return (
    <div ref={ref} role="img" aria-label={alt} className={`tiles ${armed ? "armed" : ""} ${className}`} style={{ "--cols": cols, "--rows": rows } as CSSProperties}>
      {Array.from({ length: cols * rows }, (_, i) => (
        <div className="tile" key={i}>
          <div className="slab" style={{ transform: `rotateY(${turn * 180}deg)`, transitionDelay: `${((i % cols) + Math.floor(i / cols)) * 90}ms` }}>
            <div className="face">{face(a, i)}</div>
            <div className="face back">{face(b, i)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
