export interface Example {
  brandId: string;
  title: string;
  message: string;
  time: string;
}

export const EXAMPLES: Example[] = [
  {
    brandId: "netflix",
    title: "Are you still watching?",
    message: "That's 9 hours now. Your plants called us. We're worried too.",
    time: "03:47",
  },
  {
    brandId: "uber",
    title: "Your driver has arrived",
    message: "Manolo is outside on a donkey. Please bring a carrot.",
    time: "19:12",
  },
  {
    brandId: "cabify",
    title: "Your ride is 2 minutes away",
    message: "Your driver remembers your singing. He has brought earplugs.",
    time: "23:35",
  },
  {
    brandId: "vodafone",
    title: "You've run out of data",
    message: "You spent 48 GB on cats falling off sofas. We've told your mum.",
    time: "11:08",
  },
  {
    brandId: "duolingo",
    title: "You missed your lesson",
    message: "I'm not angry. I'm in your kitchen.",
    time: "22:59",
  },
  {
    brandId: "spotify",
    title: "Your top song is in",
    message: "You played Baby Shark 1,204 times this year. You don't have children.",
    time: "09:20",
  },
  {
    brandId: "ryanair",
    title: "Seat confirmed: 14B, standing",
    message: "Breathing is included up to 10 kg. Extra air is charged at the gate.",
    time: "06:15",
  },
  {
    brandId: "glovo",
    title: "Fourth pizza this week",
    message: "Your rider would like you to be godparent to his son.",
    time: "21:41",
  },
  {
    brandId: "ikea",
    title: "About that wardrobe",
    message: "You have 7 screws left over. We know. Sleep well.",
    time: "00:30",
  },
];
