import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MessageCircle, MoveRight } from 'lucide-react';
import { WebGLShader } from '@/components/ui/web-gl-shader';

/**
 * Brand version of the 21st.dev "animated-hero" (tommyjepsen).
 * Keeps the rotating headline word with the same spring, adapted to Arcade v1.0:
 * left aligned, Manrope 800, Lapis ground with the brand shader behind it,
 * pill buttons, and the rotating word cycles through what Maximus buys.
 */

const words = ['everything you buy.', 'textbooks.', 'uniforms.', 'corporate gifts.', 'laptops.', 'packaging.', 'event kits.'];

interface Props {
  quoteHref: string;
  talkHref: string;
}

export function Hero({ quoteHref, talkHref }: Props) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % words.length), index === 0 ? 3200 : 2000);
    return () => clearTimeout(id);
  }, [index, reduce]);

  return (
    <div className="section--inverse relative isolate overflow-hidden bg-lapis text-limestone">
      <WebGLShader className="-z-10" />
      <div className="container relative pb-28 pt-14 md:pb-40 md:pt-24">
        <span className="eyebrow">For Pakistan's schools, universities, hospitals and corporates</span>
        <h1 className="m-0 max-w-[14ch] text-[clamp(2rem,8.6vw,5.75rem)] leading-[1.02] text-limestone">
          <span className="block">One PO for</span>
          <span className="relative block h-[1.1em] overflow-hidden" aria-live="off">
            <span className="sr-only">{words[0]}</span>
            {words.map((w, i) => (
              <motion.span
                key={w}
                aria-hidden="true"
                className="absolute left-0 top-0 whitespace-nowrap text-limestone"
                initial={false}
                transition={{ type: 'spring', stiffness: 50 }}
                animate={
                  index === i
                    ? { y: 0, opacity: 1 }
                    : { y: index > i ? '-110%' : '110%', opacity: 0 }
                }
              >
                {w === 'everything you buy.' ? w : <span className="text-[color:var(--mx-terracotta-60)]">{w}</span>}
              </motion.span>
            ))}
          </span>
        </h1>
        <p className="lede mt-6">
          Maximus takes the long tail of your buying off your desk. The uniforms, gifts, print runs and event kits that eat
          admin time out of all proportion to their spend, run by one partner. One PO, one point of contact, one invoice.
        </p>
        <div className="btn-row">
          <a href={quoteHref} className="btn btn--primary">
            Build an RFQ <MoveRight className="h-5 w-5" aria-hidden="true" />
          </a>
          <a href={talkHref} className="btn btn--ghost">
            Start a conversation <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
