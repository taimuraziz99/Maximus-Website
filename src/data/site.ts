// Central business details. Change a value here and it updates everywhere.
export const site = {
  name: 'Maximus',
  legalName: 'Maximus',
  url: 'https://maximuspk.com',
  tagline: 'One partner for everything you buy.',
  description:
    "Maximus is Pakistan's single-window procurement partner for universities, schools, hospitals, hotels and corporates. Twelve categories, one point of contact. Sourced, made, perfected and delivered.",
  email: 'hello@maximuspk.com',
  // Interim public number. Swap for the 0316 MAXIMUS line once it is live.
  phoneDisplay: '0345\u00A04757833',
  phoneHref: 'tel:+923454757833',
  whatsappHref: 'https://wa.me/923454757833',
  address: {
    street: '24C3, Gulberg III, MM Road',
    city: 'Lahore',
    region: 'Punjab',
    country: 'PK',
  },
  mapsHref: 'https://www.google.com/maps/search/?api=1&query=24C3+Gulberg+III+MM+Road+Lahore',
  founded: '2021',
  rfqTurnaround: '1 to 3 working days',
  // Set to the public path of the rebranded capability statement PDF (in /public) to show download buttons.
  capabilityPdf: '/downloads/Maximus-Capability-Statement-2026.pdf' as string,
  // Web3Forms access key (free, from web3forms.com). Forms post to hello@ once this is set.
  // Microsoft Clarity project ID (clarity.microsoft.com > Settings > Overview). Empty = Clarity off.
  clarityId: 'ztfaoqf09m',
  web3formsKey: 'b7ed8ba3-c5c2-4414-b7d3-16a54fec0172',
};

export const nav = [
  { label: 'How we work', href: '/how-we-work/' },
  { label: 'Order journey', href: '/order-journey/' },
  { label: 'Capabilities', href: '/capabilities/' },
  { label: 'Industries', href: '/industries/' },
  { label: 'Customer stories', href: '/customer-stories/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];

export const stats = [
  { value: '400,000+', label: 'books printed and bound in one order' },
  { value: '150,000+', label: 'branded bags to 11 cities' },
  { value: '250+', label: 'orders delivered since 2021' },
  { value: '50+', label: 'pre-qualified suppliers' },
];

export const clients = [
  { name: 'Punjab Group of Colleges', logo: '/logos/punjab-colleges.webp', w: 625, h: 320 },
  { name: 'University of Central Punjab', logo: '/logos/ucp.webp', w: 161, h: 160 },
  { name: 'Allied School', logo: '/logos/allied-school.webp', w: 161, h: 160 },
  { name: 'Kingston College', logo: '/logos/kingston.webp', w: 329, h: 320 },
  { name: 'National Institute of Technology', logo: '/logos/nit.webp', w: 255, h: 160 },
  { name: 'Shalamar Hospital', logo: '/logos/shalamar.webp', w: 353, h: 160 },
  { name: 'Four Points by Sheraton', logo: '/logos/four-points.webp', w: 360, h: 67 },
  { name: 'Al-Fatah', logo: '/logos/al-fatah.webp', w: 360, h: 79 },
  { name: 'Stylo', logo: '/logos/stylo.webp', w: 849, h: 320 },
  { name: 'Noon Academy', logo: '/logos/noon.webp', w: 1475, h: 320 },
];

/** The four steps from first call to first order. One source for every page. */
export const startSteps = [
  { n: '01', title: 'First call', time: '30 minutes', body: 'We go through what you buy now, what is causing trouble and when you need it.' },
  { n: '02', title: 'Written proposal', time: 'Within 7 days', body: 'We pick one or two categories to start with, then send you prices and delivery dates along with samples.' },
  { n: '03', title: 'Pilot order', time: '2 to 4 weeks', body: 'You place a small order and check our quality and delivery before giving us more.' },
  { n: '04', title: 'Regular supply', time: 'Month 2 onwards', body: 'If the pilot went well, we add categories or take on bigger volumes.' },
];
