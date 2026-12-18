import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

export interface NavItemConfig {
  id: string;
  targetId: string;
  shortLabel: string;
  fullLabel: string;
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'spacers',
    targetId: 'what-are-spacers',
    shortLabel: 'SPACERS',
    fullLabel: 'Spacers',
  },
  {
    id: 'watch-video',
    targetId: 'overview',
    shortLabel: 'VIDEO',
    fullLabel: 'Watch Video',
  },
  {
    id: 'patient-benefits',
    targetId: 'patient-benefits',
    shortLabel: 'PATIENT',
    fullLabel: 'Patient Benefits',
  },
  {
    id: 'innovation',
    targetId: 'innovation',
    shortLabel: 'INNOVATION',
    fullLabel: 'Innovation',
  },
  {
    id: 'data',
    targetId: 'data',
    shortLabel: 'DATA',
    fullLabel: 'Data',
  },
  {
    id: 'manufacturer-benefits',
    targetId: 'benefits',
    shortLabel: 'MANUFACTURER',
    fullLabel: 'Manufacturer Benefits',
  },
  {
    id: 'how-to-use',
    targetId: 'how-to-use',
    shortLabel: 'HOW TO',
    fullLabel: 'How To Use',
  },
];

interface NavRibbonItemProps {
  item: NavItemConfig;
  isActive: boolean;
  isHovered: boolean;
  onHoverChange: (hovered: boolean) => void;
  onSelect: (item: NavItemConfig) => void;
}

function NavRibbonItem({
  item,
  isActive,
  isHovered,
  onHoverChange,
  onSelect,
}: NavRibbonItemProps) {
  const shortMeasureRef = useRef<HTMLSpanElement>(null);
  const fullMeasureRef = useRef<HTMLSpanElement>(null);
  const [widths, setWidths] = useState<{ short: number; full: number }>({
    short: 0,
    full: 0,
  });

  useLayoutEffect(() => {
    const measure = () => {
      const shortW = shortMeasureRef.current?.getBoundingClientRect().width ?? 0;
      const fullW = fullMeasureRef.current?.getBoundingClientRect().width ?? 0;
      if (shortW > 0 && fullW > 0) {
        setWidths({
          short: Math.ceil(shortW),
          full: Math.ceil(fullW),
        });
      }
    };

    measure();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, [item.shortLabel, item.fullLabel]);

  const showExpanded = isHovered;
  const targetWidth = showExpanded
    ? widths.full || undefined
    : widths.short || undefined;

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onFocus={() => onHoverChange(true)}
      onBlur={() => onHoverChange(false)}
      aria-current={isActive ? 'page' : undefined}
      className="relative flex h-full items-center justify-center px-2.5 xl:px-3.5 font-sans text-[13px] xl:text-sm whitespace-nowrap shrink-0 cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0FB5A3]"
    >
      {/* Hidden measurement spans so width transitions cleanly without wrapping */}
      <span
        ref={shortMeasureRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed -top-96 left-0 font-sans text-[13px] xl:text-sm font-medium tracking-[0.02em] whitespace-nowrap"
      >
        {item.shortLabel}
      </span>
      <span
        ref={fullMeasureRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed -top-96 left-0 font-sans text-[13px] xl:text-sm font-semibold tracking-normal whitespace-nowrap"
      >
        {item.fullLabel}
      </span>

      {/* Animated label slot: compact name at rest, expands on hover, colored text emerges from middle */}
      <span
        style={targetWidth ? { width: `${targetWidth}px` } : undefined}
        className="relative inline-flex h-6 items-center justify-center overflow-hidden transition-[width] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
      >
        {/* Existing base text */}
        <span
          aria-hidden={showExpanded}
          className={`inline-block font-medium tracking-[0.02em] whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            showExpanded
              ? 'opacity-0 scale-90'
              : isActive
                ? 'opacity-100 scale-100 text-[#0B8F81] font-semibold'
                : 'opacity-100 scale-100 text-[#162768]'
          }`}
        >
          {item.shortLabel}
        </span>

        {/* Next-color full name emerging from the center outward (text color only, no background) */}
        <span
          aria-hidden={!showExpanded}
          className={`nav-middle-reveal absolute inset-0 flex items-center justify-center font-semibold tracking-normal text-[#0B8F81] whitespace-nowrap ${
            showExpanded ? 'is-revealed' : ''
          }`}
        >
          {item.fullLabel}
        </span>
      </span>
    </button>
  );
}

export default function Navbar() {
  const [activeId, setActiveId] = useState<string>('watch-video');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [isOverLightSection, setIsOverLightSection] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 120;
      let current = 'watch-video';

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.targetId);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (scrollPos >= top) {
          current = item.id;
        }
      }

      setActiveId(current);

      const heroEl = document.getElementById('overview');
      if (heroEl) {
        const heroBottom = heroEl.getBoundingClientRect().bottom;
        setIsOverLightSection(heroBottom <= 64);
      } else {
        setIsOverLightSection(window.scrollY > 360);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTarget = (targetId: string, navId?: string) => {
    if (navId) {
      setActiveId(navId);
    }
    setMobileOpen(false);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="pointer-events-none fixed top-0 inset-x-0 z-40 overflow-x-clip">
      <div className="flex w-full items-center justify-between pt-3.5 sm:pt-4">
        {/* Left Zone: Floating Brand Logo directly over background (disconnected from right bar) */}
        <div className="pointer-events-auto pl-5 sm:pl-8 lg:pl-10 shrink-0">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('overview', 'watch-video');
            }}
            aria-label="MDI Plus home"
            className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0FB5A3] ${
              isOverLightSection
                ? 'bg-white/95 shadow-sm border border-[#D8E4EE]'
                : 'bg-transparent'
            }`}
          >
            {/* MDI PLUS Stacked Wordmark */}
            <span className="flex flex-col leading-none">
              <span
                className={`font-display text-[17px] sm:text-[19px] font-extrabold tracking-[0.06em] transition-colors duration-200 ${
                  isOverLightSection ? 'text-[#162768]' : 'text-white'
                }`}
              >
                MDI
              </span>
              <span
                className={`font-display text-[9px] sm:text-[10px] font-medium tracking-[0.34em] mt-0.5 transition-colors duration-200 ${
                  isOverLightSection ? 'text-[#475C78]' : 'text-slate-200'
                }`}
              >
                PLUS
              </span>
            </span>

            {/* Circular Teal Plus Swirl Emblem */}
            <svg
              viewBox="0 0 44 44"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-8 w-8 sm:h-9 sm:w-9 shrink-0"
            >
              <circle
                cx="22"
                cy="22"
                r="20"
                stroke={isOverLightSection ? '#162768' : '#FFFFFF'}
                strokeWidth="2.2"
              />
              <path
                d="M9 17C14 9 27 7 35 15"
                stroke={isOverLightSection ? '#475C78' : '#FFFFFF'}
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.8"
              />
              <path
                d="M35 27C30 35 17 37 9 29"
                stroke={isOverLightSection ? '#475C78' : '#FFFFFF'}
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.8"
              />
              <rect x="19" y="12.5" width="6" height="19" rx="2.6" fill="#0FB5A3" />
              <rect x="12.5" y="19" width="19" height="6" rx="2.6" fill="#0FB5A3" />
            </svg>
          </a>
        </div>

        {/* Right Zone (Desktop): Floating Sharp Slanted Light Nav Ribbon + Slanted CTA */}
        <div className="pointer-events-auto hidden lg:flex h-12 items-stretch">
          {/* Slanted Light Nav Ribbon */}
          <div className="relative flex items-stretch pl-11 pr-4 xl:pl-12 xl:pr-6">
            {/* Continuous skewed background slab for razor-sharp acute diagonal edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-[17px] -right-12 -skew-x-[34deg] origin-center bg-gradient-to-r from-[#E6EEF3] via-[#F6FAFB] to-[#EFF5F7] border-b border-[#162768]/10"
            />

            <nav
              aria-label="Primary navigation"
              className="relative z-10 flex items-stretch"
            >
              {NAV_ITEMS.map((item) => (
                <NavRibbonItem
                  key={item.id}
                  item={item}
                  isActive={activeId === item.id}
                  isHovered={hoveredId === item.id}
                  onHoverChange={(hovered) =>
                    setHoveredId(hovered ? item.id : null)
                  }
                  onSelect={(selected) =>
                    scrollToTarget(selected.targetId, selected.id)
                  }
                />
              ))}
            </nav>
          </div>

          {/* Slanted Deep Navy CTA Block ("Contact Us") */}
          <div className="group relative flex items-stretch">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-[17px] -right-14 -skew-x-[34deg] origin-center bg-[#162768] group-hover:bg-[#0B8F81] transition-colors duration-200"
            />
            <button
              type="button"
              onClick={() => scrollToTarget('contact')}
              className="relative z-10 flex items-center justify-center pl-11 pr-7 xl:pl-12 xl:pr-9 font-display text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
            >
              Contact Us
            </button>
          </div>
        </div>

        {/* Right Zone (Mobile / Tablet < lg): Floating Sharp Slanted CTA + Menu Toggle */}
        <div className="pointer-events-auto flex lg:hidden h-11 items-stretch">
          <div className="group relative flex items-stretch">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-[15px] -right-8 -skew-x-[34deg] origin-center bg-[#162768] group-hover:bg-[#0B8F81] transition-colors"
            />
            <button
              type="button"
              onClick={() => scrollToTarget('contact')}
              className="relative z-10 flex items-center pl-9 pr-4 sm:pr-5 font-display text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact Us
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="relative z-10 flex h-full min-w-[46px] items-center justify-center bg-[#EFF5F7] px-3.5 text-[#162768] hover:text-[#0B8F81] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile primary navigation"
          className="pointer-events-auto lg:hidden mt-2 mx-4 rounded-xl border border-[#D8E4EE] bg-white px-5 py-3 shadow-xl"
        >
          <div className="flex flex-col divide-y divide-[#EEF3F7]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToTarget(item.targetId, item.id)}
                  className={`flex min-h-[44px] items-center justify-between py-2.5 text-left font-sans text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#0B8F81] font-semibold'
                      : 'text-[#162768] hover:text-[#0B8F81]'
                  }`}
                >
                  <span>{item.fullLabel}</span>
                  <span className="text-xs font-medium tracking-wide text-[#475C78]">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
