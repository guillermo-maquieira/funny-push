import { useMemo } from "react";

import { useNotificationImage } from "@/hooks/use-notification-image";
import { BRANDS } from "@/lib/brands";
import { COPY } from "@/lib/copy";
import type { NotificationSpec } from "@/lib/draw-notification";
import type { Example } from "@/lib/examples";
import type { Language } from "@/lib/notification-format";

interface ExampleCardProps {
  example: Example;
  date: string;
  language: Language;
  onUse: (example: Example) => void;
}

export function ExampleCard({ example, date, language, onUse }: ExampleCardProps) {
  const brand = BRANDS.find((item) => item.id === example.brandId);
  const { title, message } = example.text[language];
  const spec = useMemo<NotificationSpec | null>(
    () =>
      brand && date
        ? {
            logo: { kind: "brand", brand },
            name: brand.name,
            title,
            message,
            date,
            time: example.time,
            language,
          }
        : null,
    [brand, date, example.time, language, message, title],
  );
  const { image } = useNotificationImage(spec);
  if (!brand) return null;

  return (
    <button
      type="button"
      onClick={() => onUse(example)}
      aria-label={`${COPY[language].useExample}: ${brand.name}. ${title}. ${message}`}
      className="block w-full cursor-pointer rounded-3xl transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      {image ? (
        <img src={image.url} alt="" className="block w-full" />
      ) : (
        <span className="block aspect-[370/106]" />
      )}
    </button>
  );
}
