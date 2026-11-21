import { createFileRoute } from "@tanstack/react-router";
import { Records } from "@/components/bolobiz/screens";
export const Route = createFileRoute("/records")({
  head: () => ({
    meta: [
      { title: "Sales & Records — BoloBiz" },
      {
        name: "description",
        content: "Your daily sales, payments, and business records, all in one place.",
      },
      { property: "og:title", content: "Sales & Records — BoloBiz" },
      {
        property: "og:description",
        content: "Your daily sales, payments, and business records, all in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Records,
});
