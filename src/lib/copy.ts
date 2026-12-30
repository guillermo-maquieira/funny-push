import type { Language } from "./notification-format";

const en = {
  heading: "Make a fake notification",
  language: "Language",
  preview: "Your notification",
  editor: "Edit the notification",
  copy: "Copy image",
  save: "Save",
  logo: "Logo",
  name: "Company name",
  title: "Headline",
  message: "Message",
  date: "Date",
  time: "Time",
  examples: "Steal one of these",
  useExample: "Use this example",
  missingDate: "Pick a date and a time to update the image.",
  imageFailed: "The image couldn't be made. Reload the page and try again.",
  copied: "Copied. Now paste it in the chat.",
  copyBlocked: "Your browser blocked copying here. Use Save instead.",
  disclaimer: "Just for fun. Nothing here is real or connected to the companies shown.",
};

export type Copy = typeof en;

const es: Copy = {
  heading: "Crea una notificación falsa",
  language: "Idioma",
  preview: "Tu notificación",
  editor: "Editar la notificación",
  copy: "Copiar imagen",
  save: "Guardar",
  logo: "Logo",
  name: "Nombre de la empresa",
  title: "Título",
  message: "Mensaje",
  date: "Fecha",
  time: "Hora",
  examples: "Róbanos una de estas",
  useExample: "Usar este ejemplo",
  missingDate: "Elige una fecha y una hora para actualizar la imagen.",
  imageFailed: "No se ha podido crear la imagen. Recarga la página e inténtalo de nuevo.",
  copied: "Copiada. Ahora pégala en el chat.",
  copyBlocked: "Tu navegador no permite copiar aquí. Usa Guardar.",
  disclaimer: "Solo es una broma. Nada es real ni tiene relación con las empresas que aparecen.",
};

export const COPY: Record<Language, Copy> = { en, es };
