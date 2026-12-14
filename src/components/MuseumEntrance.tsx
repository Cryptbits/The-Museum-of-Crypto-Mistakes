import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_ARTWORK } from '../data/exhibits';
import { VisitorProgress } from '../types/museum';
import { ExhibitArtwork } from './ExhibitArtwork';

interface MuseumEntranceProps {
  progress: VisitorProgress;
  onBeginPortal?: () => void;
  onEnterExhibition: () => void;
  onStartOver: () => void;
}

export function MuseumEntrance({
  progress,
  onBeginPortal,
  onEnterExhibition,
  onStartOver,
}: MuseumEntranceProps) {
  const [isOpeningDoors, setIsOpeningDoors] = useState(false);
  const doorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (doorTimerRef.current) {
        clearTimeout(doorTimerRef.current);
      }
    };
  }, []);

  const hasExistingProgress =
    progress.enteredMuseum &&
    (Object.keys(progress.attempts).length > 0 || Boolean(progress.betterWay?.completed));

  const handlePortalEnter = () => {
    if (isOpeningDoors) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      onEnterExhibition();
      return;
    }

    onBeginPortal?.();
    setIsOpeningDoors(true);
    doorTimerRef.current = setTimeout(() => {
      onEnterExhibition();
    }, 640);
  };

  return (
    <main className="museum-spotlight relative flex flex-1 items-center overflow-hidden">
      {/* Architectural Double-Door Museum Portal Transition */}
      {isOpeningDoors && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 flex overflow-hidden"
        >
          <div className="portal-light-reveal absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(216,200,255,0.34)_0%,rgba(125,0,255,0.22)_34%,transparent_72%)]" />
          <div className="portal-door-left relative h-full w-1/2 border-r border-[#C69C53]/55 bg-[#0D0D10] shadow-[inset_-24px_0_60px_rgba(0,0,0,0.75)]">
            <div className="absolute inset-y-8 right-5 w-px bg-[#C69C53]/30 sm:right-8" />
            <div className="absolute right-3 top-1/2 h-24 w-1 -translate-y-1/2 bg-[#C69C53]/75 sm:right-4" />
          </div>
          <div className="portal-door-right relative h-full w-1/2 border-l border-[#C69C53]/55 bg-[#0D0D10] shadow-[inset_24px_0_60px_rgba(0,0,0,0.75)]">
            <div className="absolute inset-y-8 left-5 w-px bg-[#C69C53]/30 sm:left-8" />
            <div className="absolute left-3 top-1/2 h-24 w-1 -translate-y-1/2 bg-[#C69C53]/75 sm:left-4" />
          </div>
        </div>
      )}

      <section
        className={`mx-auto flex w-full max-w-7xl flex-col justify-center px-5 py-10 transition-all duration-500 sm:px-8 lg:py-14 ${
          isOpeningDoors ? 'scale-[1.03] opacity-25' : 'scale-100 opacity-100'
        }`}
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left Open Editorial Welcome */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <h1
              style={{ textWrap: 'balance' }}
              className="font-display text-4xl font-medium leading-[1.02] tracking-tight text-[#F5F3F8] sm:text-5xl lg:text-[4rem]"
            >
              THE MUSEUM OF CRYPTO MISTAKES
            </h1>

            <p className="font-display mt-3.5 text-2xl italic text-[#D8B3FF] sm:text-3xl">
              An exhibition of expensive lessons.
            </p>

            <div className="my-6 h-px w-24 bg-[#D8C8FF]/35" />

            <p className="max-w-lg text-base leading-relaxed text-[#F5F3F8]/90 sm:text-[17px]">
              Step inside a guided digital exhibition to watch five fictional crypto mishaps
              unfold, uncover what went wrong, and experience a clearer way forward.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <button
                type="button"
                disabled={isOpeningDoors}
                onClick={handlePortalEnter}
                className="inline-flex min-h-[52px] items-center gap-3 bg-[#7D00FF] px-8 py-3.5 text-sm font-semibold tracking-wider text-white transition-colors hover:bg-[#9326FF] disabled:opacity-80"
              >
                <span>
                  {hasExistingProgress ? 'CONTINUE THE EXHIBITION' : 'ENTER THE EXHIBITION'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {hasExistingProgress && (
                <button
                  type="button"
                  disabled={isOpeningDoors}
                  onClick={onStartOver}
                  className="min-h-[44px] px-2 py-2 text-sm text-[#B8B3C4] transition-colors hover:text-[#D8C8FF]"
                >
                  Begin Fresh Tour
                </button>
              )}
            </div>
          </div>

          {/* Right Uninterrupted Museum Rotunda Monument */}
          <div className="flex flex-col lg:col-span-6">
            <figure className="flex flex-col">
              <div className="museum-card-glow relative aspect-[4/3] w-full overflow-hidden border border-white/15 bg-[#141419] lg:aspect-[5/4]">
                <ExhibitArtwork
                  src={HERO_ARTWORK.imagePath}
                  alt={HERO_ARTWORK.imageAlt}
                  title="Central Rotunda"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3.5 flex items-baseline justify-between gap-4 text-sm text-[#B8B3C4]">
                <span className="font-display italic text-base text-[#D8C8FF]">
                  Discover the mistake. Understand the lesson. Experience a better way.
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </main>
  );
}
