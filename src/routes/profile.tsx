import { createFileRoute } from "@tanstack/react-router";
import { Profile } from "@/components/bolobiz/screens";
export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Business Profile — BoloBiz" },
      {
        name: "description",
        content: "Manage your business profile and preferred language in BoloBiz.",
      },
      { property: "og:title", content: "Your Business Profile — BoloBiz" },
      {
        property: "og:description",
        content: "Manage your business profile and preferred language in BoloBiz.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Profile,
});
