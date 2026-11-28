import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { StoreProvider } from "@/lib/store";
import ItemSheet from "@/components/ItemSheet";
import "./globals.css";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: { default: "Baker's Mansion · Bakes & Fries, Selaiyur", template: "%s · Baker's Mansion" },
  description: "Order fresh puffs, cakes, desserts, fries, chaat and more from Baker's Mansion, Selaiyur, Chennai. Zero commission, delivered by the shop.",
  manifest: `${base}/manifest.webmanifest`,
  icons: { icon: `${base}/brand/icon-192.png`, apple: `${base}/apple-touch-icon.png` },
  openGraph: { title: "Baker's Mansion", description: "Bakes & Fries, delivered in Selaiyur", images: [`${base}/brand/icon-512.png`] },
};

export const viewport: Viewport = {
  themeColor: "#1c0e07",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <StoreProvider>
          {children}
          <ItemSheet />
          <Toaster position="top-center" toastOptions={{ style: { background: "#3b1e12", color: "#fff8ec", border: "1px solid #c99a2e" } }} />
        </StoreProvider>
      </body>
    </html>
  );
}
