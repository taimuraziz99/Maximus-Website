// Build an RFQ: short category labels and the "What are you buying?" options per category.
// Keys are category slugs from categories.ts. Keep labels to one or two words: quick to read, quick to act.

export const rfqCategories: Record<string, { label: string; buy: string[] }> = {
  'printing-publishing': {
    label: 'Printing',
    buy: ['Books and textbooks', 'Brochures and flyers', 'Notebooks and diaries', 'Company profiles', 'Certificates', 'Exam papers', 'Letterheads and stationery', 'Large-format prints'],
  },
  'corporate-gifting': {
    label: 'Gifts',
    buy: ['Gift boxes', 'Mugs and bottles', 'Pens and desk items', 'Wall clocks', 'Tech gifts', 'Ramadan and Eid hampers', 'Giveaway bundles'],
  },
  'promotional-print-pos': {
    label: 'Promo and POS',
    buy: ['Flexes and banners', 'Standees and roll-ups', 'Notebooks', 'Bags', 'Signage', 'Shelf and counter displays', 'Event backdrops'],
  },
  'uniforms-apparel': {
    label: 'Uniforms',
    buy: ['Staff uniforms', 'School uniforms', 'Hospital scrubs', 'Polos and T-shirts', 'Jackets and hoodies', 'Sportswear', 'Caps'],
  },
  'office-consumables': {
    label: 'Office supplies',
    buy: ['Stationery', 'Paper and toner', 'Cleaning supplies', 'Pantry and groceries', 'A monthly bundle'],
  },
  packaging: {
    label: 'Packaging',
    buy: ['Shipping cartons', 'Mailer boxes', 'Retail boxes', 'Food packaging', 'Paper bags'],
  },
  'it-equipment': {
    label: 'IT and devices',
    buy: ['Laptops', 'Desktops', 'Tablets and phones', 'Screens and TVs', 'Printers', 'Accessories'],
  },
  'furniture-fit-out': {
    label: 'Furniture',
    buy: ['Chairs and desks', 'Workstations', 'Classroom furniture', 'Hostel furniture', 'Conference rooms'],
  },
  'hospitality-amenity': {
    label: 'Amenity kits',
    buy: ['Amenity kits', 'Bedding and linen', 'Towels', 'Welcome kits'],
  },
  'event-activation': {
    label: 'Events',
    buy: ['Event kits', 'Tents and stalls', 'Exhibition stands', 'Conference materials', 'Giveaways'],
  },
  'bags-accessories': {
    label: 'Bags',
    buy: ['School bags', 'Tote bags', 'Conference bags', 'Laptop bags', 'Pouches and accessories'],
  },
  'safety-ppe': {
    label: 'Safety and PPE',
    buy: ['Safety shoes', 'Hi-vis vests', 'Helmets', 'Gloves and masks', 'Workwear', 'First-aid kits'],
  },
};
