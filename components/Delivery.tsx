import Image from "next/image";
import { LINKS } from "@/lib/content";

const Ext = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
  <a href={href} target="_blank" rel="noopener" className={className}>{children}</a>
);

export default function Delivery() {
  return (
    <section id="delivery" className="sec delivery" aria-labelledby="delivery-h">
      <div className="wrap delivery-grid">
        <div className="delivery-copy">
          <h2 id="delivery-h">Not leaving the villa? We&rsquo;ll come to you</h2>
          <p className="lead">We deliver around Ubud from 7.30 am to 9.30 pm. Ordering direct is cheaper, because the apps add 20%.</p>
          <div className="ways" data-set>
            <Ext href={LINKS.order} className="way way-main"><b>Order online</b><span>Straight from our kitchen</span></Ext>
            <Ext href={LINKS.waDelivery} className="way"><b>WhatsApp delivery</b><span>+62 821 4581 3300</span></Ext>
            <Ext href={LINKS.gofood} className="way"><b>GoFood</b><span>Gojek app, plus 20%</span></Ext>
            <Ext href={LINKS.grab} className="way"><b>GrabFood</b><span>Grab app, plus 20%</span></Ext>
          </div>
        </div>
        <Ext href={LINKS.maps} className="map">
          <Image src="/img/map.webp" alt="Street map of Ubud showing KAFE on Jalan Hanoman, between Jalan Raya Pengosekan and Jalan Dewi Sita" width={1148} height={528} />
          <span><b>Jl. Hanoman No. 44B, Ubud</b>Open in Google Maps</span>
        </Ext>
      </div>
      <footer className="foot">
        <div className="wrap foot-in">
          <Image src="/brand/logo.png" alt="KAFE" width={431} height={100} />
          <nav aria-label="Social and sister restaurants">
            <Ext href={LINKS.instagram}>Instagram</Ext>
            <Ext href={LINKS.facebook}>Facebook</Ext>
            <Ext href={LINKS.tripadvisor}>Tripadvisor</Ext>
            <Ext href={LINKS.roadtrip}>Road Trip, Uluwatu</Ext>
            <Ext href={LINKS.pavo}>Pavo, Uluwatu</Ext>
          </nav>
          <p>#KafeUbud</p>
        </div>
      </footer>
    </section>
  );
}
