export interface CaseStudy {
  slug: string;
  client: string;
  clientNote: string;
  logo: string;
  logoW?: number;
  logoH?: number;
  title: string;
  headline: string;
  summary: string;
  category: string;
  metrics: { value: string; label: string }[];
  challenge: string;
  delivered: string[];
  result: string;
}

export const caseStudies: CaseStudy[] = [
  {
    slug: 'punjab-group-of-colleges',
    client: 'Punjab Group of Colleges',
    clientNote:
      "One of Pakistan's largest private education networks, with 100+ campuses serving hundreds of thousands of students.",
    logo: '/logos/punjab-colleges.webp',
    logoW: 625,
    logoH: 320,
    title: 'Institutional book printing for Punjab Group of Colleges',
    headline: '200+ tonnes of paper. 400,000+ textbooks. One order.',
    summary:
      'Paper was most of the cost, so the job was won or lost on paper buying. Four mills priced, 12,000+ reams bought and 90 million+ pages tracked through printing and binding, self-financed.',
    category: 'printing-publishing',
    metrics: [
      { value: '400,000+', label: 'books in a single order' },
      { value: '90M+', label: 'pages printed and bound' },
      { value: '12,000+', label: 'reams of paper bought' },
      { value: '4', label: 'paper mills priced against each other' },
    ],
    challenge:
      'Printing, editing and digital typesetting for intermediate textbooks across the FSc and FA curriculum, delivered before term starts. Academic calendars do not move. And with paper making up most of the cost, every rupee saved or lost on paper buying showed up directly in the price per book.',
    delivered: [
      'Paper priced across four mills, with 12,000+ reams bought and tracked',
      'Coordination of multi-press production runs to meet academic-year deadlines',
      'Consistent paper grade, binding quality and finish across every unit',
      'Multi-location distribution across the campus network',
      'Full inventory tracking and delivery documentation per campus',
      'Direct coordination with the academic team on content changes and reprints',
      'Self-financed execution, with no advance required from the client',
    ],
    result:
      '400,000+ books and 90 million+ pages printed, bound and delivered in a single order, self-financed, with the same paper and finish on every copy and no academic-year disruption.',
  },
  {
    slug: 'university-of-central-punjab',
    client: 'University of Central Punjab',
    clientNote:
      "One of Lahore's largest private universities, with 16,000+ students and 9 faculties.",
    logo: '/logos/ucp.webp',
    logoW: 161,
    logoH: 160,
    title: 'Corporate collateral program for University of Central Punjab',
    headline: '12 branded items. 60,000+ units. One delivery date.',
    summary:
      'An annual collateral program run end to end, from R&D and sampling to quality-checked delivery. Three engagements and counting.',
    category: 'corporate-gifting',
    metrics: [
      { value: '60,000+', label: 'branded units per cycle' },
      { value: '12', label: 'distinct SKUs' },
      { value: 'PKR 26M', label: 'in repeat business' },
      { value: '3', label: 'repeat engagements over 5 years' },
    ],
    challenge:
      'An annual program of 12 branded items, including notebooks, notepads, gift bags in three variants, wall clocks, mugs and pens, at 5,000 units per item. Each SKU has its own supplier, material spec, branding requirement and production timeline, and all of them converge on a single delivery date. One item wrong means the program is incomplete.',
    delivered: [
      'End-to-end R&D and concept development for 12 distinct branded SKUs',
      'Sample production, client review cycles and spec approval before any mass production',
      'Mass production coordinated across multiple suppliers at once',
      'Quality control on 60,000+ units for brand consistency on every item',
      'On-time, consolidated delivery of the complete program',
    ],
    result:
      'Three annual programs completed, 60,000+ branded units per cycle and PKR 26M in repeat business from a single institutional client. Zero failed deliveries.',
  },
];
