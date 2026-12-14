import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { BookOpen, Gift, Megaphone, Shirt, Package, ClipboardList } from 'lucide-react';

/**
 * "The arcade opens": a scroll-driven section. A row of closed arches rises,
 * each one opens to reveal a category, and the keystone drops into place last.
 */

const items = [
  { name: 'Printing and publishing', line: 'Textbooks to company profiles', href: '/capabilities/printing-publishing/', Icon: BookOpen },
  { name: 'Corporate gifting', line: 'Sampled, branded, delivered', href: '/capabilities/corporate-gifting/', Icon: Gift },
  { name: 'Promotional print and POS', line: 'Every branch, same day', href: '/capabilities/promotional-print-pos/', Icon: Megaphone },
  { name: 'Uniforms and apparel', line: 'One spec for every department', href: '/capabilities/uniforms-apparel/', Icon: Shirt },
  { name: 'Packaging at scale', line: 'Cartons to retail boxes', href: '/capabilities/packaging/', Icon: Package },
  { name: 'Monthly consumables', line: 'One recurring order', href: '/capabilities/office-consumables/', Icon: ClipboardList },
];

function Arch({ i, progress, item, keystone }: { i: number; progress: MotionValue<number>; item: (typeof items)[number]; keystone?: boolean }) {
  const n = items.length;
  const start = 0.06 + (i / n) * 0.62;
  const end = start + 0.16;
  const y = useTransform(progress, [start, end], ['38%', '0%']);
  const fill = useTransform(progress, [start, end], ['var(--mx-arch-shade)', 'var(--mx-limestone)']);
  const content = useTransform(progress, [start + 0.06, end], [0, 1]);
  const ksY = useTransform(progress, [0.78, 0.92], ['-220%', '0%']);
  const ksOpacity = useTransform(progress, [0.78, 0.84], [0, 1]);
  const { Icon } = item;
  return (
    <motion.div style={{ y }} className="relative">
      {keystone && (
        <motion.div
          style={{ y: ksY, opacity: ksOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-2.25rem] z-10 -ml-5 h-7 w-10 bg-terracotta [clip-path:polygon(0_0,100%_0,82%_100%,18%_100%)] md:top-[-3rem] md:-ml-7 md:h-10 md:w-14"
        />
      )}
    <motion.a
      href={item.href}
      style={{ backgroundColor: fill }}
      className="group relative flex aspect-[1/2] flex-col justify-end overflow-hidden rounded-t-full p-4 text-basalt no-underline md:p-5"
    >
      <motion.span style={{ opacity: content }} className="flex flex-col gap-2">
        <Icon className="h-6 w-6 text-brick md:h-7 md:w-7" aria-hidden="true" />
        <span className="text-[0.95rem] font-extrabold leading-tight tracking-tight text-lapis md:text-lg">{item.name}</span>
        <span className="hidden text-sm text-[color:var(--color-text-muted)] md:block">{item.line}</span>
      </motion.span>
    </motion.a>
    </motion.div>
  );
}

export function ArcadeOpens() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const endCopy = useTransform(scrollYProgress, [0.86, 0.96], [0, 1]);

  if (reduce) {
    return (
      <section className="section--inverse bg-lapis py-20 text-limestone">
        <div className="container">
          <h2 className="text-limestone">Twelve categories. One way in.</h2>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-6">
            {items.map((item) => (
              <a key={item.href} href={item.href} className="flex aspect-[3/5] flex-col justify-end rounded-t-full bg-limestone p-4 no-underline">
                <span className="font-extrabold text-lapis">{item.name}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="section--inverse relative h-[320vh] bg-lapis text-limestone" aria-labelledby="arcade-title">
      <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden pb-[5vh] pt-[clamp(3rem,10vh,6rem)]">
        <div className="container">
          <div>
            <span className="eyebrow">Capabilities</span>
            <h2 id="arcade-title" className="max-w-[18ch] text-limestone">
              Behind one door, twelve categories.
            </h2>
          </div>
          <motion.p style={{ opacity: endCopy }} className="lede !mt-2 max-w-xl">
            One PO, one point of contact and one invoice for all of them. <a href="/capabilities/" className="font-bold">See all twelve categories</a>
          </motion.p>
        </div>
        <div className="container relative">
          <div className="grid grid-cols-3 gap-3 md:grid-cols-6 md:gap-5">
            {items.map((item, i) => (
              <Arch key={item.href} i={i} progress={scrollYProgress} item={item} keystone={i === 1} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
