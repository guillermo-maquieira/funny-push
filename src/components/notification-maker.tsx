import { Copy, Download, ImagePlus } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { BrandIcon } from "@/components/brand-icon";
import { ExampleCard } from "@/components/example-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useNotificationImage } from "@/hooks/use-notification-image";
import { BRANDS } from "@/lib/brands";
import { copyImage, saveImage } from "@/lib/deliver-image";
import {
  WALLPAPERS,
  type Layout,
  type NotificationSpec,
  type Phone,
  type Theme,
  type WallpaperId,
} from "@/lib/draw-notification";
import { EXAMPLES, type Example } from "@/lib/examples";
import type { Language } from "@/lib/notification-format";
import { cn } from "@/lib/utils";

const WALLPAPER_IDS = Object.keys(WALLPAPERS) as WallpaperId[];

interface FormState {
  brandId: string;
  name: string;
  title: string;
  message: string;
  date: string;
  time: string;
  phone: Phone;
  layout: Layout;
  theme: Theme;
  language: Language;
  wallpaper: WallpaperId;
  jokeTag: boolean;
}

const INITIAL: FormState = {
  brandId: "uber",
  name: "Uber",
  title: "Your driver has arrived",
  message: "Manolo is outside on a donkey. Please bring a carrot.",
  date: "",
  time: "",
  phone: "iphone",
  layout: "lock",
  theme: "light",
  language: "en",
  wallpaper: "dusk",
  jokeTag: false,
};

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold">{label}</p>
      <ToggleGroup
        type="single"
        value={value}
        aria-label={label}
        onValueChange={(next) => {
          const match = options.find((option) => option.value === next);
          if (match) onChange(match.value);
        }}
        className="grid w-full auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted p-1"
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="h-9 cursor-pointer rounded-md px-2 text-foreground hover:bg-card/60 hover:text-foreground data-[state=on]:bg-foreground data-[state=on]:text-card"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id} className="font-semibold">
        {label}
      </Label>
      {children}
    </div>
  );
}

export function NotificationMaker() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [today, setToday] = useState("");
  const [ownLogo, setOwnLogo] = useState<HTMLImageElement | null>(null);
  const [usingOwnLogo, setUsingOwnLogo] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const makerTop = useRef<HTMLDivElement>(null);

  const update = (patch: Partial<FormState>) => setForm((current) => ({ ...current, ...patch }));

  useEffect(() => {
    // The visitor's own clock, read after load because the server's may differ.
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, "0");
    const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    setToday(date);
    setForm((current) => ({
      ...current,
      date: current.date || date,
      time: current.time || `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    }));
  }, []);

  const spec = useMemo<NotificationSpec | null>(() => {
    const { brandId, ...rest } = form;
    if (!rest.date || !rest.time) return null;
    if (usingOwnLogo && ownLogo) return { ...rest, logo: { kind: "image", image: ownLogo } };
    const brand = BRANDS.find((item) => item.id === brandId);
    return brand ? { ...rest, logo: { kind: "brand", brand } } : null;
  }, [form, ownLogo, usingOwnLogo]);
  const { image, failed, ready } = useNotificationImage(spec);

  const chooseBrand = (brandId: string, name: string) => {
    setUsingOwnLogo(false);
    update({ brandId, name });
  };

  const uploadLogo = async (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const picture = new Image();
    picture.src = url;
    try {
      await picture.decode();
    } catch {
      URL.revokeObjectURL(url);
      toast.error("That file isn't a picture this browser can open. Try a PNG or JPG.");
      return;
    }
    setOwnLogo(picture);
    setUsingOwnLogo(true);
  };

  const applyExample = (example: Example) => {
    const brand = BRANDS.find((item) => item.id === example.brandId);
    if (!brand) return;
    setUsingOwnLogo(false);
    update({
      brandId: brand.id,
      name: brand.name,
      title: example.title,
      message: example.message,
      time: example.time,
      date: form.date || today,
    });
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    makerTop.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };

  const handleCopy = async () => {
    if (!image) return;
    if (await copyImage(image.blob)) toast.success("Copied. Now paste it in the chat.");
    else toast.error("Your browser blocked copying here. Use Save instead.");
  };

  const handleSave = () => {
    if (image) void saveImage(image.blob, "prank-notification.png");
  };

  return (
    <>
      <div
        ref={makerTop}
        className="grid scroll-mt-4 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10"
      >
        <section
          aria-label="Your fake notification"
          className="flex flex-col items-center gap-4 lg:sticky lg:top-6 lg:order-2"
        >
          <div className="flex w-full items-center justify-center lg:min-h-[668px]">
            {image ? (
              <img
                src={image.url}
                alt={`${form.name}: ${form.title}. ${form.message}`}
                className={cn(
                  "block shadow-2xl shadow-foreground/35",
                  form.layout === "lock"
                    ? "h-[56svh] max-h-[668px] w-auto rounded-[2rem] ring-6 ring-foreground lg:h-[668px]"
                    : "w-full max-w-sm rounded-2xl",
                )}
              />
            ) : (
              <div className="aspect-[390/844] h-[56svh] max-h-[668px] rounded-[2rem] bg-foreground/15 lg:h-[668px]" />
            )}
          </div>
          {failed && (
            <p role="alert" className="text-center text-sm font-semibold">
              The picture couldn't be made. Reload the page and try again.
            </p>
          )}
          {(!form.date || !form.time) && today && (
            <p role="alert" className="text-center text-sm font-semibold">
              Pick a date and a time to update the picture.
            </p>
          )}
          <div className="flex w-full gap-2 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:bg-background max-lg:p-3">
            <Button
              size="lg"
              className="h-12 flex-1 text-base font-bold"
              disabled={!ready}
              onClick={handleCopy}
            >
              <Copy /> Copy image
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="h-12 px-5 text-base font-bold"
              disabled={!ready}
              onClick={handleSave}
            >
              <Download /> Save
            </Button>
          </div>
        </section>

        <section
          aria-label="Edit the notification"
          className="space-y-7 rounded-3xl bg-card p-5 text-card-foreground sm:p-8 lg:order-1"
        >
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">Whose logo?</legend>
            <div className="grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-6">
              {BRANDS.map((brand) => {
                const selected = !usingOwnLogo && form.brandId === brand.id;
                return (
                  <button
                    key={brand.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => chooseBrand(brand.id, brand.name)}
                    className="group flex min-w-0 cursor-pointer flex-col items-center gap-1.5 text-xs font-medium outline-hidden"
                  >
                    <span
                      className={cn(
                        "block size-14 overflow-hidden rounded-[14px] ring-1 ring-border ring-offset-2 ring-offset-card transition-shadow group-focus-visible:ring-3 group-focus-visible:ring-ring",
                        selected && "ring-3 ring-foreground",
                      )}
                    >
                      <BrandIcon brand={brand} />
                    </span>
                    {brand.name}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={usingOwnLogo}
                onClick={() => fileInput.current?.click()}
                className="group flex min-w-0 cursor-pointer flex-col items-center gap-1.5 text-xs font-medium outline-hidden"
              >
                <span
                  className={cn(
                    "grid size-14 place-items-center overflow-hidden rounded-[14px] bg-accent ring-offset-2 ring-offset-card group-focus-visible:ring-3 group-focus-visible:ring-ring",
                    usingOwnLogo && "ring-3 ring-foreground",
                  )}
                >
                  {ownLogo ? (
                    <img src={ownLogo.src} alt="" className="size-full bg-white object-contain" />
                  ) : (
                    <ImagePlus className="size-6" />
                  )}
                </span>
                Your own
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                aria-label="Upload a logo"
                className="hidden"
                onChange={(event) => {
                  void uploadLogo(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="name" label="Company name">
              <Input
                id="name"
                value={form.name}
                maxLength={40}
                onChange={(event) => update({ name: event.target.value })}
              />
            </Field>
            <Field id="title" label="Headline">
              <Input
                id="title"
                value={form.title}
                maxLength={80}
                onChange={(event) => update({ title: event.target.value })}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field id="message" label="Message">
                <Textarea
                  id="message"
                  rows={3}
                  value={form.message}
                  maxLength={220}
                  onChange={(event) => update({ message: event.target.value })}
                />
              </Field>
            </div>
            <Field id="date" label="Date">
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(event) => update({ date: event.target.value })}
              />
            </Field>
            <Field id="time" label="Time">
              <Input
                id="time"
                type="time"
                value={form.time}
                onChange={(event) => update({ time: event.target.value })}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Segmented
              label="Picture"
              value={form.layout}
              options={[
                { value: "lock", label: "Lock screen" },
                { value: "banner", label: "Notification only" },
              ]}
              onChange={(layout) => update({ layout })}
            />
            <Segmented
              label="Phone"
              value={form.phone}
              options={[
                { value: "iphone", label: "iPhone" },
                { value: "android", label: "Android" },
              ]}
              onChange={(phone) => update({ phone })}
            />
            <Segmented
              label="Notification color"
              value={form.theme}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
              onChange={(theme) => update({ theme })}
            />
            <Segmented
              label="Date language"
              value={form.language}
              options={[
                { value: "en", label: "English" },
                { value: "es", label: "Español" },
              ]}
              onChange={(language) => update({ language })}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-5">
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Wallpaper</legend>
              <div className="flex gap-3">
                {WALLPAPER_IDS.map((id) => {
                  const { label, sky, hills } = WALLPAPERS[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-label={label}
                      aria-pressed={form.wallpaper === id}
                      onClick={() => update({ wallpaper: id })}
                      className={cn(
                        "size-10 cursor-pointer rounded-full outline-hidden ring-offset-2 ring-offset-card focus-visible:ring-3 focus-visible:ring-ring",
                        form.wallpaper === id && "ring-3 ring-foreground",
                      )}
                      style={{
                        background: `linear-gradient(${sky[0]}, ${sky[1]} 40%, ${sky[2]} 62%, ${hills[1]} 63%)`,
                      }}
                    />
                  );
                })}
              </div>
            </fieldset>
            <div className="flex items-center gap-3">
              <Switch
                id="joke-tag"
                checked={form.jokeTag}
                onCheckedChange={(jokeTag) => update({ jokeTag })}
              />
              <Label htmlFor="joke-tag" className="font-semibold">
                Add a “Just kidding” tag
              </Label>
            </div>
          </div>
        </section>
      </div>

      <section aria-labelledby="examples" className="mt-16 sm:mt-24">
        <h2 id="examples" className="font-display text-3xl text-balance sm:text-4xl">
          Steal one of these
        </h2>
        <p className="mt-2 text-base">Pick one and it lands in the editor, ready to tweak.</p>
        <div className="mt-7 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EXAMPLES.map((example, index) => (
            <ExampleCard
              key={example.brandId}
              example={example}
              date={today}
              wallpaper={WALLPAPER_IDS[index % WALLPAPER_IDS.length] ?? "dusk"}
              onUse={applyExample}
            />
          ))}
        </div>
      </section>
    </>
  );
}
