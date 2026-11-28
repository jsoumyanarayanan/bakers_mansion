import type { Metadata, Viewport } from "next";
import { SheetProvider } from "@/lib/sheet";
import { MenuProvider } from "@/lib/menu-context";
import ItemSheet from "@/components/ItemSheet";
import { EMAIL, GOOGLE_LISTING, PHONE_ALT, PHONE_MAIN, branches } from "@/data/menu";
import "./globals.css";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const SITE = `https://jsoumyanarayanan.github.io${base}`;

const DESCRIPTION =
  "Baker's Mansion is a fully vegetarian café-bakery serving since 2010, with branches in Mappedu, Tambaram and Aalapakkam, New Perungalathur. Chaat, sandwiches, fries, pizza, milkshakes, ice cream and fresh cream cakes. Open 11 am to 9 pm daily. Order on WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Baker's Mansion · Bakes, Cakes, Fries, Chaat & Ice Creams, Tambaram & New Perungalathur", template: "%s · Baker's Mansion" },
  description: DESCRIPTION,
  manifest: `${base}/manifest.webmanifest`,
  icons: { icon: `${base}/brand/icon-192.png`, apple: `${base}/apple-touch-icon.png` },
  openGraph: {
    title: "Baker's Mansion · We Love to Bake",
    description: "Fully vegetarian café-bakery since 2010 in Tambaram and New Perungalathur. Chaat, sandwiches, pizza, shakes and fresh cream cakes. Order on WhatsApp.",
    images: [`${base}/brand/icon-512.png`],
    locale: "en_IN",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fff8ec",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const hours = { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "11:00", closes: "21:00" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Baker's Mansion",
  url: SITE,
  logo: `${SITE}/brand/icon-512.png`,
  email: EMAIL,
  foundingDate: "2010",
  sameAs: [GOOGLE_LISTING],
  telephone: [PHONE_MAIN.display.replace(/\s/g, "-").replace("+91-", "+91-"), PHONE_ALT.display.replace(/\s/g, "-")],
  location: branches.map((b) => ({
    "@type": "Bakery",
    name: `Baker's Mansion, ${b.name}`,
    servesCuisine: "Vegetarian café bakery",
    telephone: PHONE_MAIN.display.replace(/\s/g, "-"),
    email: EMAIL,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.address.split(", Chennai")[0],
      addressLocality: "Chennai",
      addressRegion: "Tamil Nadu",
      postalCode: b.postalCode,
      addressCountry: "IN",
    },
    hasMap: b.directions,
    ...(b.geo ? { geo: { "@type": "GeoCoordinates", latitude: b.geo.lat, longitude: b.geo.lng } } : {}),
    openingHoursSpecification: hours,
  })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <MenuProvider>
          <SheetProvider>
            {children}
            <ItemSheet />
          </SheetProvider>
        </MenuProvider>
      </body>
    </html>
  );
}
