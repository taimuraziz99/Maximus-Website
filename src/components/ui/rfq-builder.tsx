import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Build an RFQ: the real quote request, as a four-step builder with a live
 * "Your RFQ" arch that fills as the buyer adds to it. Submits to Web3Forms.
 * Drafts are kept in localStorage so a half-built RFQ survives a reload.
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
};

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

  const summary = () => {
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
      d.notes ? `\nNOTES\n${d.notes}` : '',
    ].join('\n');
  };

  const submit = async () => {
    const e = validate(3);
    if (e) return setError(e);
    setSending(true);
    setError('');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `RFQ from ${d.org}: ${d.cats.map((s) => byslug[s]?.name).join(', ')}`,
          from_name: 'Maximus RFQ builder',
          name: d.name,
          organisation: d.org,
          role: d.role,
          email: d.email,
          phone: d.phone,
          categories: d.cats.map((s) => byslug[s]?.name).join(', '),
          message: summary(),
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
                    <textarea className={cn(field, 'min-h-[5rem] resize-y')} value={d.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Have a spec sheet or BOQ? Mention it and we will ask for it on our first call." />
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

      {/* Live RFQ arch */}
      <aside className="lg:sticky lg:top-8 lg:self-start" aria-label="Your RFQ so far">
        <div className="relative">
          <motion.div
            aria-hidden="true"
            animate={{ y: filled === 4 ? 0 : -18, opacity: filled === 4 ? 1 : 0 }}
            className="mx-auto mb-2 h-7 w-10 bg-terracotta [clip-path:polygon(0_0,100%_0,82%_100%,18%_100%)]"
          />
          <div className="relative overflow-hidden rounded-t-full bg-lapis px-6 pb-6 pt-24 text-limestone md:px-8">
            <motion.div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 bg-[color:var(--mx-arch-shade)]"
              animate={{ height: `${(filled / 4) * 100}%` }}
              transition={{ type: 'spring', stiffness: 80, damping: 20 }}
            />
            <div className="relative">
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-sky">Your RFQ</span>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-limestone">{d.org || 'Your organisation'}</p>
              <ul className="m-0 mt-5 grid list-none gap-2 p-0">
                <AnimatePresence initial={false}>
                  {d.cats.length === 0 && (
                    <motion.li key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[color:var(--mx-lapis-20)]">
                      Nothing yet. Pick a category to start.
                    </motion.li>
                  )}
                  {d.cats.map((s) => (
                    <motion.li
                      key={s}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-baseline justify-between gap-3 border-b border-[color:var(--mx-lapis-80)] pb-2"
                    >
                      <span className="font-semibold">{byslug[s]?.name}</span>
                      <span className="shrink-0 text-sm text-[color:var(--mx-lapis-20)]">{line(s).qty || 'qty tbc'}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              <dl className="m-0 mt-5 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-[color:var(--mx-lapis-20)]">Needed by</dt>
                  <dd className="m-0 font-semibold">{d.neededBy || 'Not set'}</dd>
                </div>
                <div>
                  <dt className="text-[color:var(--mx-lapis-20)]">Delivering to</dt>
                  <dd className="m-0 font-semibold">{d.cities.join(', ') || 'Not set'}</dd>
                </div>
              </dl>
              <p className="m-0 mt-6 text-sm text-[color:var(--mx-lapis-20)]">
                {d.cats.length > 1 ? `${d.cats.length} categories, one PO, one invoice.` : 'Add more categories. They all go on one PO.'}
              </p>
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-[color:var(--color-text-muted)]">Your draft is saved on this device until you send it.</p>
      </aside>
    </div>
  );
}
