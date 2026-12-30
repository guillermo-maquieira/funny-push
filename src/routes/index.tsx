import { createFileRoute } from "@tanstack/react-router";

import { NotificationMaker } from "@/components/notification-maker";

const TITLE = "Funny Push: fake notifications for your friends";
const DESCRIPTION =
  "Make a funny fake phone notification with a logo, name, date, time and message, then copy the picture into your chat.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotificationMaker,
});
