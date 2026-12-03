/* =========================================================
   PRETTY PETUNIA — STORE SETTINGS
   Edit this file to change contact details, social links,
   shipping prices and currency rates. No coding needed.
   ========================================================= */
const STORE = {
  name: "Pretty Petunia",
  tagline: "Y2K • Vintage • Streetwear • Baddie",

  // All product prices are entered in this currency.
  base: "USD",

  // WhatsApp number in international format, digits only (no +, no spaces).
  // Orders are sent to this number. REPLACE WITH THE REAL NUMBER.
  whatsapp: "15550123456",
  phoneDisplay: "+1 (555) 012-3456",
  email: "hello@prettypetunia.com",
  location: "United States",

  // Social media pages — replace with the real links ("" hides one).
  socials: {
    instagram: "https://www.instagram.com/prettypetunia",
    tiktok: "https://www.tiktok.com/@prettypetunia",
    facebook: "https://www.facebook.com/prettypetunia",
    youtube: "",
    snapchat: "https://www.snapchat.com/add/prettypetunia",
  },

  // Rates convert USD into other currencies for display.
  currencies: {
    USD: { symbol: "$", rate: 1 },
    CAD: { symbol: "CA$", rate: 1.38 },
    GBP: { symbol: "£", rate: 0.78 },
    EUR: { symbol: "€", rate: 0.92 },
    GHS: { symbol: "GH₵", rate: 11.8 },
  },

  // Delivery zones and fees (in USD). "freeOver" = free shipping
  // when the subtotal reaches that amount (0 = never free).
  // group "USA" = domestic, anything else = international.
  shipping: [
    { id: "us-std", group: "USA", label: "USA — Standard", fee: 6.95, days: "3–6 business days", freeOver: 75 },
    { id: "us-exp", group: "USA", label: "USA — Express", fee: 14.95, days: "1–2 business days", freeOver: 0 },
    { id: "canada", group: "International", label: "Canada", fee: 18, days: "6–10 days", freeOver: 0 },
    { id: "ukeu", group: "International", label: "UK & Europe", fee: 24, days: "7–12 days", freeOver: 0 },
    { id: "africa", group: "International", label: "Africa", fee: 30, days: "8–14 days", freeOver: 0 },
    { id: "world", group: "International", label: "Rest of the world", fee: 32, days: "8–15 days", freeOver: 0 },
  ],

  payments: [
    "Card / Apple Pay (secure link sent)",
    "PayPal",
    "Cash App",
    "Zelle",
  ],
};
