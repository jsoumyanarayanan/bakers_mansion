"use client";

import { PageShell } from "@/components/Chrome";
import MenuList from "@/components/MenuList";
import Showcase from "@/components/Showcase";
import { categories } from "@/data/menu";

export default function ChaatPage() {
  return (
    <PageShell>
      <Showcase
        eyebrow="Every evening · 4 pm to 9 pm"
        title="Chaat Corner"
        text="Pani puri, bhel, samosa chaat and Chennai-style masala puri, made to order with our own chutneys."
        note="Happy hour: 15% off from 4 pm to 6 pm on weekdays"
        cats={categories.filter((c) => c.id === "chaat")}
      />
      <MenuList categoryIds={["chaat"]} showSearch={false} />
    </PageShell>
  );
}
