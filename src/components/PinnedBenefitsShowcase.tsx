import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { MANUFACTURER_BENEFITS } from '../data/benefits';
import ErrorBoundary from './ErrorBoundary';

const AsthmaPumpCanvas = lazy(() => import('./AsthmaPumpCanvas'));

export default function PinnedBenefitsShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const scrollProgressRef = useRef<number>(0);
  const dockProgressRef = useRef<number>(0);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [scrollPct, setScrollPct] = useState<number>(0);
  const [dockPct, setDockPct] = useState<number>(0);

  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const scrollableDistance = Math.max(rect.height - viewportH, 1);

      // Progress from 0 when section top hits viewport top, to 1 when section bottom reaches viewport bottom
      const rawProgress = Math.min(Math.max(-rect.top / scrollableDistance, 0), 1);
      scrollProgressRef.current = rawProgress;
      setScrollPct(Math.round(rawProgress * 100));

      // Dock immediately as user enters #benefits so the carton plugs onto the inhaler by Benefit [01]
      const dockStartTop = viewportH * 0.42;
      const dockEndTop = -Math.min(scrollableDistance * 0.04, 64);
      const rawDock = Math.min(
        Math.max((dockStartTop - rect.top) / Math.max(dockStartTop - dockEndTop, 1), 0),
        1
      );
      dockProgressRef.current = rawDock;
      setDockPct(Math.round(rawDock * 100));

      // Determine which benefit block is closest to the upper-middle reading focal line (44% of viewport)
      const focalY = viewportH * 0.44;
      let closestIdx = 0;
      let closestDist = Infinity;

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const center = r.top + r.height * 0.5;
        const dist = Math.abs(center - focalY);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });

      setActiveIndex(closestIdx);
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const jumpToBenefit = (index: number) => {
    const target = itemRefs.current[index];
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const targetY = window.scrollY + rect.top - window.innerHeight * 0.32;
    window.scrollTo({ top: Math.max(targetY, 0), behavior: 'smooth' });
  };

  return (
    <section
      id="benefits"
      ref={sectionRef}
      aria-labelledby="benefits-heading"
      className="relative scroll-mt-16 bg-white"
    >
      {/* Top Editorial Heading matching reference layout */}
      <div className="mx-auto max-w-[1280px] px-6 pt-12 pb-6 sm:px-10 lg:pt-16 lg:pb-2">
        <div className="lg:ml-[46%] lg:pl-12">
          <p className="text-xs font-medium tracking-wide text-[#0B8F81] mb-3">
            MDI Plus Spacer Architecture · Pressurized Metered-Dose Inhaler
          </p>
          <h2
            id="benefits-heading"
            className="font-display text-[clamp(2.25rem,4.2vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#162768] text-balance"
          >
            MDI Manufacturer Benefits
          </h2>
        </div>
      </div>

      {/* Main Split Stage: Pinned Left Vertical 3D Pump + Scrolling Right Content */}
      <div id="how-to-use" className="scroll-mt-20 mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-start">
          {/* Left Stage: Pinned Vertical Asthma Pump (desktop sticky) */}
          <div className="w-full lg:w-[46%] lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] flex flex-col justify-between py-6 lg:py-8">
            <div className="relative h-[42vh] min-h-[320px] w-full lg:h-[calc(100%-3.5rem)]">
              <ErrorBoundary
                fallback={
                  <div className="flex h-full w-full items-center justify-center rounded-xl bg-white p-6">
                    <img
                      src="/assets/aistudio/image_81d83b01.png"
                      alt="MDI Plus asthma inhaler and carton spacer"
                      referrerPolicy="no-referrer"
                      className="max-h-[260px] w-auto object-contain"
                    />
                  </div>
                }
              >
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                      Loading 3D inhaler assembly...
                    </div>
                  }
                >
                  <AsthmaPumpCanvas
                    scrollProgressRef={scrollProgressRef}
                    dockProgressRef={dockProgressRef}
                    activeIndex={activeIndex}
                  />
                </Suspense>
              </ErrorBoundary>
            </div>

            {/* Clean Step Navigation & Scroll Progress Track */}
            <div className="mt-2 flex items-center justify-between gap-4 border-t border-[#E4ECF3] pt-4">
              <div className="flex items-center gap-1.5" role="navigation" aria-label="Benefit index navigation">
                {MANUFACTURER_BENEFITS.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.index}
                      type="button"
                      onClick={() => jumpToBenefit(idx)}
                      aria-label={`Jump to benefit ${item.index}: ${item.title}`}
                      className={`px-2 py-1 text-xs font-medium tabular-nums transition-colors duration-150 rounded cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0FB5A3] ${
                        isActive
                          ? 'bg-[#162768] text-white'
                          : 'text-[#475C78] hover:bg-[#EFF6F8] hover:text-[#162768]'
                      }`}
                    >
                      {item.index}
                    </button>
                  );
                })}
              </div>

              <div className="hidden sm:flex items-center gap-3 text-xs text-[#475C78] tabular-nums shrink-0">
                <span>
                  {dockPct < 20
                    ? 'pMDI Inhaler'
                    : dockPct < 98
                      ? 'Cover Docking'
                      : 'Assembled 360°'}
                </span>
                <div className="h-1 w-20 overflow-hidden rounded-full bg-[#E4ECF3]">
                  <div
                    className="h-full bg-[#0FB5A3] transition-transform duration-150 origin-left"
                    style={{ transform: `scaleX(${Math.max(scrollPct / 100, 0.04)})` }}
                  />
                </div>
                <span className="w-8 text-right">{scrollPct}%</span>
              </div>
            </div>
          </div>

          {/* Right Column: Scrolling Numbered Editorial Content [01] - [08] */}
          <div className="w-full lg:w-[54%] lg:pl-12 pb-20 lg:pb-[24vh]">
            <div className="flex flex-col gap-16 pt-6 lg:gap-[22vh] lg:pt-[14vh]">
              {MANUFACTURER_BENEFITS.map((benefit, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={benefit.index}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    className={`transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                    }`}
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <span className="font-serif text-base italic text-[#0B8F81] tabular-nums">
                        [{benefit.index}]
                      </span>
                      <span className="text-xs font-medium text-[#475C78]">
                        {benefit.category}
                      </span>
                    </div>

                    <h3
                      className={`font-display text-xl sm:text-2xl font-bold tracking-tight transition-colors duration-200 mb-3 ${
                        isActive ? 'text-[#162768]' : 'text-[#475C78]'
                      }`}
                    >
                      {benefit.title}
                    </h3>

                    <p
                      className={`text-xl sm:text-2xl lg:text-[1.75rem] font-normal leading-[1.42] tracking-[-0.015em] transition-colors duration-200 max-w-xl ${
                        isActive ? 'text-[#162768]' : 'text-[#475C78]'
                      }`}
                    >
                      {benefit.description.includes('In-vivo') ? (
                        <>
                          {benefit.description.split('In-vivo')[0]}
                          <em className="italic">In-vivo</em>
                          {benefit.description.split('In-vivo')[1]}
                        </>
                      ) : (
                        benefit.description
                      )}
                    </p>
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
