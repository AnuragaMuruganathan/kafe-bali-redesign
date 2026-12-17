import type { Metadata, Viewport } from "next";
import { Montserrat, Nunito } from "next/font/google";
import "./globals.css";

const display = Montserrat({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Nunito({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://kafe-bali.com"),
  title: "KAFE Ubud | Home cooked & healthy comfort food in Bali",
  description:
    "Ubud's local hang out since 2004. Organic, locally grown food for vegans, keto eaters and carnivores, open 7 am to 11 pm on Jl. Hanoman 44B.",
  openGraph: { title: "KAFE Ubud", description: "Home cooked and healthy comfort food on Jl. Hanoman, Ubud.", images: ["/og.jpg"], type: "website" },
};

export const viewport: Viewport = { themeColor: "#b41727", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "KAFE Ubud",
  url: "https://kafe-bali.com/",
  telephone: "+62 811 1793 455",
  email: "booking@kafe-bali.com",
  openingHours: "Mo-Su 07:00-23:00",
  address: { "@type": "PostalAddress", streetAddress: "Jl. Hanoman No. 44B", addressLocality: "Ubud", addressRegion: "Bali", addressCountry: "ID" },
  geo: { "@type": "GeoCoordinates", latitude: -8.5140987, longitude: 115.2641559 },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
