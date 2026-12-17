import Image from "next/image";
import { LINKS, REVIEWS } from "@/lib/content";

export default function Reviews() {
  return (
    <section id="reviews" className="sec reviews" aria-labelledby="reviews-h">
      <div className="wrap reviews-grid">
        <div className="reviews-head">
          <h2 id="reviews-h">Regulars, and one very upset visitor</h2>
          <a className="award" href={LINKS.tripadvisor} target="_blank" rel="noopener" aria-label="Tripadvisor Travelers' Choice 2024. Read our reviews (opens in a new tab)">
            <Image src="/brand/travellers-choice.webp" alt="" width={250} height={250} />
          </a>
        </div>
        <div className="quotes" data-set>
          {REVIEWS.map((r) => (
            <figure key={r.title}>
              <blockquote><h3>{r.title}</h3><p>{r.text}</p></blockquote>
              <figcaption>{r.by}</figcaption>
            </figure>
          ))}
        </div>
        <figure className="badreview">
          <Image src="/brand/dog.webp" alt="One of the KAFE dogs, a black and white mutt looking up" width={210} height={148} className="dog" />
          <blockquote>
            <h3>Our favourite bad review</h3>
            <p>&ldquo;A large dog literally came charging at me and chased me down the stairs. I will NOT be going back!&rdquo;</p>
          </blockquote>
          <figcaption>SarahTreeTravers, Melbourne</figcaption>
          <p className="petnote"><b>Please don&rsquo;t pet Buleleng.</b> He is very old and blind, and strangers surprise him.</p>
        </figure>
      </div>
    </section>
  );
}
