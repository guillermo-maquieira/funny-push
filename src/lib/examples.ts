import type { Language } from "./notification-format";

interface ExampleText {
  title: string;
  message: string;
}

export interface Example {
  brandId: string;
  time: string;
  text: Record<Language, ExampleText>;
}

export const EXAMPLES: Example[] = [
  {
    brandId: "netflix",
    time: "03:47",
    text: {
      en: {
        title: "Are you still watching?",
        message: "That's 9 hours now. Your plants called us. We're worried too.",
      },
      es: {
        title: "¿Sigues ahí?",
        message: "Ya van 9 horas. Nos han llamado tus plantas. También estamos preocupados.",
      },
    },
  },
  {
    brandId: "uber",
    time: "19:12",
    text: {
      en: {
        title: "Your driver has arrived",
        message: "Manolo is outside on a donkey. Please bring a carrot.",
      },
      es: {
        title: "Tu conductor ha llegado",
        message: "Manolo te espera fuera con su burro. Baja una zanahoria, por favor.",
      },
    },
  },
  {
    brandId: "cabify",
    time: "23:35",
    text: {
      en: {
        title: "Your ride is 2 minutes away",
        message: "Your driver remembers your singing. He has brought earplugs.",
      },
      es: {
        title: "Tu viaje llega en 2 minutos",
        message: "Tu conductor recuerda cómo cantas. Esta vez trae tapones.",
      },
    },
  },
  {
    brandId: "vodafone",
    time: "11:08",
    text: {
      en: {
        title: "You've run out of data",
        message: "You spent 48 GB on cats falling off sofas. We've told your mum.",
      },
      es: {
        title: "Te has quedado sin datos",
        message: "Has gastado 48 GB en gatos que se caen del sofá. Ya lo sabe tu madre.",
      },
    },
  },
  {
    brandId: "duolingo",
    time: "22:59",
    text: {
      en: { title: "You missed your lesson", message: "I'm not angry. I'm in your kitchen." },
      es: { title: "Te has saltado la lección", message: "No estoy enfadado. Estoy en tu cocina." },
    },
  },
  {
    brandId: "spotify",
    time: "09:20",
    text: {
      en: {
        title: "Your top song is in",
        message: "You played Baby Shark 1,204 times this year. You don't have children.",
      },
      es: {
        title: "Ya tenemos tu canción del año",
        message: "Has puesto Baby Shark 1.204 veces. No tienes hijos.",
      },
    },
  },
  {
    brandId: "ryanair",
    time: "06:15",
    text: {
      en: {
        title: "Seat confirmed: 14B, standing",
        message: "Breathing is included up to 10 kg. Extra air is charged at the gate.",
      },
      es: {
        title: "Asiento confirmado: 14B, de pie",
        message: "Puedes respirar hasta 10 kg. El aire extra se paga en la puerta.",
      },
    },
  },
  {
    brandId: "glovo",
    time: "21:41",
    text: {
      en: {
        title: "Fourth pizza this week",
        message: "Your rider would like you to be godparent to his son.",
      },
      es: {
        title: "Cuarta pizza de la semana",
        message: "Tu repartidor quiere que apadrines a su hijo.",
      },
    },
  },
  {
    brandId: "ikea",
    time: "00:30",
    text: {
      en: {
        title: "About that wardrobe",
        message: "You have 7 screws left over. We know. Sleep well.",
      },
      es: {
        title: "Sobre ese armario",
        message: "Te han sobrado 7 tornillos. Lo sabemos. Que descanses.",
      },
    },
  },
  {
    brandId: "tinder",
    time: "18:04",
    text: {
      en: {
        title: "It's a match!",
        message: "It's your cousin. He swiped right by accident, again.",
      },
      es: {
        title: "¡Es un match!",
        message: "Es tu primo. Se deslizó a la derecha sin querer, otra vez.",
      },
    },
  },
  {
    brandId: "trenes-argentinos",
    time: "07:52",
    text: {
      en: {
        title: "Your train is 45 minutes late",
        message: "Reason: a barbecue on the tracks. Thank you for your patience.",
      },
      es: {
        title: "Tu tren se retrasa 45 minutos",
        message: "Motivo: un asado en las vías. Gracias por tu paciencia.",
      },
    },
  },
  {
    brandId: "banco-galicia",
    time: "12:03",
    text: {
      en: {
        title: "Activity on your account",
        message: "Withdrawal of $1,000,000 at a kiosk. If it wasn't you, it was your friend.",
      },
      es: {
        title: "Movimiento en tu cuenta",
        message: "Retiro de $1.000.000 en un kiosco. Si no fuiste vos, fue tu amigo.",
      },
    },
  },
];
