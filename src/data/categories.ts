// The twelve categories. Entries with `page: true` get their own page at /capabilities/<slug>/.
// To promote another category to its own page, add the page fields and set page to true.

export interface Faq {
  q: string;
  a: string;
}

export interface Category {
  slug: string;
  name: string;
  short: string;
  items: string[];
  page?: boolean;
  /** false keeps the page live but lists it under "Also through one door" instead of the core six. */
  core?: boolean;
  headline?: string;
  intro?: string;
  seoTitle?: string;
  seoDescription?: string;
  how?: { title: string; body: string }[];
  proof?: { caseStudy: string; line: string };
  faqs?: Faq[];
}

const commonFaqs: Faq[] = [
  {
    q: 'How quickly will I get a quote?',
    a: 'Within 1 to 3 working days, depending on how detailed the request is. A clear spec or BOQ gets the fastest answer.',
  },
  {
    q: 'Can you handle this alongside our other categories?',
    a: 'Yes. That is the point of a single window: one point of contact and one quality standard across every category you buy from us, with clear paperwork for every order.',
  },
  {
    q: 'Do you deliver outside Lahore?',
    a: 'Lahore and Punjab are covered by our in-house team. Karachi, Islamabad, Faisalabad and Multan are covered through partner logistics, and we deliver nationwide on a project basis.',
  },
];

export const categories: Category[] = [
  {
    slug: 'printing-publishing',
    name: 'Printing, publishing and branded materials',
    short: 'Books, brochures, marketing collateral, branded stationery and large-format printing.',
    items: [
      'Textbooks and institutional books',
      'Editing and digital typesetting',
      'Brochures, flyers and pamphlets',
      'Marketing collateral and company profiles',
      'Branded stationery and letterheads',
      'Notebooks and notepads',
      'Large-format printing',
      'Signage and point-of-sale design',
    ],
    page: true,
    headline: 'Printing at the scale of a whole campus network.',
    intro:
      'From 400,000+ textbooks in one order to a single run of company profiles, Maximus coordinates the presses, holds the quality line and delivers to every location on time. One brief, one point of contact, consistent paper, binding and finish on every copy.',
    seoTitle: 'Printing and publishing supplier in Lahore',
    seoDescription:
      'Institutional book printing, marketing collateral, branded stationery and large-format printing for universities, schools and corporates across Pakistan.',
    how: [
      {
        title: 'Multi-press coordination',
        body: 'Large runs are split across vetted presses and managed as one program, so volume never becomes a bottleneck.',
      },
      {
        title: 'One quality standard',
        body: 'Paper grade, binding and finish are checked against the approved sample before anything leaves the press.',
      },
      {
        title: 'Delivered per location',
        body: 'Distribution to every campus or branch, with delivery records per site.',
      },
    ],
    proof: {
      caseStudy: 'punjab-group-of-colleges',
      line: '400,000+ books, 90 million+ pages, printed and bound for Punjab Group of Colleges in a single order.',
    },
    faqs: [
      {
        q: 'Can you handle typesetting and editing, not just printing?',
        a: 'Yes. For Punjab Group of Colleges we handled editing and digital typesetting for 12 textbooks, plus content changes and reprints with their academic team.',
      },
      {
        q: 'Will we see a proof before the full run?',
        a: 'Always. Nothing goes into mass production until you have approved the proof or sample.',
      },
      ...commonFaqs,
    ],
  },
  {
    slug: 'corporate-gifting',
    name: 'Corporate gifting and branded merchandise',
    short: 'Premium and customer gifts, dealer programs, event giveaways and employee gifting.',
    items: [
      'Premium and customer gifts',
      'Dealer and distributor programs',
      'Event giveaways',
      'Employee gifting',
      'Branded mugs, pens and wall clocks',
      'Gift bags and boxes',
      'Ramadan and Eid gifting programs',
      'Custom branded merchandise',
    ],
    page: true,
    headline: 'Branded merchandise, from first sample to final carton.',
    intro:
      'We run the whole collateral program: concept, sampling, approval, mass production across several suppliers and a consolidated, quality-checked delivery. Twelve SKUs arrive together, on brand, on the date you set.',
    seoTitle: 'Corporate gifts and branded merchandise supplier',
    seoDescription:
      'Corporate gifting, branded merchandise and collateral programs for institutions and corporates in Pakistan. Concept, sampling, production and delivery through one partner.',
    how: [
      {
        title: 'R&D and sampling first',
        body: 'We develop concepts and samples for every item and get your sign-off before any production commitment.',
      },
      {
        title: 'Many suppliers, one program',
        body: 'Each SKU may come from a different maker. We run them in parallel so everything converges on one delivery date.',
      },
      {
        title: 'Brand consistency checked',
        body: 'Colour, logo placement and finish are checked across every unit before dispatch.',
      },
    ],
    proof: {
      caseStudy: 'university-of-central-punjab',
      line: 'PKR 26M in repeat business from University of Central Punjab over three annual programs.',
    },
    faqs: [
      {
        q: 'Can you help us choose what to give?',
        a: 'Yes. Tell us the audience, quantity and budget and we will propose options with samples.',
      },
      {
        q: 'Do you handle seasonal programs like Eid gifting?',
        a: 'Yes, and we plan them ahead. Buying before seasonal demand peaks is one of the ways we keep your costs down.',
      },
      ...commonFaqs,
    ],
  },
  {
    slug: 'promotional-print-pos',
    name: 'Promotional print and POS materials',
    short: 'Flexes, standees, banners, vinyl, neon signage, retail POS fixtures and event collateral.',
    items: [
      'Flexes and banners',
      'Standees and roll-ups',
      'Vinyl and wall graphics',
      'Neon and illuminated signage',
      'Retail point-of-sale fixtures',
      'Branded displays',
      'Event collateral',
      'Shop and branch branding',
    ],
    page: true,
    core: false,
    headline: 'Marketing collateral that shows up everywhere at once.',
    intro:
      'Campaign launches, branch rollouts and admissions seasons need the same materials in many places on the same day. We produce, check and install promotional print and POS across your locations under one order.',
    seoTitle: 'Promotional print, signage and POS supplier',
    seoDescription:
      'Flexes, standees, banners, neon signage and retail POS materials for campaigns and branch rollouts across Pakistan, through one partner.',
    how: [
      {
        title: 'One rollout plan',
        body: 'We map every location and quantity up front so nothing is missed on launch day.',
      },
      {
        title: 'Colour matched',
        body: 'Brand colours checked against your guidelines across every material and printer.',
      },
      {
        title: 'Delivered and installed',
        body: 'Our team delivers across Punjab and coordinates partner installers elsewhere.',
      },
    ],
    faqs: commonFaqs,
  },
  {
    slug: 'uniforms-apparel',
    name: 'Uniforms and apparel',
    short: 'Staff uniforms for corporate, retail, hospital and school teams, plus branded apparel.',
    items: [
      'Corporate and retail staff uniforms',
      'Hospital and healthcare uniforms',
      'School uniforms',
      'Branded apparel and polos',
      'Sportswear and custom activewear',
      'Jackets and hoodies',
    ],
    page: true,
    headline: 'Uniforms sourced to spec and delivered on time.',
    intro:
      'Staff uniforms for corporate, retail, hospital and school teams, plus branded apparel, sportswear, jackets and hoodies. One supplier for every department, and one uniform spec instead of three variants.',
    seoTitle: 'Uniform supplier for schools, hospitals and corporates',
    seoDescription:
      'Staff uniforms, school uniforms, hospital uniforms and branded apparel for institutions in Pakistan. Standardised specs, sampled first, delivered on time.',
    how: [
      {
        title: 'Specification standardisation',
        body: 'We help you cut needless variants across departments, which raises volume per item and lowers unit cost.',
      },
      {
        title: 'Size runs planned',
        body: 'Sizing collected and planned up front so the right quantities reach the right people.',
      },
      {
        title: 'Timed to your calendar',
        body: 'Academic-year and seasonal demand is forecast and bought ahead of the rush.',
      },
    ],
    faqs: commonFaqs,
  },
  {
    slug: 'office-consumables',
    name: 'Monthly consumables and office supplies',
    short: 'Stationery, janitorial, pantry and groceries on recurring monthly programs.',
    items: [
      'Stationery and office supplies',
      'Janitorial and cleaning supplies',
      'Pantry and groceries',
      'Printer paper and toner',
      'Recurring monthly programs',
      'Consolidated monthly invoicing',
    ],
    page: true,
    headline: 'Your monthly supplies, on one recurring order.',
    intro:
      'Stationery, janitorial, pantry and groceries arrive on a fixed monthly program with one consolidated invoice. Your team stops chasing dozens of small orders and focuses on the spend that matters.',
    seoTitle: 'Office supplies and monthly consumables supplier',
    seoDescription:
      'Recurring monthly programs for stationery, janitorial, pantry and office supplies with consolidated invoicing, for institutions and offices in Pakistan.',
    how: [
      {
        title: 'Tail spend absorbed',
        body: 'The long tail of small orders rolls into one program and one invoice.',
      },
      {
        title: 'Consumption tracked',
        body: 'Quarterly reports show where usage is rising and where unit costs have crept up.',
      },
      {
        title: 'Never run out',
        body: 'Regular deliveries planned around your actual consumption, not last-minute calls.',
      },
    ],
    faqs: commonFaqs,
  },
  {
    slug: 'packaging',
    name: 'Packaging at scale',
    short: 'Shipper and mailer boxes, branded cartons, food packaging and retail packaging.',
    items: [
      'Shipper boxes',
      'Mailer boxes',
      'Branded cartons in all sizes',
      'Food packaging',
      'Custom-printed retail packaging',
      'E-commerce packaging',
    ],
    page: true,
    headline: 'Packaging in the volumes your business moves.',
    intro:
      'Shipper boxes, mailers, branded cartons, food and retail packaging, produced to spec and delivered on a schedule that matches your dispatch. Bulk economics, even when each order is small.',
    seoTitle: 'Packaging supplier: boxes, cartons and retail packaging',
    seoDescription:
      'Shipper boxes, mailer boxes, branded cartons, food packaging and e-commerce packaging produced to spec for businesses across Pakistan.',
    how: [
      {
        title: 'Spec to sample',
        body: 'Dimensions, board grade and print confirmed on a sample before production.',
      },
      {
        title: 'Volume aggregation',
        body: 'We combine demand to reach better pricing tiers and pass the savings on.',
      },
      {
        title: 'Scheduled deliveries',
        body: 'Call-offs planned against your dispatch volumes so stock never runs dry.',
      },
    ],
    faqs: commonFaqs,
  },
  {
    slug: 'it-equipment',
    name: 'IT equipment and devices',
    short: 'Laptops, desktops, mobile devices, peripherals and accessories, with vendor coordination and delivery.',
    items: ['Laptops and desktops', 'Mobile devices', 'Peripherals', 'Accessories'],
  },
  {
    slug: 'furniture-fit-out',
    name: 'Furniture and workspace fit-out',
    short: 'Office furniture, workstations, conference rooms, classroom and hostel furniture.',
    items: ['Office furniture', 'Workstations', 'Conference rooms', 'Classroom furniture', 'Hostel and dorm furniture'],
    page: true,
    headline: 'Furniture and fit-out, delivered ready to use.',
    intro:
      'Office workstations, conference rooms, classroom and hostel furniture, built to your spec by vetted makers, then delivered and installed on site. One point of contact from brief to final fitting.',
    seoTitle: 'Office, classroom and hostel furniture supplier',
    seoDescription:
      'Office furniture, workstations, conference rooms, classroom and hostel furniture for institutions and corporates in Pakistan. Built to spec, delivered and installed.',
    how: [
      {
        title: 'Built to your spec',
        body: 'Materials, finishes and dimensions agreed and sampled before a single piece goes into production.',
      },
      {
        title: 'Planned around your site',
        body: 'Quantities mapped room by room and campus by campus, with delivery timed around classes and working hours.',
      },
      {
        title: 'Delivered and installed',
        body: 'Our team delivers across Punjab and coordinates assembly and installation on site.',
      },
    ],
    faqs: commonFaqs,
  },
  {
    slug: 'hospitality-amenity',
    name: 'Hospitality and amenity supplies',
    short: 'Hotel and hospital amenity kits, patient bedding, hostel linens, towels and welcome kits.',
    items: ['Amenity kits', 'Patient bedding', 'Hostel linens', 'Towels', 'Welcome kits'],
  },
  {
    slug: 'event-activation',
    name: 'Event and activation supplies',
    short: 'Conference materials, dealer event kits, branded tents and stalls, exhibition setups.',
    items: ['Conference materials', 'Dealer event kits', 'Giveaway bundles', 'Branded tents and stalls', 'Exhibition setups'],
  },
  {
    slug: 'bags-accessories',
    name: 'Custom bags and accessories',
    short: 'School bags, conference and event bags, corporate giveaway bags and custom accessories.',
    items: ['School bags', 'Conference and event bags', 'Giveaway bags', 'Custom accessories'],
  },
  {
    slug: 'safety-ppe',
    name: 'Safety, PPE and workwear',
    short: 'Industrial uniforms, safety shoes, hi-vis vests, helmets, gloves, masks and first-aid kits.',
    items: ['Industrial uniforms', 'Safety shoes', 'Hi-vis vests and helmets', 'Gloves and masks', 'First-aid kits'],
  },
];

export const pageCategories = categories.filter((c) => c.page);
export const coreCategories = pageCategories.filter((c) => c.core !== false);
export const hubOnlyCategories = categories.filter((c) => !c.page || c.core === false);
