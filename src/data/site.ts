// Central business details. Change a value here and it updates everywhere.
export const site = {
  name: 'Maximus',
  legalName: 'Maximus',
  url: 'https://maximuspk.com',
  tagline: 'One PO for everything you buy.',
  description:
    "Maximus is Pakistan's single-window procurement partner for universities, schools, hospitals, hotels and corporates. One vendor, one PO, one point of contact across twelve categories.",
  email: 'hello@maximuspk.com',
  // Interim public number. Swap for the 0316 MAXIMUS line once it is live.
  phoneDisplay: '0345 4757833',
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
  capabilityPdf: '' as string,
  // Web3Forms access key (free, from web3forms.com). Forms post to hello@ once this is set.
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
  { value: '100+', label: 'orders delivered since 2021' },
  { value: '50+', label: 'pre-qualified suppliers' },
];

export const clients = [
  { name: 'Punjab Group of Colleges', logo: '/logos/punjab-colleges.webp' },
  { name: 'University of Central Punjab', logo: '/logos/ucp.webp' },
  { name: 'Allied School', logo: '/logos/allied-school.webp' },
  { name: 'Kingston College', logo: '/logos/kingston.webp' },
  { name: 'National Institute of Technology', logo: '/logos/nit.webp' },
  { name: 'Shalamar Hospital', logo: '/logos/shalamar.webp' },
  { name: 'Four Points by Sheraton', logo: '/logos/four-points.webp' },
  { name: 'Al-Fatah', logo: '/logos/al-fatah.webp' },
  { name: 'Stylo', logo: '/logos/stylo.webp' },
  { name: 'Noon Academy', logo: '/logos/noon.webp' },
];
