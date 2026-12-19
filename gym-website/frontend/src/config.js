// Dummy gym details. Replace with the real ones before going live.
export const GYM = {
  name: "Aurum Fitness Studio",
  short: "Aurum",
  tagline: "Train with intent.",
  intro: "A calm, uncrowded gym with certified coaches, a well-kept floor and memberships that stay simple.",
  address: "Shop 12, Station Road, Nanded, Maharashtra 431601",
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "hello@aurumfitness.example",
  instagram: "https://instagram.com/aurumfitness",
  hours: [
    ["Monday to Saturday", "5:30 am to 10:00 pm"],
    ["Sunday", "6:00 am to 12:00 pm"],
  ],
  stats: [["600+", "active members"], ["8", "certified coaches"], ["6", "years running"]],
};
export const SERVICES = [
  ["Strength training", "Racks, free weights and plate-loaded machines, with space to move between them."],
  ["Cardio", "Treadmills, bikes and rowers on a dedicated floor with its own ventilation."],
  ["Group classes", "Yoga, mobility and conditioning in small batches so you get real coaching."],
  ["Personal training", "One-to-one programmes built around your schedule, goals and injury history."],
  ["Nutrition guidance", "Practical meal plans you can follow with ordinary Indian home cooking."],
];
export const FACILITIES = [
  ["Air-conditioned floor", "Snowflake"], ["Lockers and showers", "ShowerHead"],
  ["Free parking", "ParkingCircle"], ["Certified coaches", "BadgeCheck"],
  ["Body composition scan", "Activity"], ["Open from 5:30 am", "Sunrise"],
];
export const TRAINERS = [
  ["Vikram Rao", "Strength and conditioning", "photo-1507003211169-0a1dd7228f2d"],
  ["Meera Joshi", "Yoga and mobility", "photo-1494790108377-be9c29b29330"],
  ["Arjun Bhosale", "Fat loss and nutrition", "photo-1500648767791-00dcc994a43e"],
];
export const photo = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
