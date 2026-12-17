"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { HOLIDAY, LINKS } from "@/lib/content";
import Tiles from "./Tiles";

const wa = (t: string) => `${LINKS.waBook}&text=${encodeURIComponent(t)}`;

export default function Evenings() {
  // The holiday menu takes itself down the day after it ends, by the clock in Bali.
  const [holiday, setHoliday] = useState(true);
  useEffect(() => {
    setHoliday(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(new Date()) <= HOLIDAY.lastDay);
  }, []);
  return (
    <section id="evenings" className="sec evenings" aria-labelledby="evenings-h">
      <div className="wrap evenings-grid">
        <Tiles src="catering" small alt="A long table of Balinese dishes, marigolds and candles laid out for a catered event" cols={2} rows={2} className="evenings-pic" />
        <div className="evenings-copy">
          <h2 id="evenings-h">Stay for the evening</h2>
          <ul data-set>
            {holiday && (
              <li>
                <h3>{HOLIDAY.title}</h3>
                <p>{HOLIDAY.text}</p>
              </li>
            )}
            <li className="with-art">
              <Image src="/img/all-soul.webp" alt="All Soul Everything artwork: two laughing guests in front of a red curtain" width={580} height={318} />
              <div>
                <h3>All Soul Everything</h3>
                <p>Our night of soul music, poetry and talks at KAFE. <a href={wa("Hi KAFE, when is the next All Soul Everything night?")} target="_blank" rel="noopener">Ask for the next date</a></p>
              </div>
            </li>
            <li>
              <h3>Catering and big tables</h3>
              <p>We cook for events and group meals, with a menu shaped around your guests and their diets.</p>
            </li>
          </ul>
          <div className="row">
            <a className="btn btn-white" href="#book">Book a table</a>
            <a className="btn btn-ghost" href={wa("Hi KAFE, I have a question about catering.")} target="_blank" rel="noopener">Ask about catering</a>
          </div>
        </div>
      </div>
    </section>
  );
}
