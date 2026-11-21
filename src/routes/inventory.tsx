import { createFileRoute } from "@tanstack/react-router";
import { Inventory } from "@/components/bolobiz/screens";
export const Route = createFileRoute("/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory — BoloBiz" },
      { name: "description", content: "Keep your food business ready with simple stock tracking." },
      { property: "og:title", content: "Inventory — BoloBiz" },
      {
        property: "og:description",
        content: "Keep your food business ready with simple stock tracking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Inventory,
});
