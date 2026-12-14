import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';

/** Proof at scale: numbers count up as arches rise into view. */

interface Stat {
  to: number;
  prefix?: string;
  suffix?: string;
  label: string;
  note: string;
}

const stats: Stat[] = [
  { to: 700, prefix: 'PKR ', suffix: 'M+', label: 'delivered since 2021', note: 'Across 250+ orders' },
  { to: 180, prefix: 'PKR ', suffix: 'M', label: 'largest single program', note: 'On time, to spec' },
  { to: 500000, suffix: '+', label: 'books printed a year', note: 'For one college network' },
  { to: 35, label: 'campuses served on one program', note: 'In 13 cities' },
  { to: 50, suffix: '+', label: 'pre-qualified suppliers', note: 'Ready on day one' },
];

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

function Counter({ stat, run, reduce }: { stat: Stat; run: boolean; reduce: boolean | null }) {
  const [value, setValue] = useState(reduce ? stat.to : 0);
  useEffect(() => {
    if (!run || reduce) return;
    const c = animate(0, stat.to, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: setValue });
    return () => c.stop();
  }, [run, reduce, stat.to]);
  return (
    <span>
      {stat.prefix}
      {fmt(value)}
      {stat.suffix}
    </span>
  );
}

export function ProofAtScale() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' });
  const reduce = useReducedMotion();
  const heights = ['100%', '82%', '92%', '74%', '86%'];

  return (
    <div ref={ref} className="grid grid-cols-2 items-end gap-3 md:grid-cols-5 md:gap-5">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={reduce ? false : { y: 60, opacity: 0 }}
          animate={inView ? { y: 0, opacity: 1 } : undefined}
          transition={{ delay: i * 0.12, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className={`flex flex-col justify-end ${i === 4 ? 'col-span-2 md:col-span-1' : ''}`}
        >
          <div
            className="relative flex min-h-[15rem] flex-col justify-end rounded-t-full p-5 pt-16 md:min-h-[22rem]"
            style={{
              height: heights[i],
              background: i === 0 ? 'var(--mx-terracotta)' : 'var(--mx-arch-shade)',
            }}
          >
            <span className="block text-[clamp(1.6rem,2.6vw,2.4rem)] font-extrabold leading-none tracking-tight text-limestone">
              <Counter stat={s} run={inView} reduce={reduce} />
            </span>
            <span className="mt-2 block text-[0.95rem] font-semibold leading-snug text-limestone">{s.label}</span>
            <span className="mt-1 block text-sm text-[color:var(--mx-lapis-20)]" style={i === 0 ? { color: 'var(--mx-limestone)' } : undefined}>
              {s.note}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
