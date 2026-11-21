import { createFileRoute } from "@tanstack/react-router";
import { Voice } from "@/components/bolobiz/voice";
export const Route = createFileRoute("/voice")({
  head: () => ({
    meta: [
      { title: "Voice Assistant — BoloBiz" },
      {
        name: "description",
        content: "Speak naturally in Hindi, Telugu, or English to record business transactions.",
      },
      { property: "og:title", content: "Voice Assistant — BoloBiz" },
      {
        property: "og:description",
        content: "Speak naturally in Hindi, Telugu, or English to record business transactions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Voice,
});
