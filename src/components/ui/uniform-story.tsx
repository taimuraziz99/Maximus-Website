import { useEffect, useRef, useState } from 'react';
import { animate, AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { FileText, Mail, MessageCircle, Phone, Receipt, RotateCcw, Truck } from 'lucide-react';

/**
 * "What one uniform order looks like today": an illustrative order log plays
 * line by line when the section comes into view (no scroll pin), tallies count
 * up, then the Maximus side lights up step by step inside one arch.
 * Illustrative only: no Maximus lead time or saving is claimed.
 */

const Icons = { email: Mail, whatsapp: MessageCircle, call: Phone, quote: FileText, po: FileText, delivery: Truck, invoice: Receipt } as const;
type Kind = keyof typeof Icons;

const log: { day: number; kind: Kind; tag: string; text: string }[] = [
  { day: 1, kind: 'email', tag: 'Email', text: 'HR asks admin for 120 staff uniforms before term starts.' },
  { day: 2, kind: 'whatsapp', tag: 'WhatsApp', text: 'Admin messages four tailors for rates.' },
  { day: 5, kind: 'quote', tag: 'Quotes', text: 'Two quotes back. Two chasers sent.' },
  { day: 6, kind: 'call', tag: 'Call', text: 'The fabric supplier is out of the right colour.' },
  { day: 8, kind: 'email', tag: 'Email', text: 'Finance asks for a third quote.' },
  { day: 11, kind: 'po', tag: 'PO', text: 'One PO for stitching, another for embroidery.' },
  { day: 12, kind: 'po', tag: 'PO', text: 'A third PO for ties and badges.' },
  { day: 19, kind: 'call', tag: 'Call', text: 'Sizes are wrong for 14 staff. Back to the tailor.' },
  { day: 24, kind: 'delivery', tag: 'Delivery', text: 'Arrives in three batches, at two campuses.' },
  { day: 31, kind: 'invoice', tag: 'Invoices', text: 'Three invoices. One has no NTN, and audit flags it.' },
];

const tallies = [
  { label: 'vendors touched', to: 6 },
  { label: 'purchase orders', to: 3 },
  { label: 'invoices', to: 3 },
  { label: 'days, start to finish', to: 31 },
];

const withMx = ['One brief, sizes and logo included', 'One sample, approved before anything is made', 'One PO for fabric, stitching, embroidery and badges', 'Delivered per campus, with a note for each', 'One invoice, from a registered vendor'];
const mxTallies = [
  { label: 'contact', v: '1' },
  { label: 'purchase order', v: '1' },
  { label: 'invoice', v: '1' },
];

const STEP = 0.42;

function Count({ to, run, reduce }: { to: number; run: boolean; reduce: boolean | null }) {
  // Start at 0 on both server and client so hydration matches; the effect jumps to the end for reduced motion.
  const [v, setV] = useState(0);
  useEffect(() => {
    if (reduce) return setV(to);
    if (!run) return setV(0);
    const c = animate(0, to, { duration: 1.1, ease: [0.16, 1, 0.3, 1], onUpdate: (n) => setV(Math.round(n)) });
    return () => c.stop();
  }, [run, reduce, to]);
  return <>{v}</>;
}

export function UniformStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: '0px 0px -30% 0px' });
  const [run, setRun] = useState(0);
  const [shown, setShown] = useState(0);
  const [mx, setMx] = useState(0);

  useEffect(() => {
    if (reduce) {
      setShown(log.length);
      setMx(withMx.length);
      return;
    }
    if (!inView) return;
    setShown(0);
    setMx(0);
    const timers: number[] = [];
    log.forEach((_, i) => timers.push(window.setTimeout(() => setShown(i + 1), 300 + i * STEP * 1000)));
    const after = 300 + log.length * STEP * 1000 + 900;
    withMx.forEach((_, i) => timers.push(window.setTimeout(() => setMx(i + 1), after + i * 380)));
    return () => timers.forEach(clearTimeout);
  }, [inView, run, reduce]);

  const logDone = shown === log.length;

  return (
    <div ref={ref} className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
      {/* Today */}
      <div className="border border-[color:var(--color-line)] bg-[#FBF8F2] p-5 md:p-7">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-brick">Today</span>
          <span className="text-sm text-[color:var(--color-text-muted)]">Illustrative</span>
        </div>
        <ol className="m-0 mt-4 grid list-none gap-0 p-0" aria-label="A typical uniform order today">
          {log.map((l, i) => {
            const Icon = Icons[l.kind];
            const on = i < shown;
            return (
              <motion.li
                key={i}
                initial={false}
                animate={{ opacity: on ? 1 : 0.12, x: on || reduce ? 0 : -8 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-[3.25rem_1.5rem_1fr] items-start gap-2 border-b border-dashed border-[#D9CFBD] py-2.5 last:border-b-0"
              >
                <span className="pt-0.5 text-sm font-bold text-brick">Day {l.day}</span>
                <Icon className="mt-0.5 h-4 w-4 text-lapis" aria-hidden="true" />
                <span className="text-[0.9375rem] text-basalt">
                  <strong className="font-extrabold">{l.tag}.</strong> {l.text}
                </span>
              </motion.li>
            );
          })}
        </ol>
        <dl className="m-0 mt-5 grid grid-cols-2 gap-px border border-[color:var(--color-line)] bg-[color:var(--color-line)] sm:grid-cols-4">
          {tallies.map((t) => (
            <div key={t.label} className="flex flex-col-reverse bg-[color:var(--color-surface)] p-3.5">
              <dt className="text-xs text-[color:var(--color-text-muted)]">{t.label}</dt>
              <dd className="m-0 text-3xl font-extrabold tracking-tight text-lapis">
                <Count to={t.to} run={logDone} reduce={reduce} />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* With Maximus */}
      <div className="flex flex-col">
        <div className="relative mx-auto w-full max-w-[24rem] flex-1">
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{ y: mx === withMx.length ? 0 : -18, opacity: mx === withMx.length ? 1 : 0 }}
            className="mx-auto mb-2 h-8 w-11 bg-terracotta [clip-path:polygon(0_0,100%_0,82%_100%,18%_100%)]"
          />
          <div className="flex h-[calc(100%-2.5rem)] min-h-[28rem] flex-col justify-end rounded-t-full bg-lapis px-6 pb-7 pt-28 text-limestone md:px-8">
            <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-sky">With Maximus</span>
            <ol className="m-0 mt-4 grid list-none gap-0 p-0">
              {withMx.map((w, i) => (
                <motion.li
                  key={w}
                  initial={false}
                  animate={{ opacity: i < mx ? 1 : 0.18 }}
                  transition={{ duration: 0.35 }}
                  className="flex items-start gap-3 border-b border-[color:var(--mx-lapis-80)] py-2.5 last:border-b-0"
                >
                  <span className="mt-0.5 w-5 shrink-0 text-sm font-bold text-sky">{i + 1}</span>
                  <span className="text-[0.9375rem]">{w}</span>
                </motion.li>
              ))}
            </ol>
            <dl className="m-0 mt-5 grid grid-cols-3 gap-3">
              {mxTallies.map((t) => (
                <div key={t.label} className="flex flex-col-reverse">
                  <dt className="text-xs text-[color:var(--mx-lapis-20)]">{t.label}</dt>
                  <dd className="m-0 text-3xl font-extrabold tracking-tight text-limestone">{t.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <AnimatePresence>
          {!reduce && mx === withMx.length && (
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRun((r) => r + 1)}
              className="mx-auto mt-4 flex items-center gap-2 border-0 bg-transparent text-[0.9375rem] font-bold text-lapis"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Play it again
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
