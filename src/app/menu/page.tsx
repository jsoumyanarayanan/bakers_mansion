import type { Metadata } from "next";
import MenuView from "@/views/MenuView";

export const metadata: Metadata = {
  title: "Menu",
  description: "The full Baker's Mansion menu at printed prices: chaat, sandwiches, fries, burgers, pizza, shakes, juices, ice cream and fresh cream cakes. Pure vegetarian. Order on WhatsApp.",
};

export default function Page() {
  return <MenuView />;
}
