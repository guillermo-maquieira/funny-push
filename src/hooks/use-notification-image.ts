import { useEffect, useState } from "react";

import { renderNotification, type NotificationSpec } from "@/lib/draw-notification";

export interface NotificationImage {
  blob: Blob;
  url: string;
  spec: NotificationSpec;
}

/** Keeps a finished image ready, so a click can copy it at once. Pass a memoized spec. */
export function useNotificationImage(spec: NotificationSpec | null, scale = 3) {
  const [image, setImage] = useState<NotificationImage | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!spec) return;
    let current = true;
    const timer = setTimeout(() => {
      renderNotification(spec, scale).then(
        (blob) => {
          if (!current) return;
          setFailed(false);
          setImage({ blob, url: URL.createObjectURL(blob), spec });
        },
        (error: unknown) => {
          console.error(error);
          if (current) setFailed(true);
        },
      );
    }, 100);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [spec, scale]);

  useEffect(() => {
    if (!image) return;
    return () => URL.revokeObjectURL(image.url);
  }, [image]);

  // `ready` is false while the picture still shows an earlier version of the form.
  return { image, failed, ready: image !== null && image.spec === spec };
}
