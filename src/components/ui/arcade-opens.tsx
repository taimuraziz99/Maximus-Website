import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { BookOpen, Gift, Shirt, Package, Armchair, ClipboardList } from 'lucide-react';

/**
 * "The arcade opens": a row of closed arches rises, each one opens to reveal
 * a category, and the keystone drops into place last.
 */

const items = [
  { name: 'Printing and publishing', line: 'Textbooks, brochures, annual reports, stationery', href: '/capabilities/printing-publishing/', Icon: BookOpen },
  { name: 'Corporate gifting', line: 'Premium gifts, event giveaways, branded merchandise', href: '/capabilities/corporate-gifting/', Icon: Gift },
  { name: 'Uniforms and apparel', line: 'Staff uniforms, school wear, branded apparel', href: '/capabilities/uniforms-apparel/', Icon: Shirt },
  { name: 'Packaging at scale', line: 'Cartons, mailer boxes, retail and food packaging', href: '/capabilities/packaging/', Icon: Package },
  { name: 'Furniture and fit-out', line: 'Workstations, conference rooms, classroom and hostel furniture', href: '/capabilities/furniture-fit-out/', Icon: Armchair },
  { name: 'Monthly consumables', line: 'Stationery, pantry, cleaning, monthly restock', href: '/capabilities/office-consumables/', Icon: ClipboardList },
];

function Arch({ i, open, item, keystone, reduce }: { i: number; open: boolean; item: (typeof items)[number]; keystone?: boolean; reduce: boolean | null }) {
  const { Icon } = item;
  const delay = reduce ? 0 : i * 0.12;
  const t = reduce ? { duration: 0 } : { delay, duration: 0.7, ease: [0.16, 1, 0.3, 1] as const };
  return (
    <motion.div initial={reduce ? false : { y: 48 }} animate={open ? { y: 0 } : undefined} transition={t} className="relative">
      {keystone && (
        <motion.div
          initial={reduce ? false : { y: '-220%', opacity: 0 }}
          animate={open ? { y: '0%', opacity: 1 } : undefined}
          transition={reduce ? { duration: 0 } : { delay: 0.12 * items.length + 0.2, type: 'spring', stiffness: 160, damping: 16 }}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-2.25rem] z-10 -ml-5 h-7 w-10 bg-terracotta [clip-path:polygon(0_0,100%_0,82%_100%,18%_100%)] md:top-[-3rem] md:-ml-7 md:h-10 md:w-14"
        />
      )}
      <a
        href={item.href}
        className="group relative flex aspect-[4/5] flex-col justify-end md:aspect-[1/2] overflow-hidden rounded-t-full bg-limestone p-4 text-basalt no-underline transition-transform hover:-translate-y-1 md:p-5"
      >
        {/* Closed state: a lapis shade over the limestone arch that fades away, so the text always sits on limestone. */}
        <motion.span
          aria-hidden="true"
          initial={reduce ? false : { opacity: 1 }}
          animate={open ? { opacity: 0 } : undefined}
          transition={t}
          className="pointer-events-none absolute inset-0 z-10 bg-[color:var(--mx-arch-shade)]"
        />
        <motion.span
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={open ? { opacity: 1, y: 0 } : undefined}
          transition={reduce ? { duration: 0 } : { delay: delay + 0.3, duration: 0.5 }}
          className="flex flex-col gap-2"
        >
          <Icon className="h-6 w-6 text-brick md:h-7 md:w-7" aria-hidden="true" />
          <span className="text-[0.95rem] md:min-h-[2.5em] font-extrabold leading-tight tracking-tight text-lapis md:text-lg">{item.name}</span>
          <span className="block text-[0.8125rem] leading-snug text-[color:var(--color-text-muted)] md:min-h-[6em] md:text-sm md:leading-normal">{item.line}</span>
        </motion.span>
      </a>
    </motion.div>
  );
}

/**
 * No scroll pin: the section scrolls like any other. The arches rise and open
 * in sequence the moment the row enters the viewport, then the keystone drops.
 */
export function ArcadeOpens() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const open = useInView(ref, { once: true, margin: '0px 0px -25% 0px' }) || !!reduce;

  return (
    <section className="section section--inverse bg-lapis text-limestone" aria-labelledby="arcade-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Capabilities</span>
          <h2 id="arcade-title" className="max-w-[18ch] text-limestone">
            Behind one door, twelve categories.
          </h2>
          <p className="lede">
            Different products, different specs. One relationship. <a href="/capabilities/" className="font-bold">See all twelve categories</a>
          </p>
        </div>
        <div ref={ref} className="mt-12 grid grid-cols-2 gap-3 md:mt-16 md:grid-cols-6 md:gap-5">
          {items.map((item, i) => (
            <Arch key={item.href} i={i} open={open} item={item} keystone={i === 1} reduce={reduce} />
          ))}
        </div>
      </div>
    </section>
  );
}
