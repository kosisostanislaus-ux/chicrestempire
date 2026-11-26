/* Store data. Edit brand details, categories and products here. */
window.BRAND = {
  name: "Chicrestempire",
  full: "Chicrestempire",
  tagline: "Shoes, bags and little steps",
  cities: "Lagos and London",
  phoneNG: "+234 803 000 0000",
  phoneUK: "+44 7700 900 000",
  whatsapp: "2348030000000",
  email: "hello@chicrestempire.com",
  hours: "Mon to Sat, 9am to 7pm",
  addressNG: "Lekki Phase 1, Lagos",
  addressUK: "Peckham, London SE15",
};

const u = (id) => `assets/img/stock/${id}.jpg`;

window.CATEGORIES = [
  { id: "women", name: "Women", label: "Best sellers", icon: "catHeel", img: u("1590099033615-be195f8d575c"), tint: "#F7DDD3" },
  { id: "men", name: "Men", label: "Sharp classics", icon: "catDerby", img: u("1614252235316-8c857d38b5f4"), tint: "#EFE2CF" },
  { id: "kids", name: "Kids", label: "Light up days", icon: "catKids", img: "assets/img/glow-step-sneakers.jpg", tint: "#E3ECFA" },
  { id: "baby", name: "Baby", label: "First steps", icon: "catBaby", img: "assets/img/teddy-walkers-2.jpg", tint: "#F4EBD9" },
  { id: "bags", name: "Bags", label: "Just landed", icon: "catBag", img: u("1584917865442-de89df76afd3"), tint: "#F9DCD5" },
  { id: "sneakers", name: "Sneakers", label: "Everyday comfort", icon: "catSneaker", img: u("1603808033192-082d6919d3e1"), tint: "#E4F0EA" },
];

const W = ["36", "37", "38", "39", "40", "41"];
const M = ["40", "41", "42", "43", "44", "45"];

window.PRODUCTS = [
  {
    id: "patent-chain-loafer", name: "Patent Chain Loafer", cat: "women", type: "Retail", status: "available",
    featured: true, isNew: true, ngn: 145000, gbp: 79, sizes: W, stock: 24, min: 1,
    images: ["assets/img/patent-chain-loafer.jpg"],
    desc: "Mirror shine patent leather with a gold chain bar across the vamp. A chunky rubber sole keeps you steady from the office to dinner, and the soft lining means no breaking in.",
    details: ["Patent leather upper", "Gold tone chain bar", "Cushioned leather insole", "Grippy rubber sole"],
  },
  {
    id: "chester-lug-loafer", name: "Chester Lug Sole Loafer", cat: "women", type: "Retail", status: "available",
    featured: true, ngn: 285000, gbp: 159, was: { ngn: 340000, gbp: 189 }, sizes: W, stock: 9, min: 1,
    images: ["assets/img/chester-loafer.jpg"],
    desc: "Made in Brazil. Smooth black leather on a deep lug sole that adds height without the wobble. The kind of loafer that works with a tailored trouser or a short dress.",
    details: ["Made in Brazil", "Full leather upper", "Deep lug rubber sole", "True to size"],
  },
  {
    id: "glow-step-sneakers", name: "Glow Step LED Sneakers", cat: "kids", type: "Retail", status: "available",
    featured: true, isNew: true, ngn: 38500, gbp: 22, sizes: ["24", "26", "28", "30", "32", "34"], stock: 40, min: 1,
    images: ["assets/img/glow-step-sneakers.jpg"],
    desc: "Every step lights up in seven colours. A hook and loop strap with real laces makes them easy for little hands, and the soft sole is kind on growing feet.",
    details: ["Seven colour LED sole", "Hook and loop strap", "Wipe clean upper", "Lights switch on with each step"],
  },
  {
    id: "glow-step-wholesale", name: "Glow Step LED Sneakers Wholesale", cat: "kids", type: "Wholesale", status: "preorder",
    note: "Ships within 10 days", ngn: 31000, gbp: 17.5, sizes: ["Mixed sizes"], stock: 600, min: 12,
    images: ["assets/img/glow-step-sneakers.jpg"],
    desc: "For boutiques and resellers. Each carton comes with a mix of sizes from 24 to 34, packed in individual boxes and ready to sell.",
    details: ["Minimum order of 12 pairs", "Mixed sizes per carton", "Individually boxed", "Price is per pair"],
  },
  {
    id: "teddy-first-walkers", name: "Teddy Fleece First Walkers", cat: "baby", type: "Retail", status: "available",
    featured: true, isNew: true, ngn: 24000, gbp: 14, sizes: ["15", "16", "17", "18", "19", "20"], stock: 32, min: 1,
    images: ["assets/img/teddy-walkers-1.jpg", "assets/img/teddy-walkers-2.jpg"],
    desc: "Warm fleece lining, a wide toe box and a bendy rubber sole that lets tiny feet feel the floor. The little teddy patch is the part everyone notices.",
    details: ["Soft fleece lining", "Flexible non slip sole", "Wide hook and loop opening", "Comes boxed"],
  },
  {
    id: "teddy-walkers-wholesale", name: "Teddy First Walkers Wholesale", cat: "baby", type: "Wholesale", status: "preorder",
    note: "Ships within 10 days", ngn: 19500, gbp: 11, sizes: ["Mixed sizes"], stock: 480, min: 12,
    images: ["assets/img/teddy-walkers-2.jpg", "assets/img/teddy-walkers-1.jpg"],
    desc: "Our best loved baby shoe in reseller quantities. Mixed sizes from 15 to 20 in every carton, each pair in its own branded box.",
    details: ["Minimum order of 12 pairs", "Mixed sizes per carton", "Individually boxed", "Price is per pair"],
  },
  {
    id: "bloom-print-stilettos", name: "Bloom Print Stilettos", cat: "women", type: "Retail", status: "preorder",
    note: "Arrives within 7 days", featured: true, ngn: 96000, gbp: 52, sizes: W, stock: 15, min: 1,
    images: [u("1543163521-1bf539c55dd2")],
    desc: "A pointed stiletto wrapped in a bold tropical print. Made for weddings, owambes and the moments you want the shoes to start the conversation.",
    details: ["Printed satin upper", "Pointed toe", "10cm heel", "Padded footbed"],
  },
  {
    id: "midnight-suede-pumps", name: "Midnight Suede Pumps", cat: "women", type: "Retail", status: "available",
    ngn: 82000, gbp: 45, sizes: W, stock: 18, min: 1,
    images: [u("1515347619252-60a4bf4fff4f")],
    desc: "Deep navy suede on a gold block heel. Smart enough for work, soft enough to wear all day.",
    details: ["Suede upper", "Gold tone block heel", "Almond toe", "Leather lining"],
  },
  {
    id: "blush-bow-heels", name: "Blush Bow Heels", cat: "women", type: "Retail", status: "available",
    isNew: true, ngn: 89500, gbp: 48, sizes: W, stock: 12, min: 1,
    images: [u("1590099033615-be195f8d575c")],
    desc: "Barely there straps in a soft nude with a sculpted bow at the ankle. Pairs with everything in your wardrobe.",
    details: ["Faux leather straps", "Bow ankle detail", "Buckle fastening", "9cm heel"],
  },
  {
    id: "merlot-cross-sandal", name: "Merlot Cross Strap Sandal", cat: "women", type: "Retail", status: "preorder",
    note: "Arrives within 7 days", ngn: 74000, gbp: 39, sizes: W, stock: 20, min: 1,
    images: [u("1562273138-f46be4ebdf33")],
    desc: "Wine coloured leather straps on a light flatform sole. Easy height for long days out.",
    details: ["Leather straps", "Lightweight flatform", "Adjustable slingback", "Cushioned footbed"],
  },
  {
    id: "ruby-top-handle-bag", name: "Ruby Top Handle Bag", cat: "bags", type: "Retail", status: "available",
    featured: true, ngn: 158000, gbp: 85, sizes: ["One size"], stock: 7, min: 1,
    images: [u("1584917865442-de89df76afd3")],
    desc: "Structured, glossy and the exact red that lifts a neutral outfit. Comes with a detachable shoulder strap.",
    details: ["Structured body", "Silver tone push lock", "Detachable strap", "Dust bag included"],
  },
  {
    id: "garden-print-satchel", name: "Garden Print Satchel", cat: "bags", type: "Retail", status: "preorder",
    note: "Arrives within 7 days", isNew: true, ngn: 172000, gbp: 92, sizes: ["One size"], stock: 10, min: 1,
    images: [u("1591561954557-26941169b49e")],
    desc: "A soft floral print on a classic satchel shape. Roomy enough for a tablet, polished enough for a wedding.",
    details: ["Printed coated canvas", "Twin top handles", "Turn lock closure", "Inner zip pocket"],
  },
  {
    id: "lagoon-satchel", name: "Lagoon Satchel", cat: "bags", type: "Retail", status: "available",
    ngn: 134000, gbp: 72, sizes: ["One size"], stock: 11, min: 1,
    images: [u("1594223274512-ad4803739b7c")],
    desc: "Rich teal leather with a gold clasp. Fits a laptop sleeve, a diary and everything else a full day asks for.",
    details: ["Pebbled leather", "Gold tone clasp", "Top handle and shoulder strap", "Two inner pockets"],
  },
  {
    id: "cognac-brogue-derby", name: "Cognac Brogue Derby", cat: "men", type: "Retail", status: "available",
    ngn: 118000, gbp: 64, sizes: M, stock: 16, min: 1,
    images: [u("1614252235316-8c857d38b5f4")],
    desc: "Perforated cognac leather with a sleek toe. The derby you reach for when the outfit needs to look considered.",
    details: ["Perforated leather", "Waxed laces", "Leather sole", "Padded collar"],
  },
  {
    id: "heritage-double-monk", name: "Heritage Double Monk", cat: "men", type: "Retail", status: "preorder",
    note: "Arrives within 7 days", featured: true, ngn: 165000, gbp: 89, sizes: M, stock: 8, min: 1,
    images: [u("1533867617858-e7b97e060509")],
    desc: "Twin buckles, burnished toes and a sturdy stacked heel. A shoe for weddings, boardrooms and everything between.",
    details: ["Burnished leather", "Twin buckle straps", "Stacked heel", "Goodyear style welt"],
  },
  {
    id: "oxblood-lace-boot", name: "Oxblood Lace Boot", cat: "men", type: "Retail", status: "available",
    isNew: true, ngn: 149000, gbp: 79, sizes: M, stock: 13, min: 1,
    images: [u("1608256246200-53e635b5b65f")],
    desc: "A deep oxblood ankle boot with a rugged sole for London rain and Lagos evenings alike.",
    details: ["Full grain leather", "Speed hook lacing", "Commando sole", "Cushioned insole"],
  },
  {
    id: "sand-court-sneaker", name: "Sand Court Sneaker", cat: "sneakers", type: "Retail", status: "available",
    featured: true, ngn: 68000, gbp: 36, sizes: ["37", "38", "39", "40", "41", "42", "43"], stock: 26, min: 1,
    images: [u("1603808033192-082d6919d3e1")],
    desc: "Clean white leather with a sand suede heel. Light, flexible and easy to style every single day.",
    details: ["Leather and suede", "Padded tongue", "Rubber cupsole", "Unisex sizing"],
  },
  {
    id: "plum-canvas-low", name: "Plum Canvas Low", cat: "sneakers", type: "Retail", status: "available",
    ngn: 42000, gbp: 23, sizes: ["36", "37", "38", "39", "40", "41", "42", "43"], stock: 30, min: 1,
    images: [u("1525966222134-fcfa99b8ae77")],
    desc: "A classic low top in deep plum canvas. The pair you throw on for errands, school runs and weekends.",
    details: ["Cotton canvas upper", "Vulcanised sole", "Padded collar", "Unisex sizing"],
  },
];

window.NG_STATES = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT Abuja","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];
window.UK_REGIONS = ["Greater London","South East","South West","East of England","East Midlands","West Midlands","North West","North East","Yorkshire and the Humber","Scotland","Wales","Northern Ireland"];

window.DELIVERY = {
  NGN: [
    { id: "pickup", name: "Free store pickup", sub: "Collect from Lekki Phase 1, Lagos", eta: "Ready in 24 hours", price: 0 },
    { id: "lagos", name: "Lagos delivery", sub: "Doorstep within Lagos", eta: "1 to 2 working days", price: 4500 },
    { id: "nationwide", name: "Nationwide delivery", sub: "Tracked to every state", eta: "3 to 5 working days", price: 7500 },
  ],
  GBP: [
    { id: "pickup", name: "Free store pickup", sub: "Collect from Peckham, London", eta: "Ready in 24 hours", price: 0 },
    { id: "tracked", name: "Tracked 48", sub: "Royal Mail, signed for", eta: "2 to 3 working days", price: 4.95 },
    { id: "express", name: "Next day express", sub: "Order before 2pm", eta: "Next working day", price: 8.95 },
  ],
};
window.FREE_SHIP = { NGN: 250000, GBP: 120 };
