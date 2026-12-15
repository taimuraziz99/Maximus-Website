import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Lock, Printer, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  areaDetail,
  areas,
  chips,
  disclaimer,
  fixFirst,
  institutionTypes,
  nothingUrgent,
  priority,
  questions,
  scopeLine,
  score,
  spendBands,
  strongLine,
  type AreaKey,
} from '@/data/health-check';

/**
 * Procurement health check. Opens chips-first ("What eats your team's time?"),
 * then 8 questions, one per screen. Score and band show instantly with no email;
 * the four-area breakdown unlocks with an email. Never shows a savings figure.
 * Progress lives in localStorage only, never in the URL.
 */

type Stage = 'intro' | 'quiz' | 'result';
interface Saved {
  stage: Stage;
  picked: string[];
  answers: Record<string, number>;
  q: number;
  unlocked: boolean;
}
const STORAGE = 'mx-health-v1';
const fresh: Saved = { stage: 'intro', picked: [], answers: {}, q: 0, unlocked: false };

const field =
  'w-full min-h-[3.125rem] border-[1.5px] border-[#B9AE9A] bg-[#FBF8F2] px-3.5 py-3 text-base text-basalt outline-none focus:border-lapis focus:ring-[3px] focus:ring-[color:var(--mx-lapis-40)]';
const labelCls = 'mb-1.5 block text-[0.9375rem] font-semibold text-basalt';
const areaName = (k: AreaKey) => areas.find((a) => a.key === k)!.name;

export function HealthCheck({ accessKey, variant = 'band' }: { accessKey: string; variant?: 'band' | 'page' }) {
  const [s, setS] = useState<Saved>(fresh);
  const [form, setForm] = useState({ name: '', institution: '', type: '', spend: '', email: '', whatsapp: '', consent: false, botcheck: false });
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendNote, setSendNote] = useState('');
  const reduce = useReducedMotion();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) setS({ ...fresh, ...JSON.parse(raw) });
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(s));
    } catch {}
  }, [s]);

  const result = useMemo(() => (s.stage === 'result' ? score(s.answers) : null), [s.stage, s.answers]);
  const pickedAreas = useMemo(() => {
    const ks = Array.from(new Set(chips.filter((c) => s.picked.includes(c.label)).map((c) => c.area)));
    return ks.map(areaName);
  }, [s.picked]);

  const top = () => document.getElementById(`hc-${variant}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  const answer = (qi: number, ai: number) => {
    const q = questions[qi];
    const answers = { ...s.answers, [q.id]: ai };
    setS((p) => ({ ...p, answers }));
    window.setTimeout(
      () => {
        setS((p) => (qi === questions.length - 1 ? { ...p, answers, stage: 'result' } : { ...p, answers, q: qi + 1 }));
        if (qi === questions.length - 1) top();
      },
      reduce ? 0 : 220,
    );
  };

  const restart = () => {
    setS(fresh);
    setSendNote('');
    top();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result) return;
    if (!form.name.trim()) return setFormError('Please add your name.');
    if (!form.institution.trim()) return setFormError('Please add your institution.');
    if (!form.type) return setFormError('Please pick your institution type.');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setFormError('Please add a valid work email.');
    if (!form.consent) return setFormError('Please tick the consent box so we can email your results.');
    setFormError('');
    setSending(true);
    const lead = priority(result, form.spend);
    const answersText = questions.map((q, i) => `Q${i + 1}. ${q.text}\n    ${q.answers[s.answers[q.id]]?.label ?? 'Not answered'}`).join('\n');
    const areasText = areas.map((a) => `${a.name}: ${result.areaStatus[a.key]} (${result.areaPoints[a.key]} of 6 leak points)`).join('\n');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          botcheck: form.botcheck,
          subject: `${lead} lead: ${form.institution} (${form.type}), ${result.health}/100`,
          from_name: 'Maximus health check',
          name: form.name,
          email: form.email,
          institution: form.institution,
          institution_type: form.type,
          yearly_spend: form.spend || 'Not given',
          phone: form.whatsapp || 'Not given',
          score: `${result.health}/100, ${result.band.name}`,
          priority: lead,
          message: [
            `Score: ${result.health}/100 (${result.leak} leak points), ${result.band.name}`,
            `Fix this first: ${result.weakest ? areaName(result.weakest) : 'Nothing urgent'}`,
            result.flagLines.length || result.auditFlag ? `Flags: ${[...result.flagLines, result.auditFlag ? 'Audit trail gaps (Q7)' : ''].filter(Boolean).join(' | ')}` : '',
            '',
            'AREAS',
            areasText,
            '',
            'ANSWERS',
            answersText,
            '',
            `Chips picked: ${s.picked.join(', ') || 'None'}`,
            `Page: ${location.pathname}`,
            `Time: ${new Date().toISOString()}`,
          ]
            .filter((l) => l !== null)
            .join('\n'),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error('send');
    } catch {
      setSendNote('Your breakdown is below, but our copy did not send. Use Save as PDF to keep it, or email hello@maximuspk.com.');
    }
    setSending(false);
    setS((p) => ({ ...p, unlocked: true }));
  };

  const fade = {
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    exit: reduce ? undefined : { opacity: 0, y: -10 },
    transition: { duration: 0.25 },
  } as const;

  return (
    <div id={`hc-${variant}`} className="health-check scroll-mt-24">
      <AnimatePresence mode="wait" initial={false}>
        {s.stage === 'intro' && (
          <motion.div key="intro" {...fade}>
            <span className="eyebrow">Procurement health check</span>
            <h2 className="max-w-[20ch]">What eats your team's time?</h2>
            <p className="lede">Tap everything that sounds familiar.</p>
            <div className="mt-6 flex flex-wrap gap-2.5" role="group" aria-label="What eats your team's time">
              {chips.map((c) => {
                const on = s.picked.includes(c.label);
                return (
                  <button
                    key={c.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setS((p) => ({ ...p, picked: on ? p.picked.filter((x) => x !== c.label) : [...p.picked, c.label] }))}
                    className={cn(
                      'min-h-[2.875rem] rounded-full border-[1.5px] px-4 py-2 text-[0.9375rem] font-semibold transition-colors',
                      on ? 'border-lapis bg-lapis text-limestone' : 'border-[#B9AE9A] bg-[#FBF8F2] text-basalt hover:border-lapis',
                    )}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 min-h-[3.5rem]" aria-live="polite">
              {s.picked.length > 0 ? (
                <p className="m-0 max-w-2xl text-lg text-basalt">
                  <strong className="text-lapis">
                    {s.picked.length} of {chips.length}.
                  </strong>{' '}
                  That points to {pickedAreas.join(' and ').toLowerCase()}. Eight quick questions will put a number on it.
                </p>
              ) : (
                <p className="m-0 text-[color:var(--color-text-muted)]">8 questions, about 2 minutes. You see your score straight away, no email needed.</p>
              )}
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn--primary" onClick={() => setS((p) => ({ ...p, stage: 'quiz', q: 0 }))}>
                Get my score <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}

        {s.stage === 'quiz' && (
          <motion.div key="quiz" {...fade}>
            <div className="flex items-center justify-between gap-4">
              <span className="eyebrow !mb-0">{areaName(questions[s.q].area)}</span>
              <span className="text-sm font-semibold text-[color:var(--color-text-muted)]">
                {s.q + 1} of {questions.length}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-8 gap-1" aria-hidden="true">
              {questions.map((q, i) => (
                <span key={q.id} className={cn('h-1.5', i <= s.q ? 'bg-terracotta' : 'bg-[color:var(--color-line)]')} />
              ))}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.fieldset key={s.q} {...fade} className="m-0 mt-8 border-0 p-0">
                {s.q === 0 && <p className="mb-3 max-w-2xl text-[color:var(--color-text-muted)]">{scopeLine}</p>}
                <legend className="sr-only">{questions[s.q].text}</legend>
                <p className="m-0 max-w-3xl text-[clamp(1.375rem,2.4vw,1.875rem)] font-extrabold leading-tight tracking-tight text-lapis" aria-hidden="true">
                  {questions[s.q].text}
                </p>
                <div className="mt-6 grid max-w-3xl gap-2.5" role="radiogroup" aria-label={questions[s.q].text}>
                  {questions[s.q].answers.map((a, ai) => {
                    const on = s.answers[questions[s.q].id] === ai;
                    return (
                      <button
                        key={a.label}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => answer(s.q, ai)}
                        className={cn(
                          'flex min-h-[3.375rem] items-center gap-3 border-[1.5px] px-4 py-3 text-left text-base font-semibold transition-colors',
                          on ? 'border-lapis bg-lapis text-limestone' : 'border-[#B9AE9A] bg-[#FBF8F2] text-basalt hover:border-lapis',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn('h-4 w-4 shrink-0 rounded-full border-2', on ? 'border-limestone bg-terracotta' : 'border-[#B9AE9A]')}
                        />
                        {a.label}
                      </button>
                    );
                  })}
                </div>
              </motion.fieldset>
            </AnimatePresence>
            <div className="mt-6">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setS((p) => (p.q === 0 ? { ...p, stage: 'intro' } : { ...p, q: p.q - 1 }))}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
            </div>
          </motion.div>
        )}

        {s.stage === 'result' && result && (
          <motion.div key="result" {...fade}>
            <div className="grid items-start gap-8 md:grid-cols-[minmax(0,16rem)_1fr] md:gap-12">
              {/* Score in the arch */}
              <div className="mx-auto w-full max-w-[16rem]">
                <div className="relative flex aspect-[3/4] flex-col items-center justify-end overflow-hidden rounded-t-full bg-[color:var(--mx-arch-shade)] p-6 text-center">
                  <motion.div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 bg-lapis"
                    initial={reduce ? false : { height: '0%' }}
                    animate={{ height: `${Math.max(result.health, 6)}%` }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <span className="relative text-xs font-extrabold uppercase tracking-[0.14em] text-sky">Health score</span>
                  <span className="relative mt-1 text-[4rem] font-extrabold leading-none tracking-tight text-limestone">{result.health}</span>
                  <span className="relative mt-1 text-sm text-[color:var(--mx-lapis-20)]">out of 100</span>
                </div>
              </div>

              <div>
                <span className="eyebrow">{result.band.name}</span>
                <h2 className="max-w-[22ch]">{result.band.headline}</h2>
                <p className="lede">{result.band.body}</p>
                <p className="mt-4 max-w-2xl border-l-4 border-terracotta pl-4 text-[0.9375rem] text-[color:var(--color-text-muted)]">{result.band.research}</p>
                {result.flagLines.map((f) => (
                  <p key={f} className="mt-3 font-semibold text-brick">
                    {f}
                  </p>
                ))}
                <div className="mt-6 border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-5">
                  <span className="block text-xs font-extrabold uppercase tracking-[0.14em] text-brick">
                    {result.weakest ? `Fix this first: ${areaName(result.weakest)}` : 'Fix this first'}
                  </span>
                  <p className="m-0 mt-2 text-lg font-semibold text-basalt">{result.weakest ? fixFirst[result.weakest] : nothingUrgent}</p>
                  {result.auditFlag && result.weakest !== 'risk' && (
                    <p className="m-0 mt-3 text-[0.9375rem] text-[color:var(--color-text-muted)]">
                      {result.areaStatus.risk === 'Leaking' ? areaDetail.risk.leaking : areaDetail.risk.watch}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Breakdown: blurred until email */}
            <div className="relative mt-10">
              <h3 className="mb-4">Your four areas</h3>
              <div
                className={cn('grid gap-4 transition-[filter] duration-500', !s.unlocked && 'pointer-events-none max-h-[15rem] select-none overflow-hidden blur-[5px] [mask-image:linear-gradient(#000_40%,transparent)]')}
                aria-hidden={!s.unlocked}
              >
                {areas.map((a) => {
                  const pts = result.areaPoints[a.key];
                  const st = result.areaStatus[a.key];
                  return (
                    <div key={a.key} className="border border-[color:var(--color-line)] bg-[#FBF8F2] p-5">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-extrabold text-lapis">{a.name}</span>
                        <span className={cn('text-sm font-extrabold uppercase tracking-[0.12em]', st === 'Strong' ? 'text-lapis' : st === 'Watch' ? 'text-brick' : 'text-terracotta')}>
                          {st}
                        </span>
                      </div>
                      <div className="mt-3 h-2.5 w-full bg-[color:var(--color-line)]">
                        <motion.div
                          className={cn('h-full', st === 'Strong' ? 'bg-lapis' : st === 'Watch' ? 'bg-brick' : 'bg-terracotta')}
                          initial={false}
                          animate={{ width: `${Math.max(((6 - pts) / 6) * 100, 4)}%` }}
                        />
                      </div>
                      <p className="m-0 mt-3 text-[0.9375rem] text-[color:var(--color-text-muted)]">
                        {st === 'Strong' ? strongLine : st === 'Watch' ? areaDetail[a.key].watch : areaDetail[a.key].leaking}
                      </p>
                    </div>
                  );
                })}
              </div>

              {!s.unlocked && (
                <form
                  onSubmit={submit}
                  noValidate
                  className="relative z-10 -mt-20 max-w-2xl border border-[color:var(--color-line)] bg-limestone p-5 shadow-[0_18px_40px_rgba(28,30,34,0.14)] md:p-7"
                >
                  <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" checked={form.botcheck} onChange={(e) => setForm({ ...form, botcheck: e.target.checked })} />
                  <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-brick">
                    <Lock className="h-4 w-4" aria-hidden="true" /> Full breakdown
                  </span>
                  <p className="m-0 mt-2 font-semibold text-basalt">
                    See all four areas now, and get a copy by email to forward to your finance head.
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className={labelCls}>Name *</span>
                      <input className={field} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className={labelCls}>Institution *</span>
                      <input className={field} autoComplete="organization" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className={labelCls}>Institution type *</span>
                      <select className={field} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                        <option value="">Choose one</option>
                        {institutionTypes.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className={labelCls}>Yearly spend on these items</span>
                      <select className={field} value={form.spend} onChange={(e) => setForm({ ...form, spend: e.target.value })}>
                        <option value="">Optional</option>
                        {spendBands.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className={labelCls}>Work email *</span>
                      <input type="email" className={field} autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className={labelCls}>Phone</span>
                      <input type="tel" className={field} autoComplete="tel" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="Optional" />
                    </label>
                  </div>
                  <label className="mt-4 flex items-start gap-3 text-[0.9375rem] text-basalt">
                    <input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--mx-lapis)]" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
                    Maximus can email me my results and follow up once.
                  </label>
                  <p role="alert" className={cn('mt-3 font-semibold text-brick', !formError && 'hidden')}>
                    {formError}
                  </p>
                  <button type="submit" className="btn btn--primary mt-4" disabled={sending}>
                    {sending ? 'Sending...' : 'Send me the full breakdown'}
                  </button>
                </form>
              )}
            </div>

            {sendNote && <p className="mt-4 font-semibold text-brick">{sendNote}</p>}

            <div className="btn-row">
              {s.unlocked && (
                <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" aria-hidden="true" /> Save as PDF
                </button>
              )}
              <a href="/build-an-rfq/" className="btn btn--primary">
                Build an RFQ
              </a>
              <button type="button" className="btn btn--ghost" onClick={restart}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start again
              </button>
            </div>
            <p className="mt-6 max-w-2xl text-sm text-[color:var(--color-text-muted)]">{disclaimer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
