import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ExternalLink, Pause, Play } from 'lucide-react';

export default function HeroVideoBanner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const isPlayingRef = useRef<boolean>(true);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsPlaying(false);
      isPlayingRef.current = false;
    }

    let width = 1280;
    let height = 640;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(parent.clientWidth, 320);
      height = Math.max(parent.clientHeight, 440);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const plumes = Array.from({ length: 5 }, (_, i) => ({
      phase: i * 1.35,
      speed: 0.14 + i * 0.03,
      yRatio: 0.22 + i * 0.15,
      radiusRatio: 0.34 + (i % 3) * 0.1,
      hue: i % 2 === 0 ? 'rgba(15, 181, 163, 0.20)' : 'rgba(71, 92, 120, 0.22)',
    }));

    const droplets = Array.from({ length: 38 }, (_, i) => ({
      x: ((i * 97) % 1000) / 1000,
      y: ((i * 53) % 1000) / 1000,
      r: 1.5 + (i % 5) * 1.05,
      vx: 0.00018 + (i % 4) * 0.00007,
      vy: -0.00008 + ((i % 3) - 1) * 0.00005,
      alpha: 0.14 + (i % 4) * 0.07,
    }));

    let rafId = 0;
    let t = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (isPlayingRef.current) {
        t += dt;
      }

      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, '#0E1A47');
      bg.addColorStop(0.5, '#162768');
      bg.addColorStop(1, '#1B2F78');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (const plume of plumes) {
        const cx = width * (0.5 + 0.36 * Math.sin(t * plume.speed + plume.phase));
        const cy = height * (plume.yRatio + 0.08 * Math.cos(t * plume.speed * 0.8 + plume.phase));
        const rad = Math.max(width, height) * plume.radiusRatio;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, plume.hue);
        g.addColorStop(0.55, 'rgba(15, 181, 163, 0.06)');
        g.addColorStop(1, 'rgba(14, 26, 71, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.save();
      ctx.lineWidth = 1.25;
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(45, 212, 191, ${0.08 + w * 0.03})`;
        const baseY = height * (0.36 + w * 0.16);
        for (let x = 0; x <= width; x += 24) {
          const y =
            baseY +
            Math.sin(x * 0.004 + t * (0.65 + w * 0.18) + w) * (24 + w * 10) +
            Math.cos(x * 0.002 - t * 0.4) * 14;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      for (const d of droplets) {
        if (isPlayingRef.current) {
          d.x = (d.x + d.vx * (dt * 60)) % 1;
          d.y = (d.y + d.vy * (dt * 60) + 1) % 1;
        }
        ctx.beginPath();
        ctx.arc(d.x * width, d.y * height, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(153, 246, 228, ${d.alpha})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="overview"
      aria-labelledby="hero-banner-heading"
      className="relative overflow-hidden bg-[#0E1A47] text-white"
    >
      {/* Background Video Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0E1A47]/92 via-[#162768]/75 to-[#0E1A47]/55"
        />
      </div>

      {/* Balanced 2-Column Hero Layout: Editorial Copy Left + Uncropped Capital "M" Right */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 pt-24 pb-16 sm:px-10 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content Column */}
          <div className="lg:col-span-7">
            <p className="mb-3 text-sm font-semibold tracking-wide text-[#2DD4BF]">
              Best practice is to use a spacer
            </p>

            <h1
              id="hero-banner-heading"
              className="font-display text-[clamp(2.25rem,4.2vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white text-balance mb-6"
            >
              <span className="text-[#2DD4BF]">Carton</span>{' '}
              <span>Doubles As A</span>{' '}
              <span className="text-[#2DD4BF]">Spacer</span>
              <span>...</span>
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-200 mb-6 max-w-xl">
              Our patented innovation enables the carton/box to be utilised as a
              spacer, enabling better compliance, delivery and ease of use. As
              stated by GINA (Global Initiative for Asthma), use of a spacer
              improves delivery and with an Inhaled Corticosteroid (ICS) reduces
              the potential for side-effects.
            </p>

            <div className="mb-8 border-t border-white/15 pt-4 text-xs sm:text-sm leading-relaxed text-slate-300 max-w-xl">
              <p className="font-medium text-white">
                Global Strategy for Asthma Management and Prevention (2022 update) p.89
              </p>
              <a
                href="https://ginasthma.org/wp-content/uploads/2022/07/GINA-Main-Report-2022-FINAL-22-07-01-WMS.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 text-[#2DD4BF] hover:text-[#5EEAD4] underline underline-offset-4 break-all transition-colors"
              >
                <span>GINA Main Report (2022) — Reference PDF</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('benefits')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0B8F81] rounded-lg hover:bg-[#0FB5A3] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Show Video</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
             
            </div>
          </div>

          {/* Right Visual Column: Full Uncropped Modern Capital "M" */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative flex w-full max-w-[340px] sm:max-w-[380px] aspect-square items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] p-8 sm:p-10">
              <svg
                viewBox="0 0 360 360"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="MDI Plus modern capital M emblem"
                className="h-full w-full"
              >
                <defs>
                  <linearGradient id="mdiCapMGrad" x1="40" y1="36" x2="320" y2="324" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#5EEAD4" />
                    <stop offset="48%" stopColor="#0FB5A3" />
                    <stop offset="100%" stopColor="#475C78" />
                  </linearGradient>
                  <linearGradient id="mdiCapMOutline" x1="40" y1="320" x2="320" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#0FB5A3" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0.7" />
                  </linearGradient>
                </defs>

                {/* Subtle architectural offset frame line */}
                <path
                  d="M58 296V64H106L180 184L254 64H302V296H258V148L194 252H166L102 148V296H58Z"
                  transform="translate(8, 8)"
                  stroke="url(#mdiCapMOutline)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Full uncropped geometric Capital M */}
                <path
                  d="M58 296V64H106L180 184L254 64H302V296H258V148L194 252H166L102 148V296H58Z"
                  fill="url(#mdiCapMGrad)"
                />
              </svg>

              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
                className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#0E1A47]/85 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#162768] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3 w-3" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
