import type { Metadata } from "next";
import SearchView from "@/views/SearchView";

export const metadata: Metadata = { title: "Search the menu", description: "Search the Baker's Mansion printed menu." };

export default function Page() {
  return <SearchView />;
}
