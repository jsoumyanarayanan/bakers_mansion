import type { Metadata } from "next";
import CustomCakeView from "@/views/CustomCakeView";

export const metadata: Metadata = {
  title: "Custom cakes",
  description: "Request a custom fresh cream cake from Baker's Mansion: 42 flavours in ½ kg and 1 kg, eggless, photo, pull-over, fruit and chocolate decoration. Send the request on WhatsApp.",
};

export default function Page() {
  return <CustomCakeView />;
}
