"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/content";

export default function Header() {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const secs = [...document.querySelectorAll<HTMLElement>("main > section")];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-50% 0px -49% 0px" });
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("nav-open", open);
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const mq = matchMedia("(min-width: 1080px)");
    const close = () => setOpen(false);
    addEventListener("keydown", key);
    mq.addEventListener("change", close);
    return () => {
      removeEventListener("keydown", key);
      mq.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header className="hdr">
      <a href="#top" className="logo" aria-label="KAFE Ubud, back to top" onClick={() => setOpen(false)}>
        <Image src="/brand/logo.png" alt="KAFE" width={431} height={100} priority />
      </a>
      <nav id="nav" className={open ? "nav open" : "nav"} aria-label="Main">
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} aria-current={active === n.id ? "location" : undefined} onClick={() => setOpen(false)}>
            {n.label}
          </a>
        ))}
      </nav>
      <a href="#book" className="btn btn-white hdr-cta" onClick={() => setOpen(false)}>Book a table</a>
      <button ref={btn} type="button" className="burger" aria-expanded={open} aria-controls="nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M5 7h14M5 12h14M5 17h14" />}</svg>
      </button>
    </header>
  );
}
