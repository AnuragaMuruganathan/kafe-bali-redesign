import { LINKS } from "@/lib/content";
import Tiles from "./Tiles";

export default function Farm() {
  return (
    <section id="farm" className="sec farm" aria-labelledby="farm-h">
      <div className="wrap farm-grid">
        <div className="farm-copy">
          <h2 id="farm-h">Most of our vegetables grow just up the road</h2>
          <p className="lead">
            Our partner farm, the <a href={LINKS.garden} target="_blank" rel="noopener">Yogi&rsquo;s Garden</a>, sits north of Ubud in Payangan. What it grows is organic or on its way there.
          </p>
          <ul className="deeds" data-set>
            <li><b>Better fats</b><span>Butter, coconut and olive oil. No seed oils, nothing with preservatives.</span></li>
            <li><b>No plastic straws</b><span>One of the first restaurants in Ubud to stop using them.</span></li>
            <li><b>KAFE Kares</b><span>Our little shop sells local crafts and food, with profits going to charity.</span></li>
            <li><b>Reclaimed wood</b><span>Our rustic furniture was built by hand at Dek&rsquo;s studio in Ubud.</span></li>
          </ul>
        </div>
        <div className="farm-pics">
          <Tiles src="terraces" small alt="Green rice terraces and palms north of Ubud" />
          <Tiles src="team" small alt="The KAFE team in red and black shirts, arms crossed and smiling" pos="50% 30%" />
        </div>
      </div>
    </section>
  );
}
