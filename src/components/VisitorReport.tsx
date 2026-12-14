import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  RotateCcw,
  Share2,
  Sparkles,
} from 'lucide-react';
import { EXHIBITS } from '../data/exhibits';
import {
  ExhibitId,
  MuseumView,
  NarrationCue,
  SfxKind,
  VisitorProgress,
} from '../types/museum';
import { downloadReportCardPng } from '../utils/certificateCanvas';
import { buildVisitorReport } from '../utils/museumLogic';
import { useNarrationSync } from '../utils/useNarrationSync';
import { ExhibitArtwork } from './ExhibitArtwork';

interface VisitorReportProps {
  progress: VisitorProgress;
  startInCelebration: boolean;
  onUpdateName: (name: string) => void;
  onSelectExhibit: (id: ExhibitId) => void;
  onNavigate: (view: MuseumView) => void;
  onResetTour: () => void;
  onPlaySfx: (kind: SfxKind) => void;
  onNarrate: (text: string, cues?: NarrationCue[]) => void;
}

const PARTICLE_OFFSETS = [
  { left: '12%', delay: '0s', size: 'h-2 w-2' },
  { left: '24%', delay: '0.6s', size: 'h-1.5 w-1.5' },
  { left: '38%', delay: '1.1s', size: 'h-2.5 w-2.5' },
  { left: '52%', delay: '0.3s', size: 'h-2 w-2' },
  { left: '66%', delay: '1.4s', size: 'h-1.5 w-1.5' },
  { left: '78%', delay: '0.8s', size: 'h-2 w-2' },
  { left: '89%', delay: '0.2s', size: 'h-2.5 w-2.5' },
];

export function VisitorReport({
  progress,
  startInCelebration,
  onUpdateName,
  onSelectExhibit,
  onNavigate,
  onResetTour,
  onPlaySfx,
  onNarrate,
}: VisitorReportProps) {
  const report = buildVisitorReport(progress);
  const { activeCueId, isPaused } = useNarrationSync();
  const [celebrating, setCelebrating] = useState<boolean>(startInCelebration);
  const [copied, setCopied] = useState(false);
  const [shareMessage, setShareMessage] = useState<string>('');
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setCelebrating(startInCelebration);
  }, [startInCelebration]);

  useEffect(() => {
    if (celebrating) {
      onPlaySfx('fanfare');
      onNarrate(
        `A better crypto experience begins with understanding what you are doing and knowing what you are confirming. Exhibition completed. You unlocked ${report.character.title}.`,
        [
          { id: 'vr-bridge', phrase: 'better crypto experience', fallbackRatio: 0 },
          { id: 'vr-done', phrase: 'Exhibition completed', fallbackRatio: 0.45 },
          { id: 'vr-identity', phrase: 'You unlocked', fallbackRatio: 0.72 },
        ]
      );
    }
    // Intentionally trigger once per celebration transition
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrating]);

  const visitorDisplay = progress.visitorName.trim() || 'Museum Visitor';

  const shareText = [
    `I visited The Museum of Crypto Mistakes and unlocked: ${report.character.title}`,
    `Exhibits Visited: ${report.completedCount} of 5`,
    `Discover the mistake. Understand the lesson. Experience a better way.`,
  ].join('\n');

  const xShareHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;

  const handleRevealCard = () => {
    onPlaySfx('discover');
    setCelebrating(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleCopyShare = async () => {
    onPlaySfx('click');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const el = document.createElement('textarea');
        el.value = shareText;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopied(true);
      setShareMessage('Share summary copied to clipboard.');
      setTimeout(() => {
        setCopied(false);
        setShareMessage('');
      }, 3000);
    } catch {
      setShareMessage('Clipboard unavailable in this browser.');
    }
  };

  const handleNativeShare = async () => {
    onPlaySfx('click');
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `The Museum of Crypto Mistakes: ${report.character.title}`,
          text: shareText,
        });
        setShareMessage('Shared successfully.');
        return;
      } catch {
        // Fall back to copy
      }
    }
    await handleCopyShare();
  };

  const handleDownloadPng = async () => {
    onPlaySfx('success');
    const ok = await downloadReportCardPng(progress, report);
    if (ok) {
      setShareMessage('Collectible visitor card downloaded as PNG.');
      setTimeout(() => setShareMessage(''), 3000);
    } else {
      setShareMessage('Unable to generate image in this environment.');
    }
  };

  if (celebrating) {
    return (
      <main
        className={`museum-spotlight relative flex flex-1 items-center overflow-hidden py-10 sm:py-14 ${
          isPaused ? 'cue-animation-paused' : ''
        }`}
      >
        <div
          aria-hidden="true"
          className="celebration-halo pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-12 overflow-hidden"
        >
          {PARTICLE_OFFSETS.map((p, idx) => (
            <span
              key={idx}
              style={{ left: p.left, animationDelay: p.delay }}
              className={`celebrate-particle absolute bottom-10 rounded-full bg-[#D8C8FF]/70 ${p.size}`}
            />
          ))}
        </div>

        <section
          aria-label="Exhibition Completion Celebration"
          className="relative mx-auto flex w-full max-w-5xl flex-col items-center px-5 text-center sm:px-8"
        >
          <div className="inline-flex items-center gap-2 text-xs tracking-widest text-[#D8C8FF]">
            <Sparkles className="h-4 w-4 text-[#D8B3FF]" aria-hidden="true" />
            <span>THE MUSEUM OF CRYPTO MISTAKES</span>
          </div>

          <h1
            style={{ textWrap: 'balance' }}
            className="font-display mt-2.5 text-4xl font-semibold tracking-tight text-[#F5F3F8] sm:text-5xl lg:text-6xl"
          >
            EXHIBITION COMPLETED
          </h1>
          <p className="font-display mt-2 text-xl italic text-[#D8B3FF] sm:text-2xl">
            A better crypto experience begins with understanding what you are confirming.
          </p>

          <div
            className={`museum-card-glow animate-museum-reveal cue-focus-panel mt-8 grid w-full max-w-4xl grid-cols-1 items-center gap-8 border border-[#D8C8FF]/35 bg-[#141419]/90 p-7 text-left md:grid-cols-12 sm:p-10 ${
              activeCueId === 'vr-identity' ? 'cue-focus-active' : ''
            }`}
          >
            <div className="mx-auto aspect-square w-52 overflow-hidden border border-[#D8C8FF]/40 bg-[#0D0D10] md:col-span-5 md:w-full md:max-w-[280px]">
              <ExhibitArtwork
                src={report.character.imagePath}
                alt={report.character.imageAlt}
                title={report.character.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="text-center md:col-span-7 md:text-left">
              <p className="text-xs tracking-widest text-[#D8C8FF]">
                VISITOR IDENTITY UNLOCKED
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-semibold text-[#F5F3F8] sm:text-4xl">
                {report.character.title}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#B8B3C4]">
                {report.character.description}
              </p>

              <button
                type="button"
                onClick={handleRevealCard}
                className="guided-target-highlight mt-7 inline-flex min-h-[50px] items-center gap-2.5 bg-[#7D00FF] px-7 py-3 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF]"
              >
                <span>Reveal My Collectible Card</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="museum-spotlight flex-1 pb-12">
      <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 sm:pt-8">
        {/* Clean Header & Name Customization */}
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs tracking-widest text-[#D8C8FF]">
              Collectible Digital Keepsake
            </p>
            <h1 className="font-display mt-1 text-3xl font-medium text-[#F5F3F8] sm:text-4xl">
              Visitor Collectible Card
            </h1>
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <label htmlFor="visitor-name-input" className="text-xs text-[#B8B3C4]">
              Name on Card
            </label>
            <input
              id="visitor-name-input"
              type="text"
              maxLength={32}
              value={progress.visitorName}
              onChange={(e) => onUpdateName(e.target.value)}
              placeholder="Museum Visitor"
              className="min-h-[40px] w-full border border-white/15 bg-[#141419] px-3.5 py-2 text-sm text-[#F5F3F8] focus:border-[#D8C8FF] focus:outline-none sm:w-52"
            />
            <button
              type="button"
              onClick={() => setCelebrating(true)}
              className="min-h-[40px] px-3 text-xs font-medium text-[#D8C8FF] transition-colors hover:text-white"
            >
              Replay Celebration
            </button>
          </div>
        </header>

        {/* Hero Collectible Visitor Card Centerpiece */}
        <section
          aria-label="Collectible Digital Museum Visitor Card"
          className="museum-card-glow animate-museum-reveal mt-8 border border-[#D8C8FF]/35 bg-[#141419] p-6 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-12 lg:gap-10">
            {/* Character Portrait */}
            <div className="sm:col-span-5">
              <div className="relative aspect-square w-full overflow-hidden border border-[#D8C8FF]/40 bg-[#0D0D10]">
                <ExhibitArtwork
                  src={report.character.imagePath}
                  alt={report.character.imageAlt}
                  title={report.character.title}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0D10]/95 via-[#0D0D10]/35 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-mono-tabular text-[11px] tracking-widest text-[#D8C8FF]">
                    COLLECTIBLE VISITOR EDITION
                  </p>
                  <p className="mt-0.5 text-xs text-[#F5F3F8]/95">
                    {report.character.subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Identity & Milestones */}
            <div className="flex flex-col justify-between sm:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 text-xs">
                  <span className="tracking-widest text-[#D8C8FF]">
                    THE MUSEUM OF CRYPTO MISTAKES
                  </span>
                  <span className="font-mono-tabular text-[#D8B3FF]">
                    {report.character.archiveRank}
                  </span>
                </div>

                <p className="mt-4 text-sm text-[#B8B3C4]">
                  Awarded to <strong className="text-[#F5F3F8]">{visitorDisplay}</strong>
                </p>
                <h2 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#F5F3F8] sm:text-4xl lg:text-[2.65rem]">
                  {report.character.title}
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#F5F3F8]/88">
                  {report.character.description}
                </p>

                <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-white/10 py-4">
                  <div>
                    <dt className="text-xs text-[#B8B3C4]">Exhibits</dt>
                    <dd className="font-mono-tabular mt-1 text-xl font-semibold text-[#F5F3F8]">
                      {report.completedCount} / 5
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#B8B3C4]">Guided Finale</dt>
                    <dd className="mt-1 text-xl font-semibold text-[#49A87E]">
                      {report.betterWayCompleted ? 'Done' : 'Open'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#B8B3C4]">Status</dt>
                    <dd className="mt-1 text-xl font-semibold text-[#D8C8FF]">
                      {report.exhibitionCompleted ? 'Complete' : 'Active'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Download & Share Actions */}
              <div className="mt-6 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex min-h-[42px] items-center gap-1.5 bg-[#7D00FF] px-4 py-2 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF] whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download Card (PNG)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#D8C8FF]/40 px-3.5 py-2 text-xs font-medium text-[#F5F3F8] transition-colors hover:border-[#D8C8FF] hover:text-[#D8C8FF] whitespace-nowrap"
                  >
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Share Card</span>
                  </button>

                  <a
                    href={xShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 border border-white/15 px-3.5 py-2 text-xs font-medium text-[#F5F3F8] transition-colors hover:border-[#D8C8FF] hover:text-[#D8C8FF] whitespace-nowrap"
                  >
                    <span>Post on X</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyShare}
                    className="inline-flex min-h-[42px] items-center gap-1.5 border border-white/15 px-3.5 py-2 text-xs text-[#B8B3C4] transition-colors hover:border-white/30 hover:text-[#F5F3F8] whitespace-nowrap"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#49A87E]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copied ? 'Copied' : 'Copy Text'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A6A1B2]">
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-[#D8C8FF]" aria-hidden="true" />
                    Discover the mistake. Understand the lesson. Experience a better way.
                  </span>
                  {shareMessage && (
                    <span role="status" className="text-[#49A87E]">
                      {shareMessage}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet Utility Footer Row: Expandable Stamp Ledger & Tour Reset */}
        <section aria-label="Exhibition history and reset" className="mt-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setLedgerOpen((prev) => !prev)}
                aria-expanded={ledgerOpen}
                className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#D8C8FF] transition-colors hover:text-white"
              >
                <span>
                  Exhibition Stamp Ledger ({report.completedCount} / 5)
                </span>
                {ledgerOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('hall')}
                className="min-h-[40px] text-xs text-[#B8B3C4] transition-colors hover:text-[#F5F3F8]"
              >
                Return to Exhibition Hall
              </button>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs text-[#B8B3C4] transition-colors hover:text-[#E0675A]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restart Exhibition</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetTour();
                    setConfirmReset(false);
                  }}
                  className="min-h-[36px] bg-[#E0675A] px-3.5 py-1 text-xs font-semibold text-[#0D0D10]"
                >
                  Confirm Restart
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[36px] border border-white/20 px-3.5 py-1 text-xs text-[#F5F3F8]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {ledgerOpen && (
            <div className="animate-museum-reveal mt-4 divide-y divide-white/10 border-t border-white/10">
              {EXHIBITS.map((exhibit) => {
                const attempt = progress.attempts[exhibit.id];
                const done = Boolean(attempt?.completed);

                return (
                  <div
                    key={exhibit.id}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular text-xs text-[#D8C8FF]">
                        {exhibit.number}
                      </span>
                      <span className="font-medium text-[#F5F3F8]">{exhibit.title}</span>
                      <span className={`text-xs ${done ? 'text-[#49A87E]' : 'text-[#A6A1B2]'}`}>
                        · {done ? 'Visited' : 'Open'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectExhibit(exhibit.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#D8C8FF] transition-colors hover:text-white whitespace-nowrap"
                    >
                      <span>{done ? 'Revisit' : 'Explore'}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}

              <div className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tabular text-xs text-[#D8C8FF]">Closing</span>
                  <span className="font-medium text-[#F5F3F8]">A Better Way Forward</span>
                  <span
                    className={`text-xs ${
                      report.betterWayCompleted ? 'text-[#49A87E]' : 'text-[#A6A1B2]'
                    }`}
                  >
                    · {report.betterWayCompleted ? 'Complete' : 'Open'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('better-way')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#D8C8FF] transition-colors hover:text-white whitespace-nowrap"
                >
                  <span>{report.betterWayCompleted ? 'Revisit' : 'Experience'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
