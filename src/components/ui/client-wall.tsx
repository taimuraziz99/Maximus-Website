import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';

/** Client wall: logos drift in scattered, then settle into a row of arches as you scroll. */

interface Client {
  name: string;
  logo: string;
  w?: number;
  h?: number;
}

function Tile({ c, i, progress, k }: { c: Client; i: number; progress: MotionValue<number>; k: number }) {
  const dx = [-60, 40, -30, 70, -50, 30, -70, 50][i % 8] * k;
  const dy = [80, -40, 120, -70, 60, -90, 100, -30][i % 8] * k;
  const rot = [-8, 6, -4, 9, -6, 5, -9, 7][i % 8];
  const x = useTransform(progress, [0, 0.55], [dx, 0]);
  const y = useTransform(progress, [0, 0.55], [dy, 0]);
  const rotate = useTransform(progress, [0, 0.55], [rot, 0]);
  const radius = useTransform(progress, [0.35, 0.7], ['0%', '50%']);
  return (
    <motion.li
      style={{ x, y, rotate }}
      className="list-none"
    >
      <motion.div
        style={{ borderTopLeftRadius: radius, borderTopRightRadius: radius }}
        className="flex aspect-[4/5] items-center justify-center border border-[color:var(--color-line)] bg-[#FBF8F2] p-5 pt-10 md:p-8 md:pt-14"
      >
        <img src={c.logo} alt="" width={c.w} height={c.h} loading="lazy" decoding="async" className="max-h-20 w-auto max-w-[88%] object-contain mix-blend-multiply md:max-h-28" />
      </motion.div>
      <span className="mt-3 block text-center text-sm font-semibold text-[color:var(--color-text-muted)]">{c.name}</span>
    </motion.li>
  );
}

export function ClientWall({ clients }: { clients: Client[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  // Reduced motion: drive every tile from a fixed, fully settled value, so the
  // server-rendered scatter is replaced by the arch grid as soon as React mounts.
  const settled = useMotionValue(1);
  const progress = reduce ? settled : scrollYProgress;
  // Smaller scatter on phones so tiles never push past the screen edge.
  const [k, setK] = useState(1);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 40rem)');
    const set = () => setK(mq.matches ? 0.25 : 1);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);
  return (
    <ul ref={ref} className="m-0 grid grid-cols-2 gap-4 p-0 sm:grid-cols-3 md:grid-cols-5 md:gap-6" style={{ overflowX: 'clip', overflowY: 'visible', paddingBlock: '0.5rem' }}>
      {clients.map((c, i) => (
        <Tile key={c.name} c={c} i={i} progress={progress} k={k} />
      ))}
    </ul>
  );
}
