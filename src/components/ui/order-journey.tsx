import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

/**
 * Order journey: a scroll story. Stage text scrolls on one side while a sticky
 * arch window on the other side changes scene for each stage.
 */

export interface Stage {
  n: string;
  title: string;
  time: string;
  body: string;
  points: string[];
}

const L = 'var(--mx-lapis)';
const S = 'var(--mx-arch-shade)';
const T = 'var(--mx-terracotta)';
const C = 'var(--mx-limestone)';
const K = 'var(--mx-sky)';

/* Simple geometric scenes in the Arcade graphic language, one per stage. */
function Scene({ i }: { i: number }) {
  const common = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 } };
  switch (i) {
    case 0: // request arrives
      return (
        <motion.g {...common}>
          <rect x="90" y="110" width="220" height="280" fill={C} />
          {[150, 180, 210, 240, 270].map((y, k) => (
            <rect key={y} x="120" y={y} width={k % 2 ? 120 : 160} height="12" fill={K} />
          ))}
          <rect x="120" y="320" width="90" height="34" rx="17" fill={T} />
          <path d="M250 70 h40 l-7 26 h-26 z" fill={T} />
        </motion.g>
      );
    case 1: // spec and samples
      return (
        <motion.g {...common}>
          {[0, 1, 2].map((k) => (
            <g key={k} transform={`translate(${70 + k * 92} 200)`}>
              <path d="M0 190 V40 A38 38 0 0 1 76 40 V190 Z" fill={k === 1 ? C : S} />
              {k === 1 && <path d="M22 90 l14 14 l26 -30" stroke={T} strokeWidth="9" fill="none" strokeLinecap="round" />}
            </g>
          ))}
        </motion.g>
      );
    case 2: // approval
      return (
        <motion.g {...common}>
          <rect x="110" y="120" width="180" height="230" fill={C} />
          {[160, 190, 220].map((y) => (
            <rect key={y} x="135" y={y} width="130" height="10" fill={K} />
          ))}
          <circle cx="250" cy="300" r="44" fill={T} />
          <path d="M228 300 l16 16 l30 -34" stroke={C} strokeWidth="9" fill="none" strokeLinecap="round" />
        </motion.g>
      );
    case 3: // production across suppliers
      return (
        <motion.g {...common}>
          {[0, 1, 2, 3].map((k) => (
            <g key={k}>
              {Array.from({ length: 3 + (k % 2) * 2 }).map((_, r) => (
                <motion.rect
                  key={r}
                  x={78 + k * 64}
                  width="52"
                  height="18"
                  fill={r % 2 ? K : C}
                  initial={{ y: 390, opacity: 0 }}
                  animate={{ y: 372 - r * 22, opacity: 1 }}
                  transition={{ delay: 0.1 + r * 0.12 + k * 0.05 }}
                />
              ))}
            </g>
          ))}
          <path d="M100 150 h200" stroke={S} strokeWidth="10" />
          {[0, 1, 2, 3].map((k) => (
            <circle key={k} cx={104 + k * 64} cy="150" r="13" fill={k === 0 ? T : C} />
          ))}
        </motion.g>
      );
    case 4: // quality control
      return (
        <motion.g {...common}>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <rect key={k} x={84 + (k % 3) * 84} y={170 + Math.floor(k / 3) * 100} width="64" height="80" fill={k === 4 ? S : C} />
          ))}
          <circle cx="255" cy="215" r="52" fill="none" stroke={T} strokeWidth="12" />
          <path d="M292 252 l40 40" stroke={T} strokeWidth="14" strokeLinecap="round" />
        </motion.g>
      );
    case 5: // consolidated delivery
      return (
        <motion.g {...common}>
          <motion.path
            d="M70 330 C 140 330, 140 210, 210 210 S 280 110, 330 110"
            stroke={C}
            strokeWidth="6"
            strokeDasharray="10 12"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2 }}
          />
          <rect x="44" y="306" width="56" height="44" fill={T} />
          {[
            [210, 210],
            [330, 110],
            [150, 260],
          ].map(([x, y], k) => (
            <path key={k} d={`M${x - 22} ${y + 26} V${y - 4} A22 22 0 0 1 ${x + 22} ${y - 4} V${y + 26} Z`} fill={k === 1 ? C : K} />
          ))}
        </motion.g>
      );
    default: // documented and reviewed
      return (
        <motion.g {...common}>
          {[0, 1, 2, 3, 4].map((k) => (
            <motion.path
              key={k}
              d={`M${80 + k * 52} 370 V${300 - k * 34} A20 20 0 0 1 ${120 + k * 52} ${300 - k * 34} V370 Z`}
              fill={k === 4 ? T : C}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              style={{ transformOrigin: 'bottom', transformBox: 'fill-box' }}
              transition={{ delay: k * 0.1, duration: 0.6 }}
            />
          ))}
          <rect x="80" y="388" width="260" height="6" fill={K} />
        </motion.g>
      );
  }
}

export function OrderJourney({ stages }: { stages: Stage[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start center', 'end center'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="relative grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
      <div className="sticky top-0 z-10 -mx-[var(--gutter)] self-start bg-limestone px-[var(--gutter)] py-3 md:top-[12vh] md:mx-0 md:bg-transparent md:px-0 md:py-0">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[8rem] overflow-hidden rounded-t-full bg-lapis md:max-w-[26rem]">
          <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <AnimatePresence mode="wait">
              <Scene key={active} i={active} />
            </AnimatePresence>
          </svg>
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-basalt/0 p-4 text-limestone md:p-6">
            <span className="text-xs font-extrabold uppercase tracking-widest text-sky md:text-sm">Stage {stages[active].n}</span>
            <span className="hidden text-sm font-semibold md:inline">{stages[active].time}</span>
          </div>
        </div>
        <div className="mx-auto mt-4 hidden h-1.5 max-w-[26rem] bg-[color:var(--mx-lapis-20)] md:block">
          <motion.div className="h-full origin-left bg-terracotta" style={reduce ? { scaleX: 1 } : { scaleX: progress }} />
        </div>
      </div>

      <ol className="m-0 list-none p-0">
        {stages.map((s, i) => (
          <li
            key={s.n}
            data-i={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="flex min-h-[62vh] flex-col justify-center border-t border-[color:var(--color-line)] py-10 first:border-t-0 md:min-h-[78vh]"
          >
            <div
              className={`border-l-4 pl-5 transition-colors duration-300 md:pl-7 ${active === i ? 'border-terracotta' : 'border-transparent'}`}
              aria-current={active === i ? 'step' : undefined}
            >
              <span className="eyebrow">
                {s.n} &middot; {s.time}
              </span>
              <h2 className="text-[clamp(1.75rem,3.6vw,2.75rem)]">{s.title}</h2>
              <p className="lede">{s.body}</p>
              <ul className="check-list mt-6">
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
