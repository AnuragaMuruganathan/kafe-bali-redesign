"use client";
import { useEffect, useState, type FormEvent } from "react";
import { LINKS } from "@/lib/content";
import Tiles from "./Tiles";

const bali = (opt: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar", ...opt }).format(new Date());
const TIMES = Array.from({ length: 31 }, (_, i) => `${String(7 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

export default function Book() {
  const [min, setMin] = useState<string>();
  const [sent, setSent] = useState("");
  useEffect(() => setMin(bali({ year: "numeric", month: "2-digit", day: "2-digit" })), []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = `Hi KAFE, I'd like to book a table.\nName: ${f.get("name")}\nDate: ${f.get("date")}\nTime: ${f.get("time")}\nGuests: ${f.get("guests")}${f.get("note") ? `\nNote: ${f.get("note")}` : ""}`;
    const url = `${LINKS.waBook}&text=${encodeURIComponent(text)}`;
    setSent(url);
    window.open(url, "_blank", "noopener");
  };

  return (
    <section id="book" className="sec book" aria-labelledby="book-h">
      <div className="wrap book-grid">
        <div className="book-form">
          <h2 id="book-h">Save me a table</h2>
          <p className="lead">Fill this in and it opens as a WhatsApp message to our booking line. We confirm there.</p>
          <form onSubmit={submit}>
            <label className="f-name">Your name<input name="name" autoComplete="name" required maxLength={60} /></label>
            <label className="f-date">Date<input name="date" type="date" min={min} required /></label>
            <label className="f-time">Time<select name="time" defaultValue="19:00">{TIMES.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="f-guests">Guests<input name="guests" type="number" inputMode="numeric" min={1} max={60} defaultValue={2} required /></label>
            <label className="f-note">Anything we should know? (optional)<input name="note" autoComplete="off" maxLength={200} /></label>
            <button type="submit" className="btn btn-red">Send on WhatsApp</button>
          </form>
          <p role="status" className="status">{sent && <>Didn&rsquo;t open? <a href={sent} target="_blank" rel="noopener">Open the message again</a></>}</p>
        </div>
        <div className="book-side">
          <Tiles src="outside" small alt="The KAFE street front on Jalan Hanoman with its red sign and planted porch" cols={2} rows={2} pos="30% 30%" className="book-pic" />
          <dl>
            <div><dt>Open daily</dt><dd>7 am to 11 pm<br />Last order 10 pm</dd></div>
            <div><dt>Call with a question</dt><dd><a href="tel:+628111793455">+62 811 1793 455</a></dd></div>
            <div><dt>Write to us</dt><dd><a href="mailto:booking@kafe-bali.com">booking@kafe-bali.com</a></dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
