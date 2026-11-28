"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Old link: now a section of the menu. */
export default function Redirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/menu/#cakes");
  }, [router]);
  return null;
}
