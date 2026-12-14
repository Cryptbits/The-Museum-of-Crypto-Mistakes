import { ExternalLink, ShieldCheck } from 'lucide-react';
import { MUSEUM_SOURCES } from '../data/exhibits';
import { MuseumView } from '../types/museum';

interface CuratorsNotesProps {
  onNavigate: (view: MuseumView) => void;
}

export function CuratorsNotes({ onNavigate }: CuratorsNotesProps) {
  const sources = Object.values(MUSEUM_SOURCES);

  return (
    <main className="museum-spotlight flex-1 pb-12">
      <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 sm:pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left Curatorial Essay */}
          <div className="lg:col-span-5">
            <p className="text-xs tracking-widest text-[#D8C8FF]">
              Curatorial Essay and Official Documentation
            </p>
            <h1 className="font-display mt-2 text-4xl font-medium text-[#F5F3F8] sm:text-5xl">
              Curator’s Notes and Sources
            </h1>
            <p className="font-display mt-2 text-xl italic text-[#D8B3FF]">
              Discover the mistake. Understand the lesson. Experience a better way.
            </p>

            <div className="my-6 h-px w-20 bg-white/15" />

            <div className="space-y-4 text-[15px] leading-relaxed text-[#F5F3F8]/90 sm:text-base">
              <p className="first-letter:font-display first-letter:float-left first-letter:mr-3 first-letter:mt-0.5 first-letter:text-5xl first-letter:font-semibold first-letter:text-[#D8C8FF]">
                Every exhibit inside The Museum of Crypto Mistakes is a fictional simulation
                grounded in documented blockchain security principles. Rather than reading
                abstract warnings, visitors watch realistic moments unfold, observe consequences
                immediately, and carry forward practical habits.
              </p>
              <p className="text-[#B8B3C4]">
                References to MoonPay illustrate how a guided purchase flow can make the entry
                experience clearer for beginners without claiming to prevent malicious smart
                contracts, phishing links, or wallet compromises elsewhere.
              </p>
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => onNavigate('hall')}
                className="inline-flex min-h-[46px] items-center bg-[#7D00FF] px-6 py-2.5 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF]"
              >
                Return to Exhibition Hall
              </button>
            </div>
          </div>

          {/* Right Primary Reference Archive (Open hairline rows) */}
          <section className="lg:col-span-7">
            <div className="mb-3 flex items-center gap-2 text-xs tracking-widest text-[#D8C8FF]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Primary Reference Archive</span>
            </div>

            <div className="divide-y divide-white/10 border-t border-white/15">
              {sources.map((source) => (
                <div
                  key={source.url}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 max-w-xl">
                    <div className="flex flex-wrap items-baseline gap-x-2.5">
                      <span className="text-xs font-medium text-[#D8C8FF]">
                        {source.publisher}
                      </span>
                      <h2 className="font-display text-lg font-medium text-[#F5F3F8] sm:text-xl">
                        {source.title}
                      </h2>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#B8B3C4]">
                      {source.relevance}
                    </p>
                  </div>

                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 border border-white/20 px-4 py-2 text-xs font-medium text-[#F5F3F8] transition-colors hover:border-[#D8C8FF] hover:text-[#D8C8FF] whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    <span>Read Source</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
