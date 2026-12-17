import Header from "@/components/Header";
import Motion from "@/components/Motion";
import Hero from "@/components/Hero";
import Story from "@/components/Story";
import Menu from "@/components/Menu";
import Juices from "@/components/Juices";
import Farm from "@/components/Farm";
import Reviews from "@/components/Reviews";
import Evenings from "@/components/Evenings";
import Book from "@/components/Book";
import Delivery from "@/components/Delivery";

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Story />
        <Menu />
        <Juices />
        <Farm />
        <Reviews />
        <Evenings />
        <Book />
        <Delivery />
      </main>
      <Motion />
    </>
  );
}
