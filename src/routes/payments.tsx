import { createFileRoute } from "@tanstack/react-router";
import { Payments } from "@/components/bolobiz/screens";
export const Route = createFileRoute("/payments")({
  head: () => ({
    meta: [
      { title: "Customer Payments — BoloBiz" },
      { name: "description", content: "Track customer credit and record payments by speaking." },
      { property: "og:title", content: "Customer Payments — BoloBiz" },
      {
        property: "og:description",
        content: "Track customer credit and record payments by speaking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Payments,
});
