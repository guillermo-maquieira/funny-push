import { Copy, Download, ImagePlus } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { BrandIcon } from "@/components/brand-icon";
import { ExampleCard } from "@/components/example-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useNotificationImage } from "@/hooks/use-notification-image";
import { BRANDS } from "@/lib/brands";
import { COPY } from "@/lib/copy";
import { copyImage, saveImage } from "@/lib/deliver-image";
import type { NotificationSpec } from "@/lib/draw-notification";
import { EXAMPLES, type Example } from "@/lib/examples";
import type { Language } from "@/lib/notification-format";
import { cn } from "@/lib/utils";

const INITIAL = {
  brandId: "uber",
  name: "Uber",
  title: "Your driver has arrived",
  message: "Manolo is outside on a donkey. Please bring a carrot.",
  date: "",
  time: "",
};
type FormState = typeof INITIAL;

/** Translates the text only while it is still an untouched example. */
function translateExample(form: FormState, from: Language, to: Language): FormState {
  const example = EXAMPLES.find(
    ({ text }) => text[from].title === form.title && text[from].message === form.message,
  );
  return example ? { ...form, ...example.text[to] } : form;
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

export function NotificationMaker() {
  const [language, setLanguage] = useState<Language>("en");
  const [form, setForm] = useState<FormState>(INITIAL);
  const [today, setToday] = useState("");
  const [ownLogo, setOwnLogo] = useState<HTMLImageElement | null>(null);
  const [usingOwnLogo, setUsingOwnLogo] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const copy = COPY[language];

  const update = (patch: Partial<FormState>) => setForm((current) => ({ ...current, ...patch }));

  const changeLanguage = (next: string) => {
    if ((next !== "en" && next !== "es") || next === language) return;
    setLanguage(next);
    setForm((current) => translateExample(current, language, next));
  };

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

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const spec = useMemo<NotificationSpec | null>(() => {
    const { brandId, ...rest } = form;
    if (!rest.date || !rest.time) return null;
    if (usingOwnLogo && ownLogo) {
      return { ...rest, language, logo: { kind: "image", image: ownLogo } };
    }
    const brand = BRANDS.find((item) => item.id === brandId);
    return brand ? { ...rest, language, logo: { kind: "brand", brand } } : null;
  }, [form, language, ownLogo, usingOwnLogo]);
  const { image, failed, ready } = useNotificationImage(spec);

  const uploadLogo = async (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const picture = new Image();
    picture.src = url;
    try {
      await picture.decode();
    } catch {
      URL.revokeObjectURL(url);
      toast.error(copy.badLogo);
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
      ...example.text[language],
      time: example.time,
      date: form.date || today,
    });
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  };

  const handleCopy = async () => {
    if (!image) return;
    if (await copyImage(image.blob)) toast.success(copy.copied);
    else toast.error(copy.copyBlocked);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <header className="flex items-center justify-between">
        <span className="font-semibold">Prank Ping</span>
        <ToggleGroup
          type="single"
          size="sm"
          value={language}
          aria-label={copy.language}
          onValueChange={changeLanguage}
        >
          <ToggleGroupItem value="en">English</ToggleGroupItem>
          <ToggleGroupItem value="es">Español</ToggleGroupItem>
        </ToggleGroup>
      </header>

      <main className="mt-8">
        <h1 className="text-center text-2xl font-semibold text-balance sm:text-3xl">
          {copy.heading}
        </h1>

        <section aria-label={copy.preview} className="mx-auto mt-6 max-w-md">
          {image ? (
            <img
              src={image.url}
              alt={`${form.name}: ${form.title}. ${form.message}`}
              className="block w-full"
            />
          ) : (
            <div className="aspect-[370/106]" />
          )}
          {(failed || (today && !spec)) && (
            <p role="alert" className="mt-3 text-center text-sm">
              {failed ? copy.imageFailed : copy.missingDate}
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <Button size="lg" className="h-11 flex-1" disabled={!ready} onClick={handleCopy}>
              <Copy /> {copy.copy}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 px-5"
              disabled={!ready}
              onClick={() => image && void saveImage(image.blob, "prank-notification.png")}
            >
              <Download /> {copy.save}
            </Button>
          </div>
        </section>

        <section aria-label={copy.editor} className="mt-10 space-y-6">
          <fieldset>
            <legend className="mb-3 text-sm font-medium">{copy.logo}</legend>
            <div className="grid grid-cols-4 gap-y-4 sm:grid-cols-6">
              {BRANDS.map((brand) => {
                const selected = !usingOwnLogo && form.brandId === brand.id;
                return (
                  <button
                    key={brand.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setUsingOwnLogo(false);
                      update({ brandId: brand.id, name: brand.name });
                    }}
                    className="group flex min-w-0 cursor-pointer flex-col items-center gap-2 text-xs outline-hidden"
                  >
                    <span
                      className={cn(
                        "block size-12 overflow-hidden rounded-xl ring-1 ring-border ring-offset-2 ring-offset-background group-focus-visible:ring-2 group-focus-visible:ring-ring",
                        selected && "ring-2 ring-foreground",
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
                className="group flex min-w-0 cursor-pointer flex-col items-center gap-2 text-xs outline-hidden"
              >
                <span
                  className={cn(
                    "grid size-12 place-items-center overflow-hidden rounded-xl bg-muted ring-offset-2 ring-offset-background group-focus-visible:ring-2 group-focus-visible:ring-ring",
                    usingOwnLogo && "ring-2 ring-foreground",
                  )}
                >
                  {ownLogo ? (
                    <img src={ownLogo.src} alt="" className="size-full object-contain" />
                  ) : (
                    <ImagePlus className="size-5" />
                  )}
                </span>
                {copy.ownLogo}
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                aria-label={copy.uploadLogo}
                className="hidden"
                onChange={(event) => {
                  void uploadLogo(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="name" label={copy.name}>
              <Input
                id="name"
                value={form.name}
                maxLength={40}
                onChange={(event) => update({ name: event.target.value })}
              />
            </Field>
            <Field id="title" label={copy.title}>
              <Input
                id="title"
                value={form.title}
                maxLength={80}
                onChange={(event) => update({ title: event.target.value })}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field id="message" label={copy.message}>
                <Textarea
                  id="message"
                  rows={2}
                  value={form.message}
                  maxLength={220}
                  onChange={(event) => update({ message: event.target.value })}
                />
              </Field>
            </div>
            <Field id="date" label={copy.date}>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(event) => update({ date: event.target.value })}
              />
            </Field>
            <Field id="time" label={copy.time}>
              <Input
                id="time"
                type="time"
                value={form.time}
                onChange={(event) => update({ time: event.target.value })}
              />
            </Field>
          </div>
        </section>

        <section aria-labelledby="examples" className="mt-14">
          <h2 id="examples" className="text-xl font-semibold">
            {copy.examples}
          </h2>
          <div className="mt-4 grid items-start gap-4 sm:grid-cols-2">
            {EXAMPLES.map((example) => (
              <ExampleCard
                key={example.brandId}
                example={example}
                date={today}
                language={language}
                onUse={applyExample}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-14 text-sm text-muted-foreground">{copy.disclaimer}</footer>
    </div>
  );
}
