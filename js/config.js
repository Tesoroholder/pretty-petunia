/* =========================================================
   PRETTY PETUNIA — STORE SETTINGS
   Edit this file to change contact details, social links,
   delivery prices and currency rates. No coding needed.
   ========================================================= */
const STORE = {
  name: "Pretty Petunia",

  // All product prices are entered in this currency.
  base: "GHS",

  // WhatsApp number in international format, digits only (no +, no spaces).
  // Orders are sent to this number. REPLACE WITH THE REAL NUMBER.
  whatsapp: "233551234567",
  phoneDisplay: "+233 55 123 4567",
  email: "hello@prettypetunia.com",
  location: "Accra, Ghana",

  // Social media pages — replace with the real links ("" hides one).
  socials: {
    instagram: "https://www.instagram.com/prettypetunia",
    tiktok: "https://www.tiktok.com/@prettypetunia",
    facebook: "https://www.facebook.com/prettypetunia",
    youtube: "",
    snapchat: "https://www.snapchat.com/add/prettypetunia",
  },

  // Prices show in cedis. Customers abroad can switch currency.
  // Rates convert GHS into the others: update them from time to time.
  currencies: {
    GHS: { symbol: "GH₵", rate: 1 },
    USD: { symbol: "$", rate: 0.085 },
    GBP: { symbol: "£", rate: 0.066 },
    EUR: { symbol: "€", rate: 0.078 },
    NGN: { symbol: "₦", rate: 130 },
  },

  // Delivery zones and fees (in GHS). "freeOver" = free delivery
  // when the subtotal reaches that amount (0 = never free).
  // group "Ghana" = local, anything else = international.
  shipping: [
    { id: "accra", group: "Ghana", label: "Accra & Tema", fee: 30, days: "1–2 days", freeOver: 1000 },
    { id: "ghana", group: "Ghana", label: "Other regions in Ghana", fee: 60, days: "2–4 days", freeOver: 1500 },
    { id: "westafrica", group: "International", label: "Nigeria & West Africa", fee: 280, days: "5–8 days", freeOver: 0 },
    { id: "ukeu", group: "International", label: "UK & Europe", fee: 450, days: "6–10 days", freeOver: 0 },
    { id: "usca", group: "International", label: "USA & Canada", fee: 520, days: "7–12 days", freeOver: 0 },
    { id: "world", group: "International", label: "Rest of the world", fee: 600, days: "8–14 days", freeOver: 0 },
  ],

  payments: [
    "Mobile Money (MTN / Telecel / AirtelTigo)",
    "Bank transfer",
    "Card payment (link sent on WhatsApp)",
    "PayPal (international)",
    "Cash on delivery (Accra & Tema only)",
  ],
};
