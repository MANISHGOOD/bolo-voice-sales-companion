import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/bolobiz/dashboard";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Home — BoloBiz" },
      {
        name: "description",
        content:
          "Your voice-first business dashboard. Manage sales, payments, and inventory with BoloBiz.",
      },
      { property: "og:title", content: "Home — BoloBiz" },
      {
        property: "og:description",
        content:
          "Your voice-first business dashboard. Manage sales, payments, and inventory with BoloBiz.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});
