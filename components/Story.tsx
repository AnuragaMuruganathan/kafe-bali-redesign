import Tiles from "./Tiles";

export default function Story() {
  return (
    <section id="story" className="sec story" aria-labelledby="story-h">
      <div className="wrap story-grid">
        <div className="story-copy">
          <h2 id="story-h">Feeding Ubud since 2004</h2>
          <p className="lead">
            KAFE opened on Jalan Hanoman in late 2004 and became the neighbourhood table. We cook with locally sourced, natural and organic ingredients as much as possible, for a menu that runs from keto to vegan and never asks you to explain yourself.
          </p>
          <ul className="facts" data-set>
            <li><b>Everyone eats</b><span>Vegetarian, vegan, raw, pescatarian, gluten free, keto and carnivore, adults and kids alike.</span></li>
            <li><b>Stay a while</b><span>Fast wifi, AC inside, parking, and an outdoor porch where dogs are welcome.</span></li>
            <li><b>A family of 20</b><span>Head chef Adi and manager Franky have been with us for almost 10 years.</span></li>
          </ul>
        </div>
        <Tiles src="family" small alt="A family choosing lunch at a wooden table while a KAFE waitress takes the order" cols={3} rows={2} pos="50% 50%" className="story-pic" />
      </div>
    </section>
  );
}
