"use client";
import { useRef, useState } from "react";
import { MENU } from "@/lib/content";
import Tiles from "./Tiles";

export default function Menu() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const c = MENU[i];
  const pick = (n: number, focus = false) => {
    const k = (n + MENU.length) % MENU.length;
    setI(k);
    if (focus) tabs.current[k]?.focus();
    const t = tabs.current[k];
    t?.parentElement?.scrollTo({ left: t.offsetLeft - 24, behavior: "smooth" });
  };
  return (
    <section id="menu" className="sec menu" aria-labelledby="menu-h">
      <div className="wrap menu-grid">
        <div className="menu-head">
          <h2 id="menu-h">What are you hungry for?</h2>
          <div role="tablist" aria-label="Menu categories" className="tabs">
            {MENU.map((m, n) => (
              <button
                key={m.id} ref={(el) => { tabs.current[n] = el; }} type="button" role="tab" id={`tab-${m.id}`}
                aria-selected={n === i} aria-controls="menu-panel" tabIndex={n === i ? 0 : -1}
                onClick={() => pick(n)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); pick(n + 1, true); }
                  if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); pick(n - 1, true); }
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <Tiles src={c.image} alt={c.alt} cols={2} rows={2} pos={c.pos} className="menu-pic" />
        <div id="menu-panel" role="tabpanel" aria-labelledby={`tab-${c.id}`} tabIndex={0} className="dishes-wrap">
          <ul className="dishes" key={c.id}>
            {c.dishes.map((d, n) => (
              <li key={d.name} style={{ animationDelay: `${120 + n * 45}ms` }}>
                <div>
                  <h3>{d.name}</h3>
                  <p>{d.note}{d.tag && <em>{d.tag}</em>}</p>
                </div>
                <span className="price">{d.price}<span className="sr"> thousand rupiah</span></span>
              </li>
            ))}
          </ul>
          <div className="menu-foot">
            <a className="btn btn-red" href={c.pdf} target="_blank" rel="noopener">See the full menu<span className="sr"> for {c.label} (PDF, opens in a new tab)</span></a>
            <p>Prices in thousand rupiah.{c.time ? ` ${c.label} is served ${c.time}.` : " Daily specials are on the board."}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
