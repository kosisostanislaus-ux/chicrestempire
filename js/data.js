/* Store settings. Categories and products live in data/store.json and are edited from admin.html. */
window.BRAND = {
  name: "Chicrestempire",
  full: "Chicrestempire",
  tagline: "Everything you love, in one empire",
  cities: "Lagos and London",
  phoneNG: "+234 803 000 0000",
  phoneUK: "+44 7700 900 000",
  whatsapp: "2348030000000",
  email: "hello@chicrestempire.com",
  hours: "Mon to Sat, 9am to 7pm",
  addressNG: "Lekki Phase 1, Lagos",
  addressUK: "Peckham, London SE15",
};

window.CATEGORIES = [];
window.PRODUCTS = [];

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
