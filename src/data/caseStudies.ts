export interface CaseStudy {
  slug: string;
  client: string;
  clientNote: string;
  logo: string;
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
    title: 'Institutional book printing for Punjab Group of Colleges',
    headline: '500,000 books a year. 35 campuses. Zero missed term starts.',
    summary:
      'A PKR 180M textbook program across two academic years, self-financed, with consistent paper, binding and finish on every copy.',
    category: 'printing-publishing',
    metrics: [
      { value: '500,000+', label: 'books printed a year' },
      { value: 'PKR 180M', label: 'total program value' },
      { value: '35', label: 'campuses in 13 cities' },
      { value: '0', label: 'delivery failures' },
    ],
    challenge:
      'Printing, editing and digital typesetting for 12 intermediate textbooks across the FSc and FA curriculum, then delivering them to 35 campuses in 13 cities before term starts. Academic calendars do not move. If books are not in students’ hands on day one, the whole campus network feels it.',
    delivered: [
      'Coordination of multi-press production runs to meet academic-year deadlines',
      'Consistent paper grade, binding quality and finish across every unit',
      'Multi-location distribution across the campus network',
      'Full inventory tracking and delivery documentation per campus',
      'Direct coordination with the academic team on content changes and reprints',
      'Self-financed execution, with no advance required from the client',
    ],
    result:
      'A PKR 180M program executed across two academic years. 500,000+ books a year delivered to 35 campuses in 13 cities, with zero delivery failures and zero academic-year disruptions.',
  },
  {
    slug: 'university-of-central-punjab',
    client: 'University of Central Punjab',
    clientNote:
      "One of Lahore's largest private universities, with 16,000+ students and 9 faculties.",
    logo: '/logos/ucp.webp',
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
