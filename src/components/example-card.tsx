import { useMemo } from "react";

import { useNotificationImage } from "@/hooks/use-notification-image";
import { BRANDS } from "@/lib/brands";
import type { NotificationSpec, WallpaperId } from "@/lib/draw-notification";
import type { Example } from "@/lib/examples";

interface ExampleCardProps {
  example: Example;
  date: string;
  wallpaper: WallpaperId;
  onUse: (example: Example) => void;
}

export function ExampleCard({ example, date, wallpaper, onUse }: ExampleCardProps) {
  const brand = BRANDS.find((item) => item.id === example.brandId);
  const spec = useMemo<NotificationSpec | null>(
    () =>
      brand && date
        ? {
            logo: { kind: "brand", brand },
            name: brand.name,
            title: example.title,
            message: example.message,
            date,
            time: example.time,
            phone: "iphone",
            layout: "banner",
            theme: "light",
            language: "en",
            wallpaper,
            jokeTag: false,
          }
        : null,
    [brand, date, example, wallpaper],
  );
  const { image } = useNotificationImage(spec, 2);
  if (!brand) return null;

  return (
    <button
      type="button"
      onClick={() => onUse(example)}
      aria-label={`Use the ${brand.name} example: ${example.title}. ${example.message}`}
      className="block w-full cursor-pointer overflow-hidden rounded-2xl bg-foreground/10 text-left transition-transform duration-200 hover:-rotate-1 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-foreground motion-reduce:hover:rotate-0"
    >
      {image ? (
        <img src={image.url} alt="" className="block w-full" />
      ) : (
        <span className="block aspect-[390/118]" />
      )}
    </button>
  );
}
