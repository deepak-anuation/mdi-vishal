import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { PATIENT_BENEFITS } from '../data/benefits';

export function PatientBenefitsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const rowRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;

    const updateActiveRow = () => {
      const rows = rowRefs.current;
      if (!rows.length) return;

      const focusY = window.innerHeight * 0.44;
      let closestIdx = 0;
      let smallestDist = Number.POSITIVE_INFINITY;

      rows.forEach((row, idx) => {
        if (!row) return;
        const rect = row.getBoundingClientRect();
        const rowCenter = rect.top + rect.height / 2;
        const dist = Math.abs(rowCenter - focusY);
        if (dist < smallestDist) {
          smallestDist = dist;
          closestIdx = idx;
        }
      });

      setActiveIndex(closestIdx);
    };

    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveRow);
    };

    updateActiveRow();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const scrollToBenefit = (index: number) => {
    const target = rowRefs.current[index];
    if (!target) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  };

  return (
    <section
      id="patient-benefits"
      aria-labelledby="patient-benefits-heading"
      className="scroll-mt-16 bg-[#EEF3F9]"
    >
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-28">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* LEFT STICKY COLUMN: Mirrors the editorial layout of the reference image */}
          <div className="lg:sticky lg:top-28 lg:col-span-4">
            <h2
              id="patient-benefits-heading"
              className="font-display text-4xl font-bold tracking-tight text-[#162768] sm:text-[2.75rem] lg:leading-[1.08]"
            >
              MDI Plus
              <span className="mt-1 block font-serif font-normal italic tracking-normal text-[#0B8F81]">
                Patient benefits
              </span>
            </h2>

            <p className="mt-5 max-w-xs text-[15px] leading-[1.7] text-[#475C78]">
              We help patients get consistent aerosol therapy by transforming the supplied pMDI carton into an always-ready holding spacer.
            </p>
          </div>

          {/* RIGHT SCROLLING COLUMN: Hairline-divided rows scrolling up one-by-one */}
          <div id="data" className="scroll-mt-20 lg:col-span-8">
            <div className="divide-y divide-[#D5E1EE] border-b border-[#D5E1EE]">
              {PATIENT_BENEFITS.map((benefit, index) => {
                const isActive = index === activeIndex;

                return (
                  <article
                    key={benefit.id}
                    id={benefit.id}
                    ref={(el) => {
                      rowRefs.current[index] = el;
                    }}
                    onClick={() => scrollToBenefit(index)}
                    className={`cursor-pointer scroll-mt-24 py-12 transition-[opacity,transform] duration-300 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none sm:py-14 lg:py-16 ${
                      index === 0 ? 'pt-2 sm:pt-2 lg:pt-2' : ''
                    } ${
                      isActive
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-1 opacity-45 hover:opacity-80'
                    }`}
                  >
                    <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-12 sm:gap-8">
                      {/* Circle icon + Benefit Title */}
                      <div className="flex items-center gap-4 sm:col-span-5">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                            isActive
                              ? 'bg-[#0FB5A3]/15 text-[#0B8F81]'
                              : 'bg-white text-[#475C78]'
                          }`}
                          aria-hidden="true"
                        >
                          <Check className="h-4 w-4 stroke-[2.2]" />
                        </div>
                        <h3 className="font-display text-base font-medium leading-snug text-[#162768] sm:text-[17px]">
                          {benefit.title}
                        </h3>
                      </div>

                      {/* Description column */}
                      <div className="sm:col-span-7">
                        <p className="text-[15px] leading-[1.7] text-[#475C78]">
                          {benefit.description}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
