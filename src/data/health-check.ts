// Procurement health check: every question, answer, point value and line of result copy.
// Change wording here; the component never needs touching. Spec: "Maximus procurement health check" doc.
// Rule: never render a savings figure, a "you could save" line or a PKR estimate anywhere in this flow.

export type AreaKey = 'fragmentation' | 'control' | 'speed' | 'risk';

export interface Question {
  id: string;
  area: AreaKey;
  text: string;
  answers: { label: string; points: 0 | 1 | 2 | 3 }[];
}

export const scopeLine =
  "Think about everything you buy that isn't your core service: stationery, printing, IT, furniture, uniforms, giveaways, packaging, signage.";

// The chips-first opening. Not scored: they get the buyer moving and show which area their pain sits in.
export const chips: { label: string; area: AreaKey }[] = [
  { label: 'Chasing quotes', area: 'control' },
  { label: 'Too many vendors', area: 'fragmentation' },
  { label: 'Late deliveries', area: 'risk' },
  { label: 'Invoices and paperwork', area: 'risk' },
  { label: 'Departments buying on their own', area: 'fragmentation' },
  { label: 'Re-explaining the same specs', area: 'speed' },
  { label: 'Not knowing what we spend', area: 'control' },
  { label: 'Orders that take weeks', area: 'speed' },
];

export const areas: { key: AreaKey; name: string }[] = [
  { key: 'fragmentation', name: 'Fragmentation' },
  { key: 'control', name: 'Control' },
  { key: 'speed', name: 'Speed and effort' },
  { key: 'risk', name: 'Risk and compliance' },
];

// Tie-break order for "Fix this first": fragmentation causes the other three.
export const tieOrder: AreaKey[] = ['fragmentation', 'risk', 'control', 'speed'];

export const questions: Question[] = [
  {
    id: 'q1',
    area: 'fragmentation',
    text: 'In the last 12 months, roughly how many different vendors supplied these items?',
    answers: [
      { label: '1 to 5', points: 0 },
      { label: '6 to 15', points: 1 },
      { label: '16 to 40', points: 2 },
      { label: 'More than 40', points: 3 },
      { label: 'Honestly, no idea', points: 3 },
    ],
  },
  {
    id: 'q2',
    area: 'fragmentation',
    text: 'When a department needs something, who actually buys it?',
    answers: [
      { label: 'One central team, every time', points: 0 },
      { label: 'Mostly central, some departments go direct', points: 1 },
      { label: 'Each department buys its own', points: 2 },
      { label: 'Whoever needs it, often petty cash or reimbursed later', points: 3 },
    ],
  },
  {
    id: 'q3',
    area: 'control',
    text: 'If your finance head asked how much you spent on printing last year, how fast could you answer?',
    answers: [
      { label: 'Same day, from a system report', points: 0 },
      { label: 'A few days of digging through files and spreadsheets', points: 1 },
      { label: 'A rough guess at best', points: 2 },
      { label: "We couldn't", points: 3 },
    ],
  },
  {
    id: 'q4',
    area: 'control',
    text: 'For a typical order of PKR 100,000 to 500,000, how is the price decided?',
    answers: [
      { label: 'Pre-agreed rates or an annual contract', points: 0 },
      { label: 'We collect three quotes every time', points: 1 },
      { label: 'We get quotes when someone has time', points: 2 },
      { label: 'We go with the vendor we know', points: 3 },
    ],
  },
  {
    id: 'q5',
    area: 'speed',
    text: 'From request to delivery, how long does a routine order take? Say 500 printed brochures, or 20 toner cartridges.',
    answers: [
      { label: 'Under a week', points: 0 },
      { label: '1 to 2 weeks', points: 1 },
      { label: '2 to 4 weeks', points: 2 },
      { label: 'Longer, or it depends who is chasing it', points: 3 },
    ],
  },
  {
    id: 'q6',
    area: 'speed',
    text: 'How many people spend part of their week chasing quotes, vendors, deliveries and invoices?',
    answers: [
      { label: "One person or a small dedicated team, and that's their job", points: 0 },
      { label: '2 or 3 people, part-time', points: 1 },
      { label: 'People across several departments', points: 2 },
      { label: "It's nobody's job, so it's everybody's", points: 3 },
    ],
  },
  {
    id: 'q7',
    area: 'risk',
    text: 'When audit asks, can you produce the full trail for every purchase: approval, PO, sales tax invoice from a registered vendor, and delivery note?',
    answers: [
      { label: 'Yes, all in one place', points: 0 },
      { label: 'Mostly, with some effort', points: 1 },
      { label: 'Often missing pieces, especially from small vendors', points: 2 },
      { label: 'Audit season is a nightmare', points: 3 },
    ],
  },
  {
    id: 'q8',
    area: 'risk',
    text: 'The last time a vendor delivered late or wrong, what happened?',
    answers: [
      { label: 'A backup vendor or contract terms covered it', points: 0 },
      { label: 'Sorted after some chasing', points: 1 },
      { label: 'We missed a deadline, event or term start', points: 2 },
      { label: 'This happens regularly', points: 3 },
    ],
  },
];

export interface Band {
  min: number;
  name: string;
  headline: string;
  body: string;
  research: string;
}

export const bands: Band[] = [
  {
    min: 80,
    name: 'Tight ship',
    headline: "Tight ship. Most buyers can't say that.",
    body: "Your purchasing is consolidated, visible and mostly on contract. What's left is usually small and specific: one category still bought ad hoc, or one vendor you'd struggle to replace.",
    research: 'Best-in-class procurement teams keep about 90% of spend under management (Ardent Partners). You look close.',
  },
  {
    min: 55,
    name: 'Leaking at the edges',
    headline: 'Your main purchases are fine. The small orders are not.',
    body: "Your main purchases are under control, but the small, frequent orders slip through: extra vendors, slower turnarounds, invoices that need chasing. That's where most organisations leak, and it rarely shows up in one big number.",
    research: 'BCG finds small "tail" purchases are about 80% of transactions for only 20% of spend. Effort, not size, is what makes them expensive.',
  },
  {
    min: 30,
    name: 'Fragmented',
    headline: 'Fragmented. Your buying is spread thinner than it looks.',
    body: 'Several departments, many vendors, prices set case by case. Nobody is doing anything wrong; the system just has no centre. The cost lands as staff hours, late deliveries and missing paperwork at audit time.',
    research: 'Roland Berger found that in the smallest 20% of indirect spend, about 55% of expenses are effectively unknown.',
  },
  {
    min: 0,
    name: 'Running on goodwill',
    headline: 'Running on goodwill.',
    body: 'Your purchasing works because people push it through, not because the system does. That holds until someone is on leave, a vendor lets you down, or audit asks for a trail. The upside: when the gaps are this wide, the first fixes are obvious.',
    research: "In Deloitte's 2025 survey of 250+ procurement chiefs, siloed ways of working were the top barrier to value (57%).",
  },
];

export const fixFirst: Record<AreaKey, string> = {
  fragmentation: 'Fewer vendors, one channel. Start by listing every vendor you paid in the last 12 months. The length of that list is the problem.',
  control: 'Make spend visible. Pick your three biggest categories and agree annual rates for them.',
  speed: 'Stop chasing. Fixed specs for repeat items turn a three-week order into a reorder.',
  risk: 'Close the paper trail. Buy only from vendors who issue registered sales tax invoices and deliver with a delivery note.',
};

export const nothingUrgent = 'Nothing urgent. Worth rechecking once a year, or after a leadership change.';

export const areaDetail: Record<AreaKey, { watch: string; leaking: string }> = {
  fragmentation: {
    watch: 'A core of regular vendors plus a scatter of one-offs. The one-offs cost the most effort per rupee. Route them through one channel before they multiply.',
    leaking:
      "Your vendor base is wider than your team can manage, and departments are buying around the system. Every extra vendor means another onboarding, another invoice format, another relationship to chase. Tail suppliers are 80 to 90% of a typical vendor base (Roland Berger); the goal is not zero, it's one door.",
  },
  control: {
    watch: 'You can find the numbers, but it takes digging, and prices are only tested when someone has time. Annual rates on your top categories remove most of the guesswork.',
    leaking:
      "Spend you can't see, you can't manage. If prices are set by whoever you called last, you have no baseline to negotiate from. Best-in-class teams keep over 90% of spend on agreed terms (Ardent Partners); start with three categories.",
  },
  speed: {
    watch: 'Orders arrive, but slower than they should, and too many people touch them. Standard specs for repeat items are the quickest win.',
    leaking:
      'Procurement is a side job for people across your organisation, and lead times depend on who is chasing. Every order has a fixed processing cost, estimated at $14 to over $54 per purchase order (APQC), before a single item is bought.',
  },
  risk: {
    watch:
      'Most of your paper trail is there, but small vendors leave gaps. Those gaps cost more than they look: in Pakistan, payments to non-ATL suppliers attract double withholding tax (10% versus 5% on goods, FBR TY2027).',
    leaking:
      "One late vendor can miss a term start or an event, and audit season is painful. Keep a backup source for every critical category (the top risk control in Deloitte's 2025 CPO survey, 74%) and refuse purchases without a registered invoice.",
  },
};

export const strongLine = 'Strong. Keep it that way.';

export const flags = {
  pettyCash: 'Petty cash buying is invisible spend by design.',
  noIdea: 'Not knowing your vendor count is the finding.',
};

export const disclaimer =
  'This is a two-minute self-assessment, not an audit. Research figures come from the studies cited and mostly describe large organisations worldwide. They are not a Maximus estimate of what you will save.';

export const institutionTypes = [
  'University',
  'School or school system',
  'Corporate',
  'NGO or development organisation',
  'Hospital or healthcare',
  'Government or public body',
  'Other',
];

export const spendBands = ['Under PKR 2M', 'PKR 2M to 10M', 'PKR 10M to 50M', 'Over PKR 50M', 'Not sure'];

// ---- Scoring (kept beside the data so the rules read in one place) ----

export type AreaStatus = 'Strong' | 'Watch' | 'Leaking';

export function score(answers: Record<string, number>) {
  const leak = questions.reduce((sum, q) => sum + (q.answers[answers[q.id]]?.points ?? 0), 0);
  const health = Math.round(100 * (1 - leak / 24));
  const band = bands.find((b) => health >= b.min)!;
  const areaPoints = Object.fromEntries(
    areas.map((a) => [a.key, questions.filter((q) => q.area === a.key).reduce((s, q) => s + (q.answers[answers[q.id]]?.points ?? 0), 0)]),
  ) as Record<AreaKey, number>;
  const status = (p: number): AreaStatus => (p <= 1 ? 'Strong' : p <= 3 ? 'Watch' : 'Leaking');
  const areaStatus = Object.fromEntries(areas.map((a) => [a.key, status(areaPoints[a.key])])) as Record<AreaKey, AreaStatus>;
  const max = Math.max(...Object.values(areaPoints));
  const allStrong = Object.values(areaStatus).every((s) => s === 'Strong');
  const weakest = band.name === 'Tight ship' && allStrong ? null : tieOrder.find((k) => areaPoints[k] === max)!;
  const flagLines: string[] = [];
  if (answers.q1 === 4) flagLines.push(flags.noIdea);
  if (answers.q2 === 3) flagLines.push(flags.pettyCash);
  const auditFlag = answers.q7 === 2 || answers.q7 === 3;
  return { leak, health, band, areaPoints, areaStatus, weakest, flagLines, auditFlag };
}

export function priority(result: ReturnType<typeof score>, spend: string) {
  const bigSpend = spend === 'PKR 10M to 50M' || spend === 'Over PKR 50M';
  const bad = result.band.name === 'Fragmented' || result.band.name === 'Running on goodwill';
  // Spend is no longer asked on the form; without it, a weak score alone makes the lead hot.
  if (bad && (bigSpend || !spend)) return 'Hot';
  if (result.band.name !== 'Tight ship' || bigSpend) return 'Warm';
  return 'Nurture';
}
