import { createFileRoute } from "@tanstack/react-router";
import { Insights } from "@/components/bolobiz/screens";
export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Business Insights — BoloBiz" },
      {
        name: "description",
        content: "Understand revenue, expenses, profit, and your next business opportunity.",
      },
      { property: "og:title", content: "Business Insights — BoloBiz" },
      {
        property: "og:description",
        content: "Understand revenue, expenses, profit, and your next business opportunity.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Insights,
});
