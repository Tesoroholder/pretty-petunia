/* =========================================================
   COLLECTION  (the menu)
   Department  ->  clothing type  ->  style
   To add a new type or style, add a line here and use its id
   in the products below.
   ========================================================= */
const COLLECTION = [
  { id: "women", label: "Ladies", cats: [
    { id: "dresses", label: "Dresses", subs: [
      { id: "mini", label: "Mini" },
      { id: "midi", label: "Midi" },
      { id: "maxi", label: "Maxi" },
      { id: "party", label: "Party" },
      { id: "african", label: "African Print" },
    ] },
    { id: "shirts", label: "Shirts & Blouses" },
    { id: "tops", label: "Tops & T-Shirts" },
    { id: "hoodies", label: "Hoodies & Sweatshirts" },
    { id: "pants", label: "Pants", subs: [
      { id: "wide", label: "Wide Leg" },
      { id: "cargo", label: "Cargo" },
    ] },
    { id: "jeans", label: "Jeans" },
    { id: "skirts", label: "Skirts" },
    { id: "sets", label: "Co-ord Sets" },
    { id: "jackets", label: "Jackets & Coats" },
    { id: "shoes", label: "Shoes" },
    { id: "bags", label: "Bags" },
    { id: "accessories", label: "Accessories" },
  ] },
];

/* The three large photos on the home page */
const HOME_PANELS = [
  { cat: "dresses", label: "Dresses", image: "assets/hero-women.jpg" },
  { cat: "hoodies", label: "Hoodies", image: "images/g-hoodie.jpg" },
  { cat: "jeans", label: "Jeans", image: "images/g-jeans.jpg" },
];

/* Shared size lists */
const SZ = {
  clothes: ["XS", "S", "M", "L", "XL"],
  waist: ["24", "26", "28", "30", "32"],
  shoes: ["36", "37", "38", "39", "40", "41"],
  one: ["One Size"],
};

/* =========================================================
   PRODUCTS — prices are in Ghana Cedis (GHS)
   - dept / category / type: ids from the menu above
     (type is only needed where the menu lists styles)
   - image: a photo in the "images" folder
   - oldPrice (optional): shows the item as reduced
   - badge (optional): "New", "Hot", "Sale", "Limited".
     Items marked "New" appear on the home page.
   ========================================================= */
const PRODUCTS = [
  { id: "w01", dept: "women", category: "dresses", type: "mini", name: "Lace Skater Dress", price: 290, badge: "New", image: "images/w01.jpg",
    colors: [{ name: "Cream", hex: "#e9dfce" }], sizes: SZ.clothes, description: "Fitted lace-style top with short sleeves and a flared skirt." },
  { id: "w02", dept: "women", category: "dresses", type: "mini", name: "T-Shirt Mini Dress", price: 180, image: "images/w02.jpg",
    colors: [{ name: "Black", hex: "#141414" }], sizes: SZ.clothes, description: "Easy short-sleeved mini in a straight fit. Wear it with heels or sneakers." },
  { id: "t-g01", dept: "women", category: "dresses", type: "midi", name: "Belted Shirt Dress", price: 290, badge: "New", image: "images/g-blue.jpg",
    colors: [{ name: "Royal Blue", hex: "#1a35c8" }], sizes: SZ.clothes, description: "Easy shirt dress with a tie waist. Looks great with sneakers." },
  { id: "w05", dept: "women", category: "dresses", type: "midi", name: "Floral Shirt Dress", price: 320, badge: "New", image: "images/w05.jpg",
    colors: [{ name: "Red Floral", hex: "#a8242c" }], sizes: SZ.clothes, description: "Button-through shirt dress in a bold floral print." },
  { id: "w06", dept: "women", category: "dresses", type: "midi", name: "Crochet Sleeveless Dress", price: 270, image: "images/w06.jpg",
    colors: [{ name: "Ivory", hex: "#f0ebdf" }], sizes: SZ.clothes, description: "Openwork crochet-style dress with a scoop neck." },
  { id: "w23", dept: "women", category: "dresses", type: "maxi", name: "Leopard Wrap Maxi Dress", price: 320, image: "images/pp005.jpg",
    colors: [{ name: "Leopard", hex: "#a8743f" }], sizes: SZ.clothes, description: "Long-sleeved wrap dress with a tie waist in leopard print." },
  { id: "w08", dept: "women", category: "dresses", type: "african", name: "African Print Maxi Dress", price: 390, image: "images/w08.jpg",
    colors: [{ name: "Multi Print", hex: "#5b3a8c" }], sizes: SZ.clothes, description: "One-shoulder maxi with a high-low hem in a vivid African print." },
  { id: "w09", dept: "women", category: "dresses", type: "party", name: "Satin Party Dress", price: 360, badge: "New", image: "images/w09.jpg",
    colors: [{ name: "Midnight", hex: "#23233a" }], sizes: SZ.clothes, description: "Sleeveless satin-effect dress with a clean, fluid drape." },
  { id: "w12", dept: "women", category: "dresses", type: "african", name: "Ankara Flared Dress", price: 340, badge: "New", image: "images/w12.jpg",
    colors: [{ name: "Orange Print", hex: "#cf4a1c" }], sizes: SZ.clothes, description: "Puff-sleeve dress with a full skirt in a bright wax-style print." },
  { id: "w14", dept: "women", category: "shirts", name: "Classic White Shirt", price: 170, image: "images/w14.jpg",
    colors: [{ name: "White", hex: "#f7f7f7" }], sizes: SZ.clothes, description: "The everyday white shirt with long sleeves and a relaxed fit." },
  { id: "w16", dept: "women", category: "shirts", name: "Embroidered Blouse", price: 210, image: "images/w16.jpg",
    colors: [{ name: "White", hex: "#f7f7f7" }], sizes: SZ.clothes, description: "Light blouse with embroidered detail and full sleeves." },
  { id: "t-g04", dept: "women", category: "tops", name: "Striped T-Shirt", price: 95, badge: "New", image: "images/g-stripe.jpg",
    colors: [{ name: "Cream / Black", hex: "#e8dfcf" }], sizes: SZ.clothes, description: "Soft striped tee that goes with everything." },
  { id: "t-g05", dept: "women", category: "tops", name: "Tie-Front Top", price: 110, image: "images/g-redtop.jpg",
    colors: [{ name: "Red", hex: "#e32a20" }], sizes: SZ.clothes, description: "Short-sleeved top with a knot at the front." },
  { id: "w25", dept: "women", category: "tops", name: "Oversized Slogan T-Shirt", price: 110, image: "images/pp003.jpg",
    colors: [{ name: "Pink", hex: "#ee9aa6" }], sizes: SZ.clothes, description: "Relaxed cotton T-shirt with a contrast neckline." },
  { id: "m09", dept: "women", category: "tops", name: "Heavyweight T-Shirt", price: 100, image: "images/m09.jpg",
    colors: [{ name: "White", hex: "#f4f4f4" }], sizes: SZ.clothes, description: "Thick cotton T-shirt with a boxy cut." },
  { id: "t-g06", dept: "women", category: "hoodies", name: "Pastel Hoodie", price: 210, badge: "New", image: "images/g-hoodie.jpg",
    colors: [{ name: "Lilac", hex: "#c9c6e6" }], sizes: SZ.clothes, description: "Cosy pullover hoodie with a front pocket." },
  { id: "t-g07", dept: "women", category: "hoodies", name: "Neon Sweatshirt", price: 190, image: "images/g-neon.jpg",
    colors: [{ name: "Neon Green", hex: "#c6ee1c" }], sizes: SZ.clothes, description: "Oversized sweatshirt in a colour nobody will miss." },
  { id: "w26", dept: "women", category: "hoodies", name: "Graphic Sweatshirt", price: 150, image: "images/pp002.jpg",
    colors: [{ name: "Black", hex: "#141414" }], sizes: SZ.clothes, description: "Loose-fit sweatshirt with a front graphic." },
  { id: "w17", dept: "women", category: "pants", type: "wide", name: "High-Waist Wide Leg Pants", price: 220, image: "images/w17.jpg",
    colors: [{ name: "Navy", hex: "#1b2136" }], sizes: SZ.clothes, description: "High-waisted pants with a long, wide leg." },
  { id: "w18", dept: "women", category: "pants", type: "cargo", name: "Drawstring Cargo Pants", price: 200, badge: "New", image: "images/w18.jpg",
    colors: [{ name: "Dusty Pink", hex: "#cf9793" }], sizes: SZ.clothes, description: "Cuffed cargo pants with side pockets and a drawstring waist." },
  { id: "w19", dept: "women", category: "pants", type: "wide", name: "Relaxed Pants", price: 200, image: "images/w19.jpg",
    colors: [{ name: "Rust", hex: "#b0672c" }], sizes: SZ.clothes, description: "Loose, lightweight pants with gathered side detail." },
  { id: "t-g08", dept: "women", category: "jeans", name: "Ripped Straight Jeans", price: 230, badge: "Hot", image: "images/g-jeans.jpg",
    colors: [{ name: "Mid Blue", hex: "#4f6f9b" }], sizes: SZ.waist, description: "High-waisted straight jeans with ripped knees." },
  { id: "m13", dept: "women", category: "jeans", name: "Straight Washed Jeans", price: 230, image: "images/m13.jpg",
    colors: [{ name: "Washed Blue", hex: "#7f9cc0" }], sizes: SZ.waist, description: "Straight-leg jeans in a faded wash." },
  { id: "t-g11", dept: "women", category: "skirts", name: "Denim Skirt", price: 150, badge: "New", image: "images/g-dskirt.jpg",
    colors: [{ name: "Denim Blue", hex: "#5b7490" }], sizes: SZ.clothes, description: "Classic A-line denim skirt with pockets." },
  { id: "t-g12", dept: "women", category: "skirts", name: "White A-Line Skirt", price: 140, oldPrice: 170, badge: "Sale", image: "images/g-wskirt.jpg",
    colors: [{ name: "White", hex: "#f7f7f7" }], sizes: SZ.clothes, description: "Clean white skirt for sunny days." },
  { id: "t-g13", dept: "women", category: "sets", name: "Denim Jacket & Skirt Set", price: 390, badge: "Limited", image: "images/g-denimset.jpg",
    colors: [{ name: "Dark Denim", hex: "#34495e" }], sizes: SZ.clothes, description: "Matching denim jacket and long skirt. Wear them together or apart." },
  { id: "t-g14", dept: "women", category: "sets", name: "Two-Piece Casual Set", price: 340, image: "images/g-green.jpg",
    colors: [{ name: "Green", hex: "#7fae7b" }], sizes: SZ.clothes, description: "Light, relaxed matching set for outings and trips." },
  { id: "w30", dept: "women", category: "sets", name: "Zip Tracksuit Set", price: 320, image: "images/pp006.jpg",
    colors: [{ name: "Black", hex: "#141414" }], sizes: SZ.clothes, description: "Zip jacket and matching joggers." },
  { id: "t-g15", dept: "women", category: "jackets", name: "Light Denim Jacket", price: 240, image: "images/g-djacket.jpg",
    colors: [{ name: "Light Blue", hex: "#a9c4de" }], sizes: SZ.clothes, description: "Button-up denim jacket for cool evenings." },
  { id: "t-g16", dept: "women", category: "jackets", name: "Colour Block Denim Jacket", price: 270, badge: "New", image: "images/g-block.jpg",
    colors: [{ name: "Blue / Red", hex: "#3a5f86" }], sizes: SZ.clothes, description: "Oversized denim jacket with contrast panels." },
  { id: "t-g17", dept: "women", category: "shoes", name: "Two-Tone Sneakers", price: 260, image: "images/g-sneak.jpg",
    colors: [{ name: "White / Tan", hex: "#d9b48a" }], sizes: SZ.shoes, description: "Everyday lace-up sneakers for school runs and weekends." },
  { id: "m19", dept: "women", category: "shoes", name: "High-Top Leather Sneakers", price: 340, image: "images/m19.jpg",
    colors: [{ name: "Brown", hex: "#6a3322" }], sizes: SZ.shoes, description: "High-top lace-ups with a side zip." },
  { id: "t-g18", dept: "women", category: "bags", name: "Classic Backpack", price: 220, badge: "New", image: "images/g-pack.jpg",
    colors: [{ name: "Burgundy", hex: "#7d2f42" }], sizes: SZ.one, description: "Roomy backpack with a front pocket for books and a laptop." },
  { id: "t-g19", dept: "women", category: "bags", name: "Canvas Tote Bag", price: 80, image: "images/g-tote.jpg",
    colors: [{ name: "Natural", hex: "#d8ccb4" }], sizes: SZ.one, description: "Strong canvas tote for books, snacks and everything else." },
  { id: "w20", dept: "women", category: "bags", name: "Flap Top-Handle Bag", price: 220, image: "images/w20.jpg",
    colors: [{ name: "Blush", hex: "#e3a89c" }], sizes: SZ.one, description: "Small structured bag with a top handle." },
  { id: "t-b19", dept: "women", category: "bags", name: "Slim Backpack", price: 220, image: "images/b-pack.jpg",
    colors: [{ name: "Navy", hex: "#2b3352" }], sizes: SZ.one, description: "Slim, simple backpack for school and travel." },
  { id: "t-b20", dept: "women", category: "bags", name: "Black Everyday Backpack", price: 200, image: "images/b-pack2.jpg",
    colors: [{ name: "Black", hex: "#1c1c1c" }], sizes: SZ.one, description: "Compact backpack with a zip front pocket." },
  { id: "w34", dept: "women", category: "accessories", name: "Tinted Aviator Sunglasses", price: 80, image: "images/pp016.jpg",
    colors: [{ name: "Lilac Tint", hex: "#b9a3c4" }], sizes: SZ.one, description: "Thin metal aviators with tinted lenses." },
  { id: "w35", dept: "women", category: "accessories", name: "Metal Hair Claw", price: 40, image: "images/pp017.jpg",
    colors: [{ name: "Gold", hex: "#c9a24a" }], sizes: SZ.one, description: "Gold-tone claw clip that holds thick hair." },
  { id: "t-b21", dept: "women", category: "accessories", name: "Plain Trucker Cap", price: 70, badge: "New", image: "images/b-cap.jpg",
    colors: [{ name: "White", hex: "#f7f7f7" }], sizes: SZ.one, description: "Mesh-back cap with an adjustable strap." },
];
