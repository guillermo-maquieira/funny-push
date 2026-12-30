import { createFileRoute } from "@tanstack/react-router";

import { NotificationMaker } from "@/components/notification-maker";

const TITLE = "Prank Ping: fake notifications for your friends";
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
  component: Index,
});

function Index() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 pb-28 sm:px-8 lg:pb-12">
      <header className="mb-6 lg:mb-9">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="size-9" />
          <span className="text-lg font-extrabold">Prank Ping</span>
        </div>
        <h1 className="mt-5 max-w-3xl font-display text-3xl leading-[1.1] text-balance sm:text-5xl">
          Fake a notification. Wait for the panic.
        </h1>
      </header>
      <main>
        <NotificationMaker />
      </main>
      <footer className="mt-16 max-w-2xl text-sm leading-relaxed">
        These notifications are jokes. They aren't real, and none of the companies shown have
        anything to do with this site. Keep it between friends, and own up before anyone calls
        customer service.
      </footer>
    </div>
  );
}
