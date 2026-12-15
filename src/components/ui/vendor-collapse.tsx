import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

/**
 * Supplier collapse: the buyer sets how many long-tail suppliers they deal with
 * (50 to 200+) and how often they order from each. Each supplier is a dot. On
 * "Switch to Maximus" the whole field folds into one arch.
 * Pure arithmetic on their own inputs. No savings percentages.
 */

const MIN = 50;
const MAX = 200;

// Deterministic jitter so the field looks organic but never reshuffles.
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function layout(n: number) {
  const aspect = 1.55;
  const cols = Math.ceil(Math.sqrt(n * aspect));
  const rows = Math.ceil(n / cols);
  return Array.from({ length: n }, (_, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    return {
      x: ((c + 0.5 + (rand(i, 1) - 0.5) * 0.7) / cols) * 100,
      y: ((r + 0.5 + (rand(i, 2) - 0.5) * 0.7) / rows) * 100,
      tone: rand(i, 3),
    };
  });
}

export function VendorCollapse() {
  const [suppliers, setSuppliers] = useState(120);
  const [orders, setOrders] = useState(4);
  const [merged, setMerged] = useState(false);
  const reduce = useReducedMotion();

  const shownSuppliers = suppliers >= MAX ? '200+' : String(suppliers);
  const today = {
    pos: suppliers * orders,
    invoices: suppliers * orders,
    contacts: suppliers,
    tax: suppliers,
  };
  const withMx = { pos: 12, invoices: 12, contacts: 1, tax: 1 };
  const shown = merged ? withMx : today;
  const atMax = suppliers >= MAX;
  const fmt = (n: number) => n.toLocaleString('en-US');

  const rows: { label: string; key: keyof typeof today }[] = [
    { label: 'Purchase orders a year', key: 'pos' },
    { label: 'Invoices to process a year', key: 'invoices' },
    { label: 'Supplier contacts to manage', key: 'contacts' },
    { label: 'Tax and compliance files', key: 'tax' },
  ];

  const dots = useMemo(() => layout(suppliers), [suppliers]);
  const dotSize = suppliers > 150 ? 10 : suppliers > 100 ? 12 : 14;

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1.15fr] md:gap-12">
      <div className="flex flex-col gap-6">
        <label className="block">
          <span className="flex justify-between text-[0.95rem] font-semibold text-basalt">
            Suppliers you deal with for non-core buying <strong className="text-lapis">{shownSuppliers}</strong>
          </span>
          <input
            type="range"
            min={MIN}
            max={MAX}
            step={10}
            value={suppliers}
            onChange={(e) => {
              setSuppliers(+e.target.value);
              setMerged(false);
            }}
            className="mt-3 w-full accent-[var(--mx-terracotta)]"
          />
        </label>
        <label className="block">
          <span className="flex justify-between text-[0.95rem] font-semibold text-basalt">
            Orders a year with each <strong className="text-lapis">{orders}</strong>
          </span>
          <input
            type="range"
            min={1}
            max={12}
            value={orders}
            onChange={(e) => {
              setOrders(+e.target.value);
              setMerged(false);
            }}
            className="mt-3 w-full accent-[var(--mx-terracotta)]"
          />
        </label>

        <dl className="m-0 grid grid-cols-2 gap-px border border-[color:var(--color-line)] bg-[color:var(--color-line)]">
          {rows.map((r) => (
            <div key={r.key} className="flex flex-col-reverse bg-[color:var(--color-surface)] p-4">
              <dt className="text-sm text-[color:var(--color-text-muted)]">{r.label}</dt>
              <dd className="m-0 text-3xl font-extrabold tracking-tight text-lapis">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={shown[r.key] + String(merged)}
                    initial={reduce ? false : { y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -18, opacity: 0 }}
                    className="inline-block"
                  >
                    {fmt(shown[r.key])}
                    {atMax && !merged ? '+' : ''}
                  </motion.span>
                </AnimatePresence>
                {merged && (
                  <span className="ml-2 align-middle text-base font-semibold text-brick line-through">{fmt(today[r.key])}{atMax ? '+' : ''}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p className="m-0 text-sm text-[color:var(--color-text-muted)]">With Maximus: one consolidated PO and one invoice a month, across every category.</p>

        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn--primary" onClick={() => setMerged((m) => !m)} aria-pressed={merged}>
            {merged ? 'Show today' : 'Switch to Maximus'}
          </button>
        </div>
      </div>

      <div
        className="relative min-h-[22rem] overflow-hidden border border-[color:var(--color-line)] bg-[color:var(--color-surface)] md:min-h-[26rem]"
        aria-hidden="true"
      >
        <div className="absolute left-5 top-4 z-10 md:left-6 md:top-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={merged ? 'one' : 'many'}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="block text-xs font-extrabold uppercase tracking-[0.14em] text-brick"
            >
              {merged ? '1 partner' : `${shownSuppliers} suppliers`}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="absolute inset-x-5 bottom-5 top-12 md:inset-x-6 md:top-14">
          {dots.map((d, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full"
              style={{
                width: dotSize,
                height: dotSize,
                marginLeft: -dotSize / 2,
                marginTop: -dotSize / 2,
                background: d.tone > 0.92 ? 'var(--mx-terracotta)' : d.tone > 0.5 ? 'var(--mx-lapis-40)' : '#B9AE9A',
              }}
              initial={false}
              animate={
                merged
                  ? { left: '50%', top: '78%', scale: 0.2, opacity: 0 }
                  : { left: `${d.x}%`, top: `${d.y}%`, scale: 1, opacity: 1 }
              }
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: merged ? 0.7 : 0.5, delay: (merged ? i : dots.length - i) * (0.6 / dots.length), ease: [0.65, 0, 0.35, 1] }
              }
            />
          ))}
        </div>

        <AnimatePresence>
          {merged && (
            <motion.div
              key="arch"
              className="absolute inset-x-0 bottom-0 flex justify-center"
              initial={reduce ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reduce ? undefined : { y: '100%' }}
              transition={reduce ? { duration: 0 } : { delay: merged ? 0.55 : 0, type: 'spring', stiffness: 120, damping: 20 }}
            >
              <div className="relative w-[min(15rem,64%)]">
                <motion.div
                  initial={reduce ? false : { y: -40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: reduce ? 0 : 1.05, type: 'spring', stiffness: 160, damping: 18 }}
                  className="mx-auto mb-2 h-8 w-11 bg-terracotta [clip-path:polygon(0_0,100%_0,82%_100%,18%_100%)]"
                />
                <div className="flex aspect-[3/4] flex-col items-center justify-end rounded-t-full bg-lapis p-6 text-center">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-sky">One partner</span>
                  <span className="mt-1 text-2xl font-extrabold tracking-tight text-limestone">Maximus</span>
                  <span className="mt-1 text-sm text-[color:var(--mx-lapis-20)]">One PO, one invoice a month</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
