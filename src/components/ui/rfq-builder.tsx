import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, ChevronUp, Paperclip, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Build an RFQ: the real quote request, as a four-step builder with a live
 * "Your RFQ" slip that writes itself like a receipt as the buyer fills it in.
 * Submits to Web3Forms. Attachments upload first to /api/rfq-upload (a
 * Cloudflare Pages Function backed by R2, see functions/), and their links go
 * in the RFQ email. Drafts are kept in localStorage so a half-built RFQ
 * survives a reload (files are not, browsers cannot store them).
 */

interface Cat {
  slug: string;
  name: string;
  short: string;
}

interface Line {
  qty: string;
  spec: string;
  freq: '' | 'One-off' | 'Recurring';
}

interface Draft {
  cats: string[];
  lines: Record<string, Line>;
  neededBy: string;
  cities: string[];
  locations: string;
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
  cats: [],
  lines: {},
  neededBy: '',
  cities: [],
  locations: '',
  budget: '',
  name: '',
  org: '',
  role: '',
  email: '',
  phone: '',
  notes: '',
  ref: '',
};

const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = 'image/*,.pdf,.xls,.xlsx,.csv,.doc,.docx';
const fileSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const newRef = () => `MX-${String(Math.floor(1000 + Math.random() * 9000))}`;

const STORAGE = 'mx-rfq-draft-v1';
const cityOptions = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Other cities'];
const budgets = ['Under PKR 1M', 'PKR 1M to 5M', 'PKR 5M to 25M', 'Over PKR 25M', 'Not sure yet'];
const steps = ['What you need', 'Quantities and specs', 'Timing and delivery', 'Your details'];

const field =
  'w-full min-h-[3.125rem] border-[1.5px] border-[#B9AE9A] bg-[#FBF8F2] px-3.5 py-3 text-base text-basalt outline-none focus:border-lapis focus:ring-[3px] focus:ring-[color:var(--mx-lapis-40)]';
const labelCls = 'mb-1.5 block text-[0.9375rem] font-semibold text-basalt';

export function RfqBuilder({ categories, accessKey, redirect, turnaround }: { categories: Cat[]; accessKey: string; redirect: string; turnaround: string }) {
  const [d, setD] = useState<Draft>(empty);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fileNote, setFileNote] = useState('');
  const [sheet, setSheet] = useState(false);
  const reduce = useReducedMotion();
  const byslug = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c])), [categories]);

  // Restore a draft, then apply ?category= preselect.
  useEffect(() => {
    let next = empty;
    try {
      const saved = localStorage.getItem(STORAGE);
      if (saved) next = { ...empty, ...JSON.parse(saved) };
    } catch {}
    const pre = new URLSearchParams(location.search).get('category');
    if (pre && byslug[pre] && !next.cats.includes(pre)) next = { ...next, cats: [...next.cats, pre] };
    if (!next.ref) next = { ...next, ref: newRef() };
    setD(next);
  }, [byslug]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(d));
    } catch {}
  }, [d]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const line = (slug: string): Line => d.lines[slug] ?? { qty: '', spec: '', freq: '' };
  const setLine = (slug: string, patch: Partial<Line>) => setD((p) => ({ ...p, lines: { ...p.lines, [slug]: { ...line(slug), ...patch } } }));

  const validate = (s: number) => {
    if (s === 0 && d.cats.length === 0) return 'Pick at least one category.';
    if (s === 3) {
      if (!d.name.trim()) return 'Please add your name.';
      if (!d.org.trim()) return 'Please add your organisation.';
      if (!/^\S+@\S+\.\S+$/.test(d.email)) return 'Please add a valid work email.';
      if (d.phone.replace(/\D/g, '').length < 10) return 'Please add a phone or WhatsApp number.';
    }
    return '';
  };

  const go = (to: number) => {
    if (to > step) {
      const e = validate(step);
      if (e) return setError(e);
    }
    setError('');
    setDir(to > step ? 1 : -1);
    setStep(to);
    document.getElementById('rfq-top')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const tooBig = incoming.filter((f) => f.size > MAX_BYTES);
    const ok = incoming.filter((f) => f.size <= MAX_BYTES);
    const merged = [...files, ...ok].slice(0, MAX_FILES);
    setFiles(merged);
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

  const summary = (links: string[]) => {
    const parts = d.cats.map((s) => {
      const l = line(s);
      return `- ${byslug[s]?.name}${l.qty ? `\n  Quantity: ${l.qty}` : ''}${l.freq ? `\n  ${l.freq}` : ''}${l.spec ? `\n  Spec: ${l.spec}` : ''}`;
    });
    return [
      'ITEMS',
      ...parts,
      '',
      'TIMING AND DELIVERY',
      `Needed by: ${d.neededBy || 'Not given'}`,
      `Delivery cities: ${d.cities.join(', ') || 'Not given'}`,
      `Number of delivery locations: ${d.locations || 'Not given'}`,
      `Budget: ${d.budget || 'Not given'}`,
      links.length ? `\nATTACHMENTS\n${links.join('\n')}` : '',
      d.notes ? `\nNOTES\n${d.notes}` : '',
    ].join('\n');
  };

  const submit = async () => {
    const e = validate(3);
    if (e) return setError(e);
    setSending(true);
    setError('');
    let links: string[] = [];
    try {
      links = await upload();
    } catch {
      setSending(false);
      setError(`Your files did not upload. Remove them and send the RFQ, then email them to hello@maximuspk.com quoting ${d.ref}.`);
      return;
    }
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `RFQ ${d.ref} from ${d.org}: ${d.cats.map((s) => byslug[s]?.name).join(', ')}`,
          from_name: 'Maximus RFQ builder',
          name: d.name,
          organisation: d.org,
          role: d.role,
          email: d.email,
          phone: d.phone,
          categories: d.cats.map((s) => byslug[s]?.name).join(', '),
          rfq_reference: d.ref,
          message: summary(links),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message || 'Send failed');
      localStorage.removeItem(STORAGE);
      location.href = redirect;
    } catch {
      setSending(false);
      setError('That did not send. Please try again, or email hello@maximuspk.com.');
    }
  };

  const progress = [d.cats.length > 0, d.cats.some((s) => line(s).qty), !!(d.neededBy || d.cities.length), !!(d.name && d.email && d.phone)];
  const filled = progress.filter(Boolean).length;

  const variants = {
    enter: (dr: number) => ({ x: reduce ? 0 : dr * 40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dr: number) => ({ x: reduce ? 0 : dr * -40, opacity: 0 }),
  };

  return (
    <div id="rfq-top" className="grid scroll-mt-6 gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
      <div>
        {/* Step rail */}
        <ol className="m-0 mb-8 grid list-none grid-cols-4 gap-2 p-0" aria-label="Steps">
          {steps.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => (i < step ? go(i) : undefined)}
                aria-current={i === step ? 'step' : undefined}
                className={cn('w-full border-0 bg-transparent p-0 text-left', i < step ? 'cursor-pointer' : 'cursor-default')}
              >
                <span className={cn('block h-1.5 w-full', i <= step ? 'bg-terracotta' : 'bg-[color:var(--color-line)]')} />
                <span className={cn('mt-2 hidden text-sm font-semibold sm:block', i === step ? 'text-lapis' : 'text-[color:var(--color-text-muted)]')}>
                  {i + 1}. {s}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mb-2 text-sm font-extrabold uppercase tracking-[0.12em] text-brick sm:hidden">
          Step {step + 1} of 4: {steps[step]}
        </p>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={step} custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
            {step === 0 && (
              <fieldset className="m-0 border-0 p-0">
                <legend className="mb-2 text-[clamp(1.5rem,2.6vw,2rem)] font-extrabold tracking-tight text-lapis">What do you need?</legend>
                <p className="mb-6 text-[color:var(--color-text-muted)]">Pick every category on your list. One RFQ covers all of them.</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {categories.map((c) => {
                    const on = d.cats.includes(c.slug);
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set('cats', toggle(d.cats, c.slug))}
                        className={cn(
                          'relative flex aspect-[5/4] flex-col justify-end rounded-t-full border-[1.5px] p-3.5 pt-8 text-left transition-colors sm:aspect-[3/4] sm:p-4 sm:pt-10',
                          on ? 'border-lapis bg-lapis text-limestone' : 'border-[#B9AE9A] bg-[#FBF8F2] text-basalt hover:border-lapis',
                        )}
                      >
                        <span
                          className={cn(
                            'absolute left-1/2 top-3 -ml-3 h-4 w-6 [clip-path:polygon(0_0,100%_0,82%_100%,18%_100%)] transition-opacity',
                            on ? 'bg-terracotta opacity-100' : 'opacity-0',
                          )}
                        />
                        <span className={cn('text-[0.875rem] font-extrabold leading-tight sm:text-[0.95rem]', on ? 'text-limestone' : 'text-lapis')}>{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {step === 1 && (
              <div>
                <h2 className="mb-2 text-[clamp(1.5rem,2.6vw,2rem)]">Quantities and specs</h2>
                <p className="mb-6 text-[color:var(--color-text-muted)]">Rough numbers are fine. We will help shape the spec with you.</p>
                <div className="grid gap-4">
                  {d.cats.map((s) => {
                    const l = line(s);
                    return (
                      <div key={s} className="border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-5">
                        <h3 className="mb-4 text-lg">{byslug[s]?.name}</h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <label className="block">
                            <span className={labelCls}>Approximate quantity</span>
                            <input className={field} value={l.qty} onChange={(e) => setLine(s, { qty: e.target.value })} placeholder="e.g. 5,000 units, 40 staff" />
                          </label>
                          <div>
                            <span className={labelCls}>One-off or recurring?</span>
                            <div className="flex gap-2">
                              {(['One-off', 'Recurring'] as const).map((f) => (
                                <button
                                  key={f}
                                  type="button"
                                  aria-pressed={l.freq === f}
                                  onClick={() => setLine(s, { freq: l.freq === f ? '' : f })}
                                  className={cn(
                                    'min-h-[3.125rem] flex-1 rounded-full border-[1.5px] px-4 text-[0.9375rem] font-semibold',
                                    l.freq === f ? 'border-lapis bg-lapis text-limestone' : 'border-[#B9AE9A] bg-[#FBF8F2] text-basalt',
                                  )}
                                >
                                  {f}
                                </button>
                              ))}
                            </div>
                          </div>
                          <label className="block sm:col-span-2">
                            <span className={labelCls}>Spec, branding or notes</span>
                            <textarea className={cn(field, 'min-h-[6rem] resize-y')} value={l.spec} onChange={(e) => setLine(s, { spec: e.target.value })} placeholder="Sizes, materials, colours, logo placement, reference products" />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6">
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
                              className="flex h-8 w-8 items-center justify-center rounded-full border-0 bg-transparent text-basalt hover:bg-[color:var(--color-line)]"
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
                  <h2 className="mb-2 text-[clamp(1.5rem,2.6vw,2rem)]">Timing and delivery</h2>
                  <p className="m-0 text-[color:var(--color-text-muted)]">Where it goes and by when. This is what drives our production plan.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelCls}>Needed by</span>
                    <input type="date" className={field} value={d.neededBy} onChange={(e) => set('neededBy', e.target.value)} />
                  </label>
                  <label className="block">
                    <span className={labelCls}>Number of delivery locations</span>
                    <input inputMode="numeric" className={field} value={d.locations} onChange={(e) => set('locations', e.target.value)} placeholder="e.g. 1, or 35 campuses" />
                  </label>
                </div>
                <fieldset className="m-0 border-0 p-0">
                  <legend className={labelCls}>Delivery cities</legend>
                  <div className="flex flex-wrap gap-2">
                    {cityOptions.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={d.cities.includes(c)}
                        onClick={() => set('cities', toggle(d.cities, c))}
                        className={cn(
                          'rounded-full border-[1.5px] px-4 py-2 text-[0.9375rem] font-semibold',
                          d.cities.includes(c) ? 'border-lapis bg-lapis text-limestone' : 'border-[#B9AE9A] bg-[#FBF8F2] text-basalt',
                        )}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="m-0 border-0 p-0">
                  <legend className={labelCls}>Approximate budget</legend>
                  <div className="flex flex-wrap gap-2">
                    {budgets.map((b) => (
                      <button
                        key={b}
                        type="button"
                        aria-pressed={d.budget === b}
                        onClick={() => set('budget', d.budget === b ? '' : b)}
                        className={cn(
                          'rounded-full border-[1.5px] px-4 py-2 text-[0.9375rem] font-semibold',
                          d.budget === b ? 'border-lapis bg-lapis text-limestone' : 'border-[#B9AE9A] bg-[#FBF8F2] text-basalt',
                        )}
                      >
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
                  <h2 className="mb-2 text-[clamp(1.5rem,2.6vw,2rem)]">Where should we send the quote?</h2>
                  <p className="m-0 text-[color:var(--color-text-muted)]">The founder reads every RFQ. Expect a reply within {turnaround}.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelCls}>Full name *</span>
                    <input className={field} autoComplete="name" value={d.name} onChange={(e) => set('name', e.target.value)} />
                  </label>
                  <label className="block">
                    <span className={labelCls}>Organisation *</span>
                    <input className={field} autoComplete="organization" value={d.org} onChange={(e) => set('org', e.target.value)} />
                  </label>
                  <label className="block">
                    <span className={labelCls}>Role</span>
                    <input className={field} autoComplete="organization-title" value={d.role} onChange={(e) => set('role', e.target.value)} />
                  </label>
                  <label className="block">
                    <span className={labelCls}>Work email *</span>
                    <input type="email" className={field} autoComplete="email" value={d.email} onChange={(e) => set('email', e.target.value)} />
                  </label>
                  <label className="block">
                    <span className={labelCls}>Phone or WhatsApp *</span>
                    <input type="tel" inputMode="tel" className={field} autoComplete="tel" value={d.phone} onChange={(e) => set('phone', e.target.value)} placeholder="03xx xxxxxxx" />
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

        <p role="alert" className={cn('mt-5 font-semibold text-brick', !error && 'hidden')}>
          {error}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {step > 0 && (
            <button type="button" className="btn btn--ghost" onClick={() => go(step - 1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
            </button>
          )}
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
      </div>

      {/* Live RFQ slip: sticky beside the form on desktop, a bottom bar that opens a sheet on mobile. */}
      <aside className="hidden lg:sticky lg:top-8 lg:block lg:self-start" aria-label="Your RFQ so far">
        <Slip d={d} byslug={byslug} files={files} step={step} filled={filled} reduce={reduce} />
        <p className="mt-3 text-center text-xs text-[color:var(--color-text-muted)]">Your draft is saved on this device until you send it.</p>
      </aside>

      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-0 border-t border-[color:var(--color-line)] bg-limestone px-5 py-4 text-left shadow-[0_-8px_24px_rgba(28,30,34,0.08)]"
          aria-haspopup="dialog"
        >
          <span>
            <span className="block text-xs font-extrabold uppercase tracking-[0.14em] text-brick">Your RFQ {d.ref}</span>
            <span className="block font-semibold text-basalt">
              {d.cats.length === 0 ? 'Nothing added yet' : `${d.cats.length} ${d.cats.length === 1 ? 'item' : 'items'}`}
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
              className="fixed inset-0 z-50 flex items-end bg-[rgba(28,30,34,0.45)]"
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
                <Slip d={d} byslug={byslug} files={files} step={step} filled={filled} reduce={reduce} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Slip({
  d,
  byslug,
  files,
  step,
  filled,
  reduce,
}: {
  d: Draft;
  byslug: Record<string, Cat>;
  files: File[];
  step: number;
  filled: number;
  reduce: boolean | null;
}) {
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const muted = 'text-[color:var(--color-text-muted)]';
  const rule = 'border-0 border-t border-dashed border-[#C9BEA9]';
  const line = (s: string) => d.lines[s] ?? { qty: '', spec: '', freq: '' };
  const row = (label: string, value: string) => (
    <div className="flex items-baseline justify-between gap-4 py-1">
      <dt className={cn('text-sm', muted)}>{label}</dt>
      <dd className={cn('m-0 text-right text-sm font-semibold', value ? 'text-basalt' : muted)}>{value || 'Not set'}</dd>
    </div>
  );

  return (
    <div className="relative">
      {/* Arch crest: fills as the RFQ completes, keystone drops in at the end. */}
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
          WebkitMaskPosition: '0 0',
          maskImage: 'radial-gradient(circle at 8px bottom, transparent 6px, #000 6.5px)',
          maskSize: '16px 100%',
        }}
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-brick">Request for quotation</span>
          <span className={cn('text-xs font-semibold', muted)}>{today}</span>
        </div>
        <p className="m-0 mt-1 text-sm font-semibold text-lapis">Ref {d.ref || 'MX-0000'}</p>

        <div className={cn('mt-4 pt-4', rule)}>
          <span className={cn('block text-xs font-semibold uppercase tracking-[0.12em]', muted)}>Prepared for</span>
          <span className={cn('mt-0.5 block text-xl font-extrabold tracking-tight', d.org ? 'text-basalt' : muted)}>{d.org || 'Added in step 4'}</span>
        </div>

        <ol className={cn('m-0 mt-4 grid list-none gap-0 p-0 pt-3', rule)}>
          {d.cats.length === 0 && (
            <li className={cn('py-2 text-sm', muted)}>01&nbsp;&nbsp;Pick a category to start</li>
          )}
          <AnimatePresence initial={false}>
            {d.cats.map((s, i) => {
              const l = line(s);
              return (
                <motion.li
                  key={s}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={reduce ? undefined : { opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-baseline gap-3 py-2">
                    <span className="w-6 shrink-0 text-sm font-bold text-brick">{String(i + 1).padStart(2, '0')}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-basalt">{byslug[s]?.name}</span>
                      {(l.freq || l.spec) && (
                        <span className={cn('block truncate text-xs', muted)}>{[l.freq, l.spec].filter(Boolean).join(', ')}</span>
                      )}
                    </span>
                    <span className={cn('shrink-0 text-right text-sm font-semibold', l.qty ? 'text-basalt' : muted)}>{l.qty || 'Qty tbc'}</span>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>

        <dl className={cn('m-0 mt-3 pt-3', rule)}>
          {row('Needed by', d.neededBy ? new Date(d.neededBy + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')}
          {row('Delivering to', d.cities.join(', '))}
          {row('Locations', d.locations)}
          {row('Budget', d.budget)}
          {row('Attachments', files.length ? `${files.length} ${files.length === 1 ? 'file' : 'files'}` : '')}
        </dl>

        <div className={cn('mt-3 pt-4', rule)}>
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-basalt">Step {step + 1} of 4</span>
            <span className={muted}>{d.cats.length > 1 ? `${d.cats.length} categories, one PO` : 'One PO, one invoice'}</span>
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
