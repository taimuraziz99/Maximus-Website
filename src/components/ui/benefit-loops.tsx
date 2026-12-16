import { useRef, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

/**
 * Benefit loops: four small looping artworks, each inside an arch.
 * They only animate while on screen, and hold a still final frame under reduced motion.
 */

const CYCLE = 4.2;
const loop = (delay = 0) => ({ duration: CYCLE, repeat: Infinity, ease: [0.65, 0, 0.35, 1] as const, delay });

function Slip({ className = '', children }: { className?: string; children?: ReactNode }) {
  return (
    <div className={`absolute w-[44%] border border-[#D9CFBD] bg-[#FBF8F2] p-2 shadow-[0_6px_16px_rgba(10,20,60,0.25)] ${className}`}>
      <span className="block h-1.5 w-1/2 bg-[color:var(--mx-lapis-40)]" />
      <span className="mt-1.5 block h-1 w-full bg-[#D9CFBD]" />
      <span className="mt-1 block h-1 w-4/5 bg-[#D9CFBD]" />
      <span className="mt-1 block h-1 w-3/5 bg-[#D9CFBD]" />
      {children}
    </div>
  );
}

/** 1. Every invoice, easy to trace: four slips fly in and stack in order, then get a tick. */
function InvoicesArt({ play }: { play: boolean }) {
  const from = [
    { x: '-70%', y: '-60%', r: -14 },
    { x: '70%', y: '-40%', r: 12 },
    { x: '-60%', y: '60%', r: 9 },
    { x: '65%', y: '55%', r: -10 },
  ];
  return (
    <div className="relative h-full w-full">
      {from.map((f, i) => (
        <motion.div
          key={i}
          className="absolute left-[28%] top-[30%] h-full w-full"
          initial={false}
          animate={
            play
              ? { x: [f.x, '0%', '0%', f.x], y: [f.y, `${-i * 4}%`, `${-i * 4}%`, f.y], rotate: [f.r, 0, 0, f.r], opacity: [0.9, 1, 1, 0.9] }
              : { x: '0%', y: `${-i * 4}%`, rotate: 0 }
          }
          transition={play ? { ...loop(i * 0.08), times: [0, 0.35, 0.8, 1] } : { duration: 0 }}
        >
          <Slip className="left-0 top-0" />
        </motion.div>
      ))}
      <motion.span
        className="absolute left-[50%] top-[22%] flex h-9 w-9 items-center justify-center rounded-full bg-brick text-base font-extrabold text-limestone"
        initial={false}
        animate={play ? { scale: [0, 0, 1, 1, 0], opacity: [0, 0, 1, 1, 0] } : { scale: 1, opacity: 1 }}
        transition={play ? { ...loop(), times: [0, 0.36, 0.45, 0.78, 0.86] } : { duration: 0 }}
      >
        ✓
      </motion.span>
    </div>
  );
}

/** 2. One number to call: a fan of contact cards closes into one. */
function ContactsArt({ play }: { play: boolean }) {
  const n = 6;
  return (
    <div className="relative h-full w-full">
      {Array.from({ length: n }, (_, i) => {
        const angle = (i - (n - 1) / 2) * 16;
        return (
          <motion.div
            key={i}
            className="absolute bottom-[22%] left-[31%] flex h-[42%] w-[38%] origin-bottom flex-col items-center justify-center gap-1.5 border border-[#D9CFBD] bg-[#FBF8F2] shadow-[0_6px_16px_rgba(10,20,60,0.25)]"
            initial={false}
            animate={play ? { rotate: [angle, 0, 0, angle] } : { rotate: 0 }}
            transition={play ? { ...loop(), times: [0, 0.35, 0.8, 1] } : { duration: 0 }}
            style={{ zIndex: i === n - 1 ? 10 : i }}
          >
            <span className={`h-5 w-5 rounded-full ${i === n - 1 ? 'bg-terracotta' : 'bg-[color:var(--mx-lapis-40)]'}`} />
            <span className="block h-1 w-1/2 bg-[#D9CFBD]" />
            {i === n - 1 && <span className="text-[0.625rem] font-extrabold uppercase tracking-wider text-lapis">Maximus</span>}
          </motion.div>
        );
      })}
    </div>
  );
}

/** 3. Specs that remember: a saved spec gets stamped "Reorder" each cycle. */
function SpecArt({ play }: { play: boolean }) {
  return (
    <div className="relative h-full w-full">
      <div className="absolute left-[22%] top-[18%] h-[64%] w-[56%] border border-[#D9CFBD] bg-[#FBF8F2] p-3 shadow-[0_6px_16px_rgba(10,20,60,0.25)]">
        <span className="block text-[0.625rem] font-extrabold uppercase tracking-wider text-brick">Spec 014</span>
        {[0.8, 0.6, 0.9, 0.5, 0.7].map((w, i) => (
          <span key={i} className="mt-2 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 bg-lapis" />
            <span className="block h-1 bg-[#D9CFBD]" style={{ width: `${w * 80}%` }} />
          </span>
        ))}
      </div>
      <motion.span
        className="absolute left-[34%] top-[52%] -rotate-12 border-2 border-brick px-2 py-0.5 text-sm font-extrabold uppercase tracking-wider text-brick"
        initial={false}
        animate={play ? { scale: [2.2, 2.2, 1, 1, 1], opacity: [0, 0, 1, 1, 0] } : { scale: 1, opacity: 1 }}
        transition={play ? { ...loop(), times: [0, 0.3, 0.4, 0.82, 0.95] } : { duration: 0 }}
      >
        Reorder
      </motion.span>
    </div>
  );
}

/** 4. A paper trail that is audit-ready: PO, invoice and delivery note tick off in turn. */
function TrailArt({ play }: { play: boolean }) {
  const docs = ['PO', 'Invoice', 'Delivery note'];
  return (
    <div className="relative flex h-full w-full flex-col justify-center gap-2.5 px-[16%]">
      {docs.map((d, i) => (
        <div key={d} className="flex items-center gap-2.5 border border-[#D9CFBD] bg-[#FBF8F2] px-3 py-2 shadow-[0_6px_16px_rgba(10,20,60,0.2)]">
          <span className="relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[color:var(--mx-lapis-40)]">
            <motion.svg
              viewBox="0 0 16 16"
              className="absolute h-5 w-5"
              initial={false}
              animate={play ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 1 }}
              transition={play ? { ...loop(), times: [0, 0.15 + i * 0.15, 0.2 + i * 0.15, 0.85, 0.95] } : { duration: 0 }}
            >
              <circle cx="8" cy="8" r="8" fill="var(--mx-terracotta)" />
              <path d="M4.5 8.2l2.2 2.2 4.8-4.8" stroke="#EFE7D8" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </motion.svg>
          </span>
          <span className="text-xs font-extrabold text-lapis">{d}</span>
          <span className="ml-auto block h-1 w-1/4 bg-[#D9CFBD]" />
        </div>
      ))}
    </div>
  );
}

const items = [
  { title: 'Every invoice, easy to trace', body: 'Separate invoices for separate orders, all from one registered supplier and matched to your POs. Finance always knows what is paid and what is pending.', Art: InvoicesArt },
  { title: 'One number to call', body: 'No vendor list to manage. One person knows your order, your specs and your deadline.', Art: ContactsArt },
  { title: 'Specs that remember', body: 'Approved specs are kept on file, so next term’s order is a reorder, not a fresh brief.', Art: SpecArt },
  { title: 'A paper trail that is audit-ready', body: 'PO, sales tax invoice and delivery note for every order, filed together and ready when audit asks.', Art: TrailArt },
];

export function BenefitLoops() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const play = inView && !reduce;
  return (
    <div ref={ref} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
      {items.map(({ title, body, Art }) => (
        <div key={title} className="grid grid-cols-[6.5rem_1fr] items-start gap-4 sm:block">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-lapis" aria-hidden="true">
            <div className="absolute inset-x-0 bottom-0 top-[14%]">
              <Art play={play} />
            </div>
          </div>
          <div>
            <h3 className="mt-0 text-lg sm:mt-5 sm:text-xl">{title}</h3>
            <p className="m-0 mt-1.5 text-[0.9375rem] text-[color:var(--color-text-muted)] sm:mt-2 sm:text-base">{body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
