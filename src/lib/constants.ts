export const CRAVING_OPTIONS = [
  { id: "chocolate", label: "Chocolate", emoji: "🍫" },
  { id: "sweet", label: "Something sweet", emoji: "🧁" },
  { id: "salty", label: "Salty snacks", emoji: "🍟" },
  { id: "spicy", label: "Spicy food", emoji: "🌶️" },
  { id: "ice_cream", label: "Ice cream", emoji: "🍦" },
  { id: "comfort", label: "Comfort food", emoji: "🍜" },
  { id: "fruit", label: "Fruits", emoji: "🍓" },
  { id: "caffeine", label: "Coffee / tea", emoji: "☕" },
  { id: "carbs", label: "Carbs / bread", emoji: "🥐" },
  { id: "healthy", label: "Something healthy", emoji: "🥗" },
] as const;

export const SYMPTOM_OPTIONS = [
  { id: "cramps", label: "Cramps" },
  { id: "bloating", label: "Bloating" },
  { id: "headache", label: "Headache" },
  { id: "fatigue", label: "Fatigue" },
  { id: "backache", label: "Back pain" },
  { id: "nausea", label: "Nausea" },
  { id: "tender_breasts", label: "Tender breasts" },
  { id: "acne", label: "Acne" },
] as const;

export const MOOD_EMOJIS = ["😢", "😕", "😐", "🙂", "😊"] as const;

export const FLOW_LEVELS = [
  { id: "light", label: "Light" },
  { id: "medium", label: "Medium" },
  { id: "heavy", label: "Heavy" },
] as const;

export const REMINDER_TYPES = [
  {
    id: "hydration",
    label: "Stay hydrated",
    message: "Time for a glass of water — your body will thank you 💧",
    defaultHour: 10,
  },
  {
    id: "rest",
    label: "Gentle rest",
    message: "A little rest goes a long way during your cycle 🌙",
    defaultHour: 21,
  },
  {
    id: "movement",
    label: "Gentle movement",
    message: "A short walk or stretch can ease cramps 🌸",
    defaultHour: 17,
  },
  {
    id: "iron",
    label: "Iron-rich snack",
    message: "Consider leafy greens or nuts for iron support 🥬",
    defaultHour: 13,
  },
] as const;

export const COMFORT_TIPS: Record<string, string[]> = {
  menstrual: [
    "Warm tea and a heating pad can ease cramps.",
    "Iron-rich foods help replenish what you lose.",
    "It's okay to slow down — rest is productive too.",
  ],
  follicular: [
    "Energy often rises — great time for new projects!",
    "Light exercise and fresh foods feel great now.",
    "Stay hydrated as your body resets.",
  ],
  ovulation: [
    "You might feel more social and energetic.",
    "Peak fertility window — track if that matters to you.",
    "Celebrate feeling good when you do!",
  ],
  luteal: [
    "Cravings are normal — be kind to yourself.",
    "Magnesium-rich foods may help with mood.",
    "Gentle yoga or walks can ease PMS symptoms.",
  ],
};

export const DEFAULT_NOTIFICATION_PREFS = {
  partner_enabled: true,
  notify_period: true,
  notify_craving: true,
  notify_mood: false,
  share_notes_with_partner: false,
};

export const DEFAULT_REMINDER_PREFS = {
  hydration: { enabled: true, hour: 10 },
  rest: { enabled: true, hour: 21 },
  movement: { enabled: false, hour: 17 },
  iron: { enabled: false, hour: 13 },
};
