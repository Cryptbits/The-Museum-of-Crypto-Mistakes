import { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import { EXHIBITS } from '../data/exhibits';
import { ExhibitId, MuseumView, VisitorProgress } from '../types/museum';
import { buildVisitorReport, getNextPendingExhibitId } from '../utils/museumLogic';
import { ExhibitArtwork } from './ExhibitArtwork';
import { MoonPayLogo } from './MoonPayLogo';

interface ExhibitionHallProps {
  progress: VisitorProgress;
  onSelectExhibit: (id: ExhibitId) => void;
  onNavigate: (view: MuseumView) => void;
  onResetTour: () => void;
}

export function ExhibitionHall({
  progress,
  onSelectExhibit,
  onNavigate,
  onResetTour,
}: ExhibitionHallProps) {
  const report = buildVisitorReport(progress);
  const nextPendingId = getNextPendingExhibitId(progress);
  const defaultActiveExhibit = nextPendingId
    ? EXHIBITS.find((e) => e.id === nextPendingId) ?? EXHIBITS[0]
    : null;

  const [previewExhibitId, setPreviewExhibitId] = useState<ExhibitId | null>(null);

  const featuredExhibit = previewExhibitId
    ? EXHIBITS.find((e) => e.id === previewExhibitId) ?? defaultActiveExhibit
    : defaultActiveExhibit;

  const progressPercent = Math.round(
    ((report.completedCount + (report.betterWayCompleted ? 1 : 0)) /
      (EXHIBITS.length + 1)) *
      100
  );

  return (
    <main className="museum-spotlight flex flex-1 flex-col justify-between pb-6">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        {/* Open Architectural Gallery Header */}
        <header className="pt-4 pb-3 sm:pt-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs tracking-widest text-[#D8C8FF]">
                Guided Exhibition Sequence
              </p>
              <h1 className="font-display mt-0.5 text-3xl font-medium tracking-tight text-[#F5F3F8] sm:text-4xl lg:text-[2.75rem]">
                The Exhibition Hall
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <div className="text-sm text-[#B8B3C4]">
                Explored{' '}
                <strong className="font-mono-tabular ml-1 text-[#F5F3F8]">
                  {report.completedCount} / {EXHIBITS.length}
                </strong>
              </div>

              {(report.completedCount > 0 || report.betterWayCompleted) && (
                <button
                  type="button"
                  onClick={onResetTour}
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-xs text-[#B8B3C4] transition-colors hover:text-[#F5F3F8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start Over</span>
                </button>
              )}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="mt-3 h-px w-full overflow-hidden bg-white/15"
          >
            <div
              className="h-full origin-left bg-gradient-to-r from-[#7D00FF] to-[#D8C8FF] transition-transform duration-500"
              style={{ transform: `scaleX(${progressPercent / 100})` }}
            />
          </div>
        </header>

        {/* Hero Focal Installation Showcase */}
        <section
          aria-label="Featured installation"
          className="py-3 sm:py-5"
        >
          {featuredExhibit ? (
            <div
              key={featuredExhibit.id}
              className="animate-museum-reveal grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
            >
              {/* Dominant Visual Plate */}
              <div className="lg:col-span-7">
                <div className="museum-card-glow aspect-[16/9] w-full overflow-hidden border border-white/15 bg-[#141419]">
                  <ExhibitArtwork
                    src={featuredExhibit.imagePath}
                    alt={featuredExhibit.imageAlt}
                    title={featuredExhibit.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Open Curatorial Invitation */}
              <div className="flex flex-col justify-center lg:col-span-5">
                <p className="text-xs tracking-widest text-[#D8C8FF]">
                  {featuredExhibit.number} · {featuredExhibit.galleryWing}
                </p>

                <h2 className="font-display mt-2 text-3xl font-medium leading-[1.08] text-[#F5F3F8] sm:text-4xl lg:text-[2.75rem]">
                  {featuredExhibit.title}
                </h2>

                <p className="font-display mt-2 text-xl italic text-[#D8B3FF]">
                  {featuredExhibit.subtitle}
                </p>

                <div className="my-5 h-px w-16 bg-white/15" />

                <p className="text-[15px] leading-relaxed text-[#F5F3F8]/88">
                  {featuredExhibit.summary}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onSelectExhibit(featuredExhibit.id)}
                    className="guided-target-highlight inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-7 py-3 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF]"
                  >
                    <span>
                      {progress.attempts[featuredExhibit.id]?.completed
                        ? 'Revisit Installation'
                        : 'Enter Installation'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {previewExhibitId && defaultActiveExhibit && previewExhibitId !== defaultActiveExhibit.id && (
                    <button
                      type="button"
                      onClick={() => setPreviewExhibitId(null)}
                      className="min-h-[44px] px-2 text-sm text-[#B8B3C4] transition-colors hover:text-[#D8C8FF]"
                    >
                      Return to {defaultActiveExhibit.number}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* All 5 Wings Complete -> Spotlight Closing Chapter */
            <div className="animate-museum-reveal grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <div className="moonpay-spotlight flex aspect-[16/10] w-full flex-col items-center justify-center border border-[#D8C8FF]/25 bg-[#141419]/80 p-8 text-center">
                  <MoonPayLogo className="h-9 w-auto text-[#F5F3F8] sm:h-11" />
                  <p className="font-display mt-4 text-2xl italic text-[#D8B3FF]">
                    From confusing entry to guided clarity
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-center lg:col-span-6">
                <div className="flex items-center gap-2 text-xs tracking-widest text-[#D8C8FF]">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>All Five Wings Complete · Closing Chapter</span>
                </div>

                <h2 className="font-display mt-2 text-3xl font-medium leading-[1.08] text-[#F5F3F8] sm:text-4xl lg:text-[2.75rem]">
                  A Better Way Forward
                </h2>

                <p className="mt-4 text-[15px] leading-relaxed text-[#F5F3F8]/88 sm:text-base">
                  You have witnessed all five fictional lessons. Step into the closing wing to
                  explore a clear, guided crypto purchase walkthrough and claim your collectible
                  visitor card.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('better-way')}
                    className="guided-target-highlight inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-7 py-3 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF]"
                  >
                    <span>
                      {report.betterWayCompleted
                        ? 'Revisit A Better Way'
                        : 'Continue to A Better Way'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {report.exhibitionCompleted && (
                    <button
                      type="button"
                      onClick={() => onNavigate('report')}
                      className="inline-flex min-h-[48px] items-center border border-[#D8C8FF]/40 px-6 py-3 text-sm font-medium text-[#D8C8FF] transition-colors hover:border-[#D8C8FF] hover:text-white"
                    >
                      View Visitor Card
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Minimal Architectural Wing Directory Strip */}
        <section
          aria-label="Gallery wings"
          className="mt-4 border-t border-white/15 pt-5"
        >
          <div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
            {EXHIBITS.map((exhibit) => {
              const attempt = progress.attempts[exhibit.id];
              const isCompleted = Boolean(attempt?.completed);
              const isSpotlight = featuredExhibit?.id === exhibit.id;
              const isNextPending = defaultActiveExhibit?.id === exhibit.id;

              return (
                <button
                  key={exhibit.id}
                  type="button"
                  onMouseEnter={() => setPreviewExhibitId(exhibit.id)}
                  onFocus={() => setPreviewExhibitId(exhibit.id)}
                  onClick={() => onSelectExhibit(exhibit.id)}
                  className={`group flex min-h-[68px] flex-col justify-between py-3.5 text-left transition-colors lg:px-5 lg:first:pl-0 lg:last:pr-0 ${
                    isSpotlight ? 'text-[#F5F3F8]' : 'text-[#B8B3C4] hover:text-[#F5F3F8]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-mono-tabular ${
                        isSpotlight ? 'text-[#D8C8FF]' : 'text-[#A6A1B2] group-hover:text-[#D8C8FF]'
                      }`}
                    >
                      {exhibit.number}
                    </span>

                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[#49A87E]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Visited</span>
                      </span>
                    ) : isNextPending ? (
                      <span className="font-medium text-[#D8C8FF]">Active</span>
                    ) : (
                      <ArrowRight
                        className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <p className="font-display mt-1.5 text-xl leading-snug text-[#F5F3F8] transition-colors group-hover:text-[#D8C8FF]">
                    {exhibit.title}
                  </p>

                  <span
                    aria-hidden="true"
                    className={`mt-2.5 block h-0.5 transition-all duration-300 ${
                      isSpotlight
                        ? 'w-full bg-[#7D00FF]'
                        : 'w-0 bg-[#D8C8FF]/50 group-hover:w-full'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
