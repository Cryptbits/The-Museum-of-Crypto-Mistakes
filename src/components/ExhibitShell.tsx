import { ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  ExhibitAttemptRecord,
  ExhibitCatalogItem,
  ExhibitId,
} from '../types/museum';
import { EXHIBIT_SEQUENCE } from '../utils/museumLogic';
import { ExhibitArtwork } from './ExhibitArtwork';

interface ExhibitShellProps {
  exhibit: ExhibitCatalogItem;
  savedAttempt?: ExhibitAttemptRecord;
  onBackToHall: () => void;
  onSelectExhibit: (id: ExhibitId) => void;
  onGoToBetterWay: () => void;
  onReplayExhibit: () => void;
  showLessonPanel: boolean;
  children: ReactNode;
}

export function ExhibitShell({
  exhibit,
  savedAttempt,
  onBackToHall,
  onSelectExhibit,
  onGoToBetterWay,
  onReplayExhibit,
  showLessonPanel,
  children,
}: ExhibitShellProps) {
  const currentIndex = EXHIBIT_SEQUENCE.indexOf(exhibit.id);
  const effectiveIndex = currentIndex >= 0 ? currentIndex : 0;
  const remainingCount = Math.max(0, EXHIBIT_SEQUENCE.length - (effectiveIndex + 1));
  const nextExhibitId =
    currentIndex >= 0 && currentIndex < EXHIBIT_SEQUENCE.length - 1
      ? EXHIBIT_SEQUENCE[currentIndex + 1]
      : null;

  return (
    <main className="museum-spotlight flex-1 pb-5">
      {/* Compact Exhibit Wayfinding Strip */}
      <section className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-1.5 sm:px-8">
          <button
            type="button"
            onClick={onBackToHall}
            className="inline-flex min-h-[38px] items-center gap-2 text-xs text-[#B8B3C4] transition-colors hover:text-[#F5F3F8]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Exhibition Hall</span>
          </button>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#B8B3C4]">
            {savedAttempt?.completed && (
              <>
                <span className="inline-flex items-center gap-1.5 text-[#49A87E]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Completed</span>
                </span>
                <button
                  type="button"
                  onClick={onReplayExhibit}
                  className="inline-flex min-h-[34px] items-center gap-1.5 border border-white/15 px-2.5 py-1 text-xs font-medium text-[#F5F3F8] transition-colors hover:border-[#D8C8FF] hover:text-[#D8C8FF]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Replay</span>
                </button>
                <span aria-hidden="true">·</span>
              </>
            )}

            <span className="font-mono-tabular text-[#D8C8FF]">
              {exhibit.number} of 0{EXHIBIT_SEQUENCE.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {remainingCount === 0
                ? 'Final wing before A Better Way Forward'
                : `${remainingCount} ${remainingCount === 1 ? 'wing' : 'wings'} remaining`}
            </span>
          </div>
        </div>
      </section>

      {/* Unified Side-by-Side Gallery Workspace on Desktop Landscape */}
      <div className="mx-auto max-w-7xl px-4 pt-3.5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Left Curatorial Placard, Artwork & Reference Sources */}
          <aside
            aria-label="Exhibit placard and artwork"
            className="space-y-3 lg:col-span-4"
          >
            <div>
              <p className="text-xs tracking-widest text-[#D8C8FF]">
                {exhibit.galleryWing} · {exhibit.themeLabel}
              </p>
              <h1 className="font-display mt-0.5 text-3xl font-medium leading-[1.06] text-[#F5F3F8]">
                {exhibit.title}
              </h1>
              <p className="font-display mt-0.5 text-base italic text-[#D8B3FF]">
                {exhibit.subtitle}
              </p>
            </div>

            <figure className="overflow-hidden border border-white/10 bg-[#141419]">
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#0D0D10]">
                <ExhibitArtwork
                  src={exhibit.imagePath}
                  alt={exhibit.imageAlt}
                  title={exhibit.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="border-t border-white/10 px-3 py-1.5 text-xs italic text-[#B8B3C4]">
                {exhibit.placardCaption}
              </figcaption>
            </figure>

            <p className="text-sm leading-relaxed text-[#F5F3F8]/90">
              {exhibit.summary}
            </p>

            {showLessonPanel ? (
              <div className="hidden lg:block border-t border-white/10 pt-2.5">
                <h3 className="text-xs font-semibold tracking-wider text-[#B8B3C4]">
                  Reference Sources
                </h3>
                <div className="mt-1.5 space-y-1.5">
                  {exhibit.sources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 border border-white/10 bg-[#141419] px-3 py-1.5 text-xs transition-colors hover:border-[#D8C8FF]/50"
                    >
                      <span className="truncate font-medium text-[#F5F3F8]">
                        <span className="text-[#D8C8FF]">{src.publisher} · </span>
                        {src.title}
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-[#B8B3C4]"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <p className="border-t border-white/10 pt-2.5 text-xs leading-relaxed text-[#B8B3C4]">
                {exhibit.fictionalNotice}
              </p>
            )}
          </aside>

          {/* Right Interactive Simulation + Contextual Lesson Reveal */}
          <div className="space-y-3.5 lg:col-span-8">
            <section aria-label="Interactive exhibit simulation">{children}</section>

            {showLessonPanel && (
              <section
                aria-label="Security Lesson and Next Step"
                className="museum-card-glow animate-museum-reveal border border-[#7D00FF]/45 bg-[#141419] p-4 sm:p-5"
              >
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="space-y-2.5 lg:col-span-7">
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-[#D8C8FF]">
                        What Actually Happened
                      </p>
                      <h2 className="font-display mt-0.5 text-xl font-medium text-[#F5F3F8] sm:text-2xl">
                        {exhibit.whatHappenedTitle}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#F5F3F8]/90 sm:text-sm">
                        {exhibit.whatHappenedBody}
                      </p>
                    </div>

                    <div className="border-t border-white/10 pt-2.5">
                      <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#49A87E]">
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        <span>The Lesson · {exhibit.lessonTitle}</span>
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#F5F3F8]/90">
                        {exhibit.keyTakeaways.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#7D00FF]"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Bridge + Mobile Sources + Single Primary Continue CTA */}
                  <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-3 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                    <div className="space-y-2.5">
                      <div className="border border-[#7D00FF]/35 bg-[#7D00FF]/10 p-3">
                        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D8C8FF]">
                          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Toward a Better Way</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#F5F3F8]/90">
                          {exhibit.betterWayBridge}
                        </p>
                      </div>

                      <div className="lg:hidden">
                        <h3 className="text-xs font-semibold tracking-wider text-[#B8B3C4]">
                          Reference Sources
                        </h3>
                        <div className="mt-1.5 space-y-1.5">
                          {exhibit.sources.map((src) => (
                            <a
                              key={src.url}
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between gap-2 border border-white/10 bg-[#0D0D10] px-3 py-2 text-xs transition-colors hover:border-[#D8C8FF]/50"
                            >
                              <div className="min-w-0">
                                <span className="text-[#D8C8FF]">{src.publisher}</span>
                                <p className="truncate font-medium text-[#F5F3F8]">
                                  {src.title}
                                </p>
                              </div>
                              <ExternalLink
                                className="h-3.5 w-3.5 shrink-0 text-[#B8B3C4]"
                                aria-hidden="true"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Continue CTA */}
                    <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                      {nextExhibitId ? (
                        <button
                          type="button"
                          onClick={() => onSelectExhibit(nextExhibitId)}
                          className="guided-target-highlight inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 bg-[#7D00FF] px-3.5 py-2 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF] whitespace-nowrap"
                        >
                          <span>Continue to Next Exhibit</span>
                          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onGoToBetterWay}
                          className="guided-target-highlight inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 bg-[#7D00FF] px-3.5 py-2 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF] whitespace-nowrap"
                        >
                          <span>Continue to Better Way</span>
                          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onBackToHall}
                        className="inline-flex min-h-[42px] items-center justify-center border border-white/20 px-3 py-2 text-xs text-[#F5F3F8] transition-colors hover:border-white/40 shrink-0"
                      >
                        Hall
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
