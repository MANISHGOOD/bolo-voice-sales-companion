import { createFileRoute } from "@tanstack/react-router";
import { Confirmation } from "@/components/bolobiz/voice";
export const Route = createFileRoute("/confirm")({
  head: () => ({
    meta: [
      { title: "Review Your Sale — BoloBiz" },
      { name: "description", content: "Review and confirm your voice-recorded sale with BoloBiz." },
      { property: "og:title", content: "Review Your Sale — BoloBiz" },
      {
        property: "og:description",
        content: "Review and confirm your voice-recorded sale with BoloBiz.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Confirmation,
});
