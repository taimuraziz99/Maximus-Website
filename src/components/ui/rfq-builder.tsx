import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Armchair, ArrowLeft, ArrowRight, BookOpen, Check, ChevronUp, ConciergeBell, Gift, PenLine, HardHat, Laptop, Megaphone, Package, Paperclip, Shirt, ShoppingBag, Ticket, X, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { rfqCategories } from '@/data/rfq';

const catIcons: Record<string, LucideIcon> = {
  'printing-publishing': BookOpen,
  'corporate-gifting': Gift,
  'promotional-print-pos': Megaphone,
  'uniforms-apparel': Shirt,
  'office-consumables': PenLine,
  packaging: Package,
  'it-equipment': Laptop,
  'furniture-fit-out': Armchair,
  'hospitality-amenity': ConciergeBell,
  'event-activation': Ticket,
  'bags-accessories': ShoppingBag,
  'safety-ppe': HardHat,
};
// TEMP: ?tiles=a shows the card variant for comparison screenshots.
const tileVariant = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('tiles') === 'a' ? 'a' : 'b';

/**
 * Build an RFQ: one RFQ is about one thing. Step 1 is a single tap on a
 * category and moves straight on. Step 2 asks what exactly is being bought,
 * how many, and takes attachments. Step 3 is timing, step 4 is contact details.
 * A live "Your RFQ" slip writes itself as they go. Submits to Web3Forms.
 * Attachments upload first to /api/rfq-upload (Cloudflare Pages Function + R2).
 * Drafts live in localStorage (files cannot be stored by browsers).
 */

interface Cat {
  slug: string;
  name: string;
}

interface Draft {
  cat: string;
  item: string;
  other: string;
  qty: string;
  freq: '' | 'One-off' | 'Recurring';
  spec: string;
  neededBy: string;
  cities: string[];
  budget: string;
  name: string;
  org: string;
  role: string;
  email: string;
  phone: string;
  notes: string;
  ref: string;
}

const empty: Draft = {
  cat: '',
  item: '',
  other: '',
  qty: '',
  freq: '',
  spec: '',
  neededBy: '',
  cities: [],
  budget: '',
  name: '',
  org: '',
  role: '',
  email: '',
  phone: '',
  notes: '',
  ref: '',
};

const STORAGE = 'mx-rfq-draft-v2';
const OTHER = 'Something else';
const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = 'image/*,.pdf,.xls,.xlsx,.csv,.doc,.docx';
const fileSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const newRef = () => {
  const d = new Date();
  const mmdd = `${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `MX-${mmdd}-${String(Math.floor(1000 + Math.random() * 9000))}`;
};
const todayIso = () => new Date().toISOString().slice(0, 10);

const cityOptions = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Other cities'];
const budgets = ['Under PKR 1M', 'PKR 1M to 5M', 'PKR 5M to 25M', 'Over PKR 25M', 'Not sure yet'];
const steps = ['Category', 'What and how many', 'Timing', 'Your details'];

const field =
  'w-full min-h-[3.125rem] border-[1.5px] border-[#B9AE9A] bg-[#FBF8F2] px-3.5 py-3 text-base text-basalt outline-none focus:border-lapis focus:ring-[3px] focus:ring-[color:var(--mx-lapis-40)]';
const fieldErr = 'border-brick';
const labelCls = 'mb-1.5 block text-[0.9375rem] font-semibold text-basalt';
const chip = (on: boolean) =>
  cn(
    'min-h-[2.75rem] rounded-full border-[1.5px] px-4 py-2 text-[0.9375rem] font-semibold transition-colors',
    on ? 'border-lapis bg-lapis text-limestone' : 'border-[#B9AE9A] bg-[#FBF8F2] text-basalt hover:border-lapis',
  );

type Errors = Partial<Record<'cat' | 'item' | 'name' | 'org' | 'email' | 'phone', string>>;

export function RfqBuilder({ categories, accessKey, redirect, turnaround }: { categories: Cat[]; accessKey: string; redirect: string; turnaround: string }) {
  const [d, setD] = useState<Draft>(empty);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fileNote, setFileNote] = useState('');
  const [sheet, setSheet] = useState(false);
  const honeypot = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const byslug = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c])), [categories]);
  const label = (slug: string) => rfqCategories[slug]?.label ?? byslug[slug]?.name ?? '';
  const itemText = d.item === OTHER ? d.other.trim() || OTHER : d.item;

  // Restore a draft, then apply ?category= preselect (which skips step 1).
  useEffect(() => {
    let next = empty;
    try {
      const saved = localStorage.getItem(STORAGE);
      if (saved) next = { ...empty, ...JSON.parse(saved) };
    } catch {}
    const pre = new URLSearchParams(location.search).get('category');
    if (pre && byslug[pre] && pre !== next.cat) next = { ...next, cat: pre, item: '', other: '' };
    if (!next.ref) next = { ...next, ref: newRef() };
    setD(next);
    if (pre && byslug[pre]) setStep(1);
  }, [byslug]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(d));
    } catch {}
  }, [d]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setD((p) => ({ ...p, [k]: v }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const validate = (s: number): Errors => {
    const e: Errors = {};
    if (s === 0 && !d.cat) e.cat = 'Pick a category.';
    if (s === 1 && !d.item) e.item = 'Pick what you are buying.';
    if (s === 1 && d.item === OTHER && !d.other.trim()) e.item = 'Tell us what you are buying.';
    if (s === 3) {
      if (!d.name.trim()) e.name = 'Please add your name.';
      if (!d.org.trim()) e.org = 'Please add your organisation.';
      if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = 'Please add a valid work email.';
      if (d.phone.replace(/\D/g, '').length < 10) e.phone = 'Please add a phone number.';
    }
    return e;
  };

  const focusFirstError = (e: Errors) => {
    const first = Object.keys(e)[0];
    if (!first) return;
    window.setTimeout(() => document.getElementById(`rfq-${first}`)?.focus(), 30);
  };

  const go = (to: number) => {
    if (to > step) {
      const e = validate(step);
      if (Object.keys(e).length) {
        setErrors(e);
        focusFirstError(e);
        return;
      }
    }
    setErrors({});
    setDir(to > step ? 1 : -1);
    setStep(to);
    document.getElementById('rfq-top')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const pickCategory = (slug: string) => {
    setD((p) => (p.cat === slug ? p : { ...p, cat: slug, item: '', other: '' }));
    setErrors({});
    window.setTimeout(() => {
      setDir(1);
      setStep(1);
      document.getElementById('rfq-top')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }, reduce ? 0 : 180);
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const tooBig = incoming.filter((f) => f.size > MAX_BYTES);
    const ok = incoming.filter((f) => f.size <= MAX_BYTES);
    setFiles([...files, ...ok].slice(0, MAX_FILES));
    const notes = [];
    if (tooBig.length) notes.push(`${tooBig.map((f) => f.name).join(', ')} is over 10 MB.`);
    if (files.length + ok.length > MAX_FILES) notes.push(`Up to ${MAX_FILES} files.`);
    setFileNote(notes.join(' '));
  };

  const upload = async (): Promise<string[]> => {
    if (!files.length) return [];
    const fd = new FormData();
    fd.append('ref', d.ref);
    files.forEach((f) => fd.append('files', f));
    const res = await fetch('/api/rfq-upload', { method: 'POST', body: fd });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !Array.isArray(json.files)) throw new Error('upload');
    return json.files.map((f: { name: string; url: string }) => `${f.name}: ${new URL(f.url, location.origin).href}`);
  };

  const summary = (links: string[]) =>
    [
      'WHAT',
      `Category: ${byslug[d.cat]?.name ?? ''}`,
      `Item: ${itemText}`,
      `Quantity: ${d.qty || 'Not given'}`,
      d.freq ? `Frequency: ${d.freq}` : '',
      d.spec ? `Spec: ${d.spec}` : '',
      '',
      'TIMING AND DELIVERY',
      `Needed by: ${d.neededBy || 'Not given'}`,
      `Delivery cities: ${d.cities.join(', ') || 'Not given'}`,
      `Budget: ${d.budget || 'Not given'}`,
      links.length ? `\nATTACHMENTS\n${links.join('\n')}` : '',
      d.notes ? `\nNOTES\n${d.notes}` : '',
    ]
      .filter((l) => l !== '')
      .join('\n');

  const submit = async () => {
    const e = validate(3);
    if (Object.keys(e).length) {
      setErrors(e);
      focusFirstError(e);
      return;
    }
    setSending(true);
    setSendError('');
    let links: string[] = [];
    try {
      links = await upload();
    } catch {
      setSending(false);
      setSendError(`Your files did not upload. Remove them and send the RFQ, then email them to hello@maximuspk.com quoting ${d.ref}.`);
      return;
    }
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `RFQ ${d.ref} from ${d.org}: ${itemText} (${label(d.cat)})`,
          from_name: 'Maximus RFQ builder',
          botcheck: honeypot.current?.checked ?? false,
          name: d.name,
          organisation: d.org,
          role: d.role,
          email: d.email,
          phone: d.phone,
          category: byslug[d.cat]?.name,
          item: itemText,
          rfq_reference: d.ref,
          message: summary(links),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message || 'Send failed');
      localStorage.removeItem(STORAGE);
      location.href = `${redirect}?ref=${encodeURIComponent(d.ref)}`;
    } catch {
      setSending(false);
      setSendError('That did not send. Please try again, or email hello@maximuspk.com.');
    }
  };

  const filled = [!!d.cat, !!d.item, !!(d.neededBy || d.cities.length), !!(d.name && d.email && d.phone)].filter(Boolean).length;

  const variants = {
    enter: (dr: number) => ({ x: reduce ? 0 : dr * 40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dr: number) => ({ x: reduce ? 0 : dr * -40, opacity: 0 }),
  };

  const errText = (k: keyof Errors) =>
    errors[k] ? (
      <span id={`rfq-${k}-err`} className="mt-1.5 block text-sm font-semibold text-brick">
        {errors[k]}
      </span>
    ) : null;

  return (
    <div id="rfq-top" className="grid scroll-mt-24 gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
      <div>
        {/* Honeypot for bots: humans never see or tick this. */}
        <input ref={honeypot} type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

        {/* Step rail */}
        <ol className="m-0 mb-4 sm:mb-6 grid list-none grid-cols-4 gap-2 p-0" aria-label="Steps">
          {steps.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => (i < step ? go(i) : undefined)}
                aria-current={i === step ? 'step' : undefined}
                aria-label={`Step ${i + 1} of 4: ${s}${i < step ? ', done' : ''}`}
                className={cn('block min-h-[2.75rem] w-full border-0 bg-transparent p-0 pt-2 text-left', i < step ? 'cursor-pointer' : 'cursor-default')}
              >
                <span className={cn('block h-1.5 w-full', i <= step ? 'bg-terracotta' : 'bg-[color:var(--color-line)]')} />
                <span className={cn('mt-2 hidden text-sm font-semibold sm:block', i === step ? 'text-lapis' : 'text-[color:var(--color-text-muted)]')}>
                  {i + 1}. {s}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className={cn("mb-2 text-sm font-extrabold uppercase tracking-[0.12em] text-brick sm:hidden", step === 0 && "sr-only")}>
          Step {step + 1} of 4: {steps[step]}
        </p>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={step} custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.22 }}>
            {step === 0 && (
              <fieldset className="m-0 border-0 p-0">
                <legend className="sr-only">Pick a category</legend>
                {tileVariant === 'a' ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3" id="rfq-cat" tabIndex={-1}>
                    {categories.map((c) => {
                      const on = d.cat === c.slug;
                      const Icon = catIcons[c.slug] ?? Package;
                      return (
                        <button
                          key={c.slug}
                          type="button"
                          aria-pressed={on}
                          onClick={() => pickCategory(c.slug)}
                          className={cn(
                            'group flex flex-col items-center gap-1.5 rounded-lg border px-2 pb-2.5 pt-2.5 text-center transition-colors sm:gap-2 sm:pb-3 sm:pt-4',
                            on ? 'border-lapis bg-lapis' : 'border-[#D9D0BF] bg-[#FBF8F2] hover:border-lapis hover:bg-white',
                          )}
                        >
                          <span className={cn('grid h-10 w-9 place-items-center rounded-t-full pt-1 transition-colors sm:h-12 sm:w-11', on ? 'bg-terracotta text-limestone' : 'bg-[#E8EDF9] text-lapis group-hover:bg-lapis group-hover:text-limestone')}>
                            <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" strokeWidth={1.75} aria-hidden="true" />
                          </span>
                          <span className={cn('text-[0.8125rem] font-bold leading-tight sm:text-[0.9375rem]', on ? 'text-limestone' : 'text-basalt')}>{label(c.slug)}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-6 sm:gap-x-3" id="rfq-cat" tabIndex={-1}>
                    {categories.map((c) => {
                      const on = d.cat === c.slug;
                      const Icon = catIcons[c.slug] ?? Package;
                      return (
                        <button
                          key={c.slug}
                          type="button"
                          aria-pressed={on}
                          onClick={() => pickCategory(c.slug)}
                          className="group relative flex flex-col items-center border-0 bg-transparent p-0 text-center"
                        >
                          <span
                            className={cn(
                              'relative grid aspect-square sm:aspect-[5/6] w-full place-items-center rounded-t-full border transition-colors',
                              on ? 'border-lapis bg-lapis text-limestone' : 'border-[#D9D0BF] bg-[#FBF8F2] text-lapis group-hover:border-lapis group-hover:bg-[#E8EDF9]',
                            )}
                          >
                            <span className={cn('absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity', on ? 'bg-terracotta opacity-100' : 'bg-terracotta opacity-0 group-hover:opacity-100')} aria-hidden="true" />
                            <Icon className="mt-2 h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.6} aria-hidden="true" />
                          </span>
                          <span className={cn('mt-1.5 text-[0.75rem] font-bold leading-tight sm:text-sm', on ? 'text-lapis' : 'text-basalt')}>{label(c.slug)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {errText('cat')}
                <p className="m-0 mt-3 text-sm text-[color:var(--color-text-muted)]">One RFQ per item. Tap a category to continue.</p>
              </fieldset>
            )}

            {step === 1 && (
              <div className="grid gap-6">
                <fieldset className="m-0 border-0 p-0">
                  <legend className="mb-1 text-[clamp(1.375rem,2.4vw,1.75rem)] font-extrabold tracking-tight text-lapis">
                    What exactly are you buying?
                  </legend>
                  <p className="mb-4 mt-0 text-[color:var(--color-text-muted)]">
                    {label(d.cat)}.{' '}
                    <button type="button" onClick={() => go(0)} className="border-0 bg-transparent p-0 font-bold text-lapis underline underline-offset-2">
                      Change
                    </button>
                  </p>
                  <div className="flex flex-wrap gap-2" id="rfq-item" tabIndex={-1} aria-describedby={errors.item ? 'rfq-item-err' : undefined}>
                    {[...(rfqCategories[d.cat]?.buy ?? []), OTHER].map((it) => (
                      <button key={it} type="button" aria-pressed={d.item === it} onClick={() => set('item', it)} className={chip(d.item === it)}>
                        {it}
                      </button>
                    ))}
                  </div>
                  {d.item === OTHER && (
                    <label className="mt-3 block">
                      <span className="sr-only">What are you buying?</span>
                      <input className={field} value={d.other} onChange={(e) => set('other', e.target.value)} placeholder="e.g. branded lanyards" autoFocus />
                    </label>
                  )}
                  {errText('item')}
                </fieldset>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelCls}>Approximate quantity</span>
                    <input className={field} value={d.qty} onChange={(e) => set('qty', e.target.value)} placeholder="e.g. 5,000 units, 40 staff" />
                  </label>
                  <div>
                    <span className={labelCls}>One-off or recurring?</span>
                    <div className="flex gap-2">
                      {(['One-off', 'Recurring'] as const).map((f) => (
                        <button key={f} type="button" aria-pressed={d.freq === f} onClick={() => set('freq', d.freq === f ? '' : f)} className={cn(chip(d.freq === f), 'min-h-[3.125rem] flex-1')}>
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="block sm:col-span-2">
                    <span className={labelCls}>Spec, branding or notes</span>
                    <textarea className={cn(field, 'min-h-[5.5rem] resize-y')} value={d.spec} onChange={(e) => set('spec', e.target.value)} placeholder="Sizes, materials, colours, logo placement, reference products" />
                  </label>
                </div>

                <div>
                  <span className={labelCls}>Attachments</span>
                  <label
                    className="flex cursor-pointer flex-col items-start gap-1 border-[1.5px] border-dashed border-[#B9AE9A] bg-[#FBF8F2] p-5 hover:border-lapis focus-within:border-lapis focus-within:ring-[3px] focus-within:ring-[color:var(--mx-lapis-40)]"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      addFiles(e.dataTransfer.files);
                    }}
                  >
                    <span className="flex items-center gap-2 font-semibold text-lapis">
                      <Paperclip className="h-5 w-5" aria-hidden="true" /> Add a file or photo
                    </span>
                    <span className="text-sm text-[color:var(--color-text-muted)]">
                      Spec sheets, BOQs, artwork or a photo of a sample. Images, PDF, Excel or Word, up to 10 MB each, {MAX_FILES} files.
                    </span>
                    <input
                      type="file"
                      multiple
                      accept={ACCEPT}
                      className="sr-only"
                      onChange={(e) => {
                        addFiles(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {fileNote && <p className="mt-2 text-sm font-semibold text-brick">{fileNote}</p>}
                  {files.length > 0 && (
                    <ul className="m-0 mt-3 grid list-none gap-2 p-0">
                      {files.map((f, i) => (
                        <li key={f.name + i} className="flex items-center justify-between gap-3 border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3.5 py-2.5">
                          <span className="min-w-0 truncate text-[0.9375rem] font-semibold text-basalt">{f.name}</span>
                          <span className="flex shrink-0 items-center gap-3 text-sm text-[color:var(--color-text-muted)]">
                            {fileSize(f.size)}
                            <button
                              type="button"
                              onClick={() => setFiles(files.filter((_, j) => j !== i))}
                              className="flex h-9 w-9 items-center justify-center rounded-full border-0 bg-transparent text-basalt hover:bg-[color:var(--color-line)]"
                              aria-label={`Remove ${f.name}`}
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-6">
                <div>
                  <h2 className="mb-1 text-[clamp(1.375rem,2.4vw,1.75rem)]">When and where?</h2>
                  <p className="m-0 text-[color:var(--color-text-muted)]">Rough is fine. This drives the production plan.</p>
                </div>
                <label className="block sm:max-w-xs">
                  <span className={labelCls}>Needed by</span>
                  <input type="date" min={todayIso()} className={field} value={d.neededBy} onChange={(e) => set('neededBy', e.target.value)} />
                </label>
                <fieldset className="m-0 border-0 p-0">
                  <legend className={labelCls}>Delivery cities</legend>
                  <div className="flex flex-wrap gap-2">
                    {cityOptions.map((c) => (
                      <button key={c} type="button" aria-pressed={d.cities.includes(c)} onClick={() => set('cities', toggle(d.cities, c))} className={chip(d.cities.includes(c))}>
                        {c}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="m-0 border-0 p-0">
                  <legend className={labelCls}>Approximate budget</legend>
                  <div className="flex flex-wrap gap-2">
                    {budgets.map((b) => (
                      <button key={b} type="button" aria-pressed={d.budget === b} onClick={() => set('budget', d.budget === b ? '' : b)} className={chip(d.budget === b)}>
                        {b}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-4">
                <div>
                  <h2 className="mb-1 text-[clamp(1.375rem,2.4vw,1.75rem)]">Where should we send the quote?</h2>
                  <p className="m-0 text-[color:var(--color-text-muted)]">The founder reads every RFQ. Expect a reply within {turnaround}.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelCls}>Full name *</span>
                    <input id="rfq-name" aria-invalid={!!errors.name} className={cn(field, errors.name && fieldErr)} autoComplete="name" value={d.name} onChange={(e) => set('name', e.target.value)} />
                    {errText('name')}
                  </label>
                  <label className="block">
                    <span className={labelCls}>Organisation *</span>
                    <input id="rfq-org" aria-invalid={!!errors.org} className={cn(field, errors.org && fieldErr)} autoComplete="organization" value={d.org} onChange={(e) => set('org', e.target.value)} />
                    {errText('org')}
                  </label>
                  <label className="block">
                    <span className={labelCls}>Role</span>
                    <input className={field} autoComplete="organization-title" value={d.role} onChange={(e) => set('role', e.target.value)} />
                  </label>
                  <label className="block">
                    <span className={labelCls}>Work email *</span>
                    <input id="rfq-email" type="email" aria-invalid={!!errors.email} className={cn(field, errors.email && fieldErr)} autoComplete="email" value={d.email} onChange={(e) => set('email', e.target.value)} />
                    {errText('email')}
                  </label>
                  <label className="block">
                    <span className={labelCls}>Phone *</span>
                    <input id="rfq-phone" type="tel" inputMode="tel" aria-invalid={!!errors.phone} className={cn(field, errors.phone && fieldErr)} autoComplete="tel" value={d.phone} onChange={(e) => set('phone', e.target.value)} placeholder="03xx xxxxxxx" />
                    {errText('phone')}
                  </label>
                  <label className="block sm:col-span-2">
                    <span className={labelCls}>Anything else?</span>
                    <textarea className={cn(field, 'min-h-[5rem] resize-y')} value={d.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Anything we should know before we quote." />
                  </label>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <p role="alert" className={cn('mt-5 font-semibold text-brick', !sendError && 'hidden')}>
          {sendError}
        </p>

        {step > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn--ghost" onClick={() => go(step - 1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
            </button>
            {step < 3 ? (
              <button type="button" className="btn btn--primary" onClick={() => go(step + 1)}>
                Next: {steps[step + 1]} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="btn btn--primary" onClick={submit} disabled={sending}>
                {sending ? 'Sending...' : 'Send my RFQ'} {!sending && <Check className="h-5 w-5" aria-hidden="true" />}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Live RFQ slip: sticky beside the form on desktop, a bottom bar that opens a sheet on mobile. */}
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start" aria-label="Your RFQ so far">
        <Slip d={d} catLabel={label(d.cat)} itemText={d.item ? itemText : ''} files={files} step={step} filled={filled} reduce={reduce} />
        <p className="mt-3 text-center text-xs text-[color:var(--color-text-muted)]">Your draft is saved on this device until you send it.</p>
      </aside>

      {step > 0 && (<div className="lg:hidden">
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-0 border-t border-[color:var(--color-line)] bg-limestone px-5 py-4 text-left shadow-[0_-8px_24px_rgba(28,30,34,0.08)]"
          aria-haspopup="dialog"
        >
          <span>
            <span className="block text-xs font-extrabold uppercase tracking-[0.14em] text-brick">Your RFQ {d.ref}</span>
            <span className="block font-semibold text-basalt">
              {d.cat ? [label(d.cat), d.item ? itemText : ''].filter(Boolean).join(': ') : 'Nothing added yet'}
              {files.length > 0 && `, ${files.length} ${files.length === 1 ? 'file' : 'files'}`}
            </span>
          </span>
          <span className="flex items-center gap-1 font-bold text-lapis">
            View <ChevronUp className="h-5 w-5" aria-hidden="true" />
          </span>
        </button>
        <AnimatePresence>
          {sheet && (
            <motion.div
              className="fixed inset-0 z-[60] flex items-end bg-[rgba(28,30,34,0.45)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheet(false)}
              role="dialog"
              aria-modal="true"
              aria-label="Your RFQ so far"
            >
              <motion.div
                className="max-h-[85vh] w-full overflow-y-auto bg-limestone px-4 pb-6 pt-3"
                initial={reduce ? false : { y: '100%' }}
                animate={{ y: 0 }}
                exit={reduce ? undefined : { y: '100%' }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex justify-end">
                  <button type="button" onClick={() => setSheet(false)} className="flex h-11 w-11 items-center justify-center rounded-full border-0 bg-transparent text-basalt" aria-label="Close">
                    <X className="h-6 w-6" aria-hidden="true" />
                  </button>
                </div>
                <Slip d={d} catLabel={label(d.cat)} itemText={d.item ? itemText : ''} files={files} step={step} filled={filled} reduce={reduce} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>)}
    </div>
  );
}

function Slip({
  d,
  catLabel,
  itemText,
  files,
  step,
  filled,
  reduce,
}: {
  d: Draft;
  catLabel: string;
  itemText: string;
  files: File[];
  step: number;
  filled: number;
  reduce: boolean | null;
}) {
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const muted = 'text-[color:var(--color-text-muted)]';
  const rule = 'border-0 border-t border-dashed border-[#C9BEA9]';
  const row = (lbl: string, value: string) => (
    <div className="flex items-baseline justify-between gap-4 py-1">
      <dt className={cn('text-sm', muted)}>{lbl}</dt>
      <dd className={cn('m-0 text-right text-sm font-semibold', value ? 'text-basalt' : muted)}>{value || 'Not set'}</dd>
    </div>
  );

  return (
    <div className="relative">
      <div className="relative mx-auto -mb-px h-14 w-24">
        <div className="absolute inset-0 overflow-hidden rounded-t-full bg-[color:var(--mx-arch-shade)]">
          <motion.div
            className="absolute inset-x-0 bottom-0 bg-lapis"
            initial={false}
            animate={{ height: `${(filled / 4) * 100}%` }}
            transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 80, damping: 20 }}
          />
        </div>
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ y: filled === 4 ? 0 : -16, opacity: filled === 4 ? 1 : 0 }}
          className="absolute -top-3 left-1/2 -ml-3.5 h-5 w-7 bg-terracotta [clip-path:polygon(0_0,100%_0,82%_100%,18%_100%)]"
        />
      </div>
      <div
        className="border border-[color:var(--color-line)] bg-[#FBF8F2] px-6 pb-8 pt-6 shadow-[0_12px_32px_rgba(28,30,34,0.08)]"
        style={{
          WebkitMaskImage: 'radial-gradient(circle at 8px bottom, transparent 6px, #000 6.5px)',
          WebkitMaskSize: '16px 100%',
          maskImage: 'radial-gradient(circle at 8px bottom, transparent 6px, #000 6.5px)',
          maskSize: '16px 100%',
        }}
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-brick">Request for quotation</span>
          <span className={cn('text-xs font-semibold', muted)}>{today}</span>
        </div>
        <p className="m-0 mt-1 text-sm font-semibold text-lapis">Ref {d.ref || 'MX-0000-0000'}</p>

        <div className={cn('mt-4 pt-4', rule)}>
          <span className={cn('block text-xs font-semibold uppercase tracking-[0.12em]', muted)}>Prepared for</span>
          <span className={cn('mt-0.5 block text-xl font-extrabold tracking-tight', d.org ? 'text-basalt' : muted)}>{d.org || 'Added in step 4'}</span>
        </div>

        <div className={cn('mt-4 pt-3', rule)}>
          {d.cat ? (
            <div className="flex items-baseline gap-3 py-2">
              <span className="w-6 shrink-0 text-sm font-bold text-brick">01</span>
              <span className="min-w-0 flex-1">
                <span className={cn('block font-semibold', itemText ? 'text-basalt' : muted)}>{itemText || 'Item in step 2'}</span>
                <span className={cn('block truncate text-xs', muted)}>{[catLabel, d.freq, d.spec].filter(Boolean).join(', ')}</span>
              </span>
              <span className={cn('shrink-0 text-right text-sm font-semibold', d.qty ? 'text-basalt' : muted)}>{d.qty || 'Qty tbc'}</span>
            </div>
          ) : (
            <p className={cn('m-0 py-2 text-sm', muted)}>01&nbsp;&nbsp;Pick a category to start</p>
          )}
        </div>

        <dl className={cn('m-0 mt-3 pt-3', rule)}>
          {row('Needed by', d.neededBy ? new Date(d.neededBy + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')}
          {row('Delivering to', d.cities.join(', '))}
          {row('Budget', d.budget)}
          {row('Attachments', files.length ? `${files.length} ${files.length === 1 ? 'file' : 'files'}` : '')}
        </dl>

        <div className={cn('mt-3 pt-4', rule)}>
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-basalt">Step {step + 1} of 4</span>
            <span className={muted}>One PO, one invoice</span>
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cn('h-1', i < filled ? 'bg-lapis' : 'bg-[color:var(--color-line)]')} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
