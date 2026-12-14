import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';

/**
 * Vendor collapse: the buyer sets how many vendors they manage today and how
 * often they order, then switches to Maximus and watches it fold into one arch.
 * Pure arithmetic on their own inputs. No savings percentages.
 */

const vendorNames = ['Uniforms', 'Gifting', 'Printing', 'Stationery', 'IT', 'Merchandise', 'Packaging', 'Pantry', 'Signage', 'Furniture', 'PPE', 'Events'];

export function VendorCollapse() {
  const [vendors, setVendors] = useState(7);
  const [orders, setOrders] = useState(12);
  const [merged, setMerged] = useState(false);
  const reduce = useReducedMotion();

  const today = {
    pos: vendors * orders,
    contacts: vendors,
    invoices: vendors * orders,
    tax: vendors,
  };
  const withMx = { pos: orders, contacts: 1, invoices: orders, tax: 1 };
  const shown = merged ? withMx : today;

  const rows: { label: string; key: keyof typeof today }[] = [
    { label: 'Purchase orders a year', key: 'pos' },
    { label: 'Invoices to process a year', key: 'invoices' },
    { label: 'Vendor contacts to manage', key: 'contacts' },
    { label: 'Tax and compliance files', key: 'tax' },
  ];

  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 140, damping: 20 };

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1.15fr] md:gap-12">
      <div className="flex flex-col gap-6">
        <label className="block">
          <span className="flex justify-between text-[0.95rem] font-semibold text-basalt">
            Vendors you manage today <strong className="text-lapis">{vendors}</strong>
          </span>
          <input
            type="range"
            min={2}
            max={12}
            value={vendors}
            onChange={(e) => {
              setVendors(+e.target.value);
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
            max={24}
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
                    {shown[r.key]}
                  </motion.span>
                </AnimatePresence>
                {merged && today[r.key] !== withMx[r.key] && (
                  <span className="ml-2 align-middle text-base font-semibold text-brick line-through">{today[r.key]}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn--primary" onClick={() => setMerged((m) => !m)} aria-pressed={merged}>
            {merged ? 'Show today' : 'Switch to Maximus'}
          </button>
        </div>
      </div>

      <div className="relative min-h-[22rem] border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-5 md:p-8" aria-hidden="true">
        <LayoutGroup>
          {!merged ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {vendorNames.slice(0, vendors).map((v, i) => (
                <motion.div
                  key={v}
                  layoutId={`v-${v}`}
                  transition={spring}
                  className="border border-[color:var(--color-line)] bg-limestone p-3"
                  style={{ rotate: reduce ? 0 : ((i * 37) % 7) - 3 }}
                >
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-brick">Vendor {i + 1}</span>
                  <span className="mt-1 block text-sm font-semibold text-basalt">{v}</span>
                  <span className="mt-2 block h-1.5 w-3/4 bg-[color:var(--color-line)]" />
                  <span className="mt-1 block h-1.5 w-1/2 bg-[color:var(--color-line)]" />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex h-full min-h-[18rem] items-end justify-center">
              <div className="relative w-[min(16rem,70%)]">
                <motion.div
                  initial={reduce ? false : { y: -40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.35, ...spring }}
                  className="mx-auto mb-2 h-8 w-11 bg-terracotta [clip-path:polygon(0_0,100%_0,82%_100%,18%_100%)]"
                />
                <motion.div layoutId={`v-${vendorNames[0]}`} transition={spring} className="flex aspect-[3/4] flex-col items-center justify-end rounded-t-full bg-lapis p-6 text-center">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-sky">One partner</span>
                  <span className="mt-1 text-2xl font-extrabold tracking-tight text-limestone">Maximus</span>
                  <span className="mt-1 text-sm text-[color:var(--mx-lapis-20)]">{vendors} categories, one PO</span>
                </motion.div>
                {vendorNames.slice(1, vendors).map((v) => (
                  <motion.div key={v} layoutId={`v-${v}`} transition={spring} className="absolute bottom-0 left-1/2 h-0 w-0 opacity-0" />
                ))}
              </div>
            </div>
          )}
        </LayoutGroup>
      </div>
    </div>
  );
}
