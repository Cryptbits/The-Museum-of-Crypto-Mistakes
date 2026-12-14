import { useState } from 'react';
import { ArrowRight, BarChart3, CheckCircle2, FileSearch } from 'lucide-react';
import { ExhibitAttemptRecord, NarrationCue, SfxKind } from '../../types/museum';
import { useNarrationSync } from '../../utils/useNarrationSync';

interface Exhibit004PhantomProps {
  savedAttempt?: ExhibitAttemptRecord;
  onComplete: (record: ExhibitAttemptRecord) => void;
  onPlaySfx: (kind: SfxKind) => void;
  onNarrate: (text: string, cues?: NarrationCue[]) => void;
}

type Stage = 'pitch' | 'audit-checked' | 'supply-checked' | 'outcome';

export function Exhibit004Phantom({
  savedAttempt,
  onComplete,
  onPlaySfx,
  onNarrate,
}: Exhibit004PhantomProps) {
  const [stage, setStage] = useState<Stage>(savedAttempt?.completed ? 'outcome' : 'pitch');
  const [showDossier, setShowDossier] = useState<boolean>(false);
  const { activeCueId, isPaused } = useNarrationSync();

  const handleCheckAudits = () => {
    onPlaySfx('riser');
    setStage('audit-checked');
    onNarrate(
      'Both audit badges lead to broken web pages, and zero smart contracts exist on the network. Now inspect the token supply schedule.',
      [
        { id: '004-broken', phrase: 'broken web pages', fallbackRatio: 0 },
        { id: '004-supply', phrase: 'token supply schedule', fallbackRatio: 0.55 },
      ]
    );
  };

  const handleCheckSupply = () => {
    onPlaySfx('riser');
    setStage('supply-checked');
    onNarrate(
      'Despite calling it a fair launch, seventy two percent of tokens unlock immediately for insiders. Click Reveal Treasury Outcome to see what follows.',
      [
        { id: '004-insider', phrase: 'seventy two percent', fallbackRatio: 0 },
        { id: '004-reveal', phrase: 'Reveal Treasury Outcome', fallbackRatio: 0.6 },
      ]
    );
  };

  const handleRevealOutcome = () => {
    onPlaySfx('warning');
    setStage('outcome');
    onNarrate(
      'Insiders exit immediately, leaving deposits drained inside an empty vitrine. Independent verification always beats promotional polish.',
      [
        { id: '004-empty', phrase: 'empty vitrine', fallbackRatio: 0 },
        { id: '004-lesson', phrase: 'Independent verification', fallbackRatio: 0.5 },
      ]
    );
    onComplete({
      exhibitId: 'exhibit-004',
      completed: true,
      deepInspected: true,
      inspectionHighlight: 'Audited dead seals and 72% insider token allocation',
      completedAt: new Date().toISOString(),
    });
  };

  const promptText =
    stage === 'pitch'
      ? 'Verify the security audit seals on Aurelia Layer’s launch page.'
      : stage === 'audit-checked'
      ? 'Inspect the token supply schedule behind the fair launch claim.'
      : stage === 'supply-checked'
      ? 'Reveal what happens the moment the launch opens.'
      : 'Checking primary sources exposes phantom claims before any deposit.';

  const showDossierDetails = stage !== 'outcome' || showDossier;

  return (
    <div className={isPaused ? 'cue-animation-paused' : ''}>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <p className="text-xs tracking-widest text-[#D8C8FF]">
            Interactive Simulation
          </p>
          <h2 className="font-display mt-1 text-2xl text-[#F5F3F8] sm:text-3xl">
            Inspect “Aurelia Layer” Claims
          </h2>
          <p className="mt-1 text-[15px] text-[#B8B3C4]">{promptText}</p>
        </div>

        {stage === 'outcome' && (
          <button
            type="button"
            onClick={() => setShowDossier((prev) => !prev)}
            className="min-h-[38px] text-xs font-medium text-[#D8C8FF] transition-colors hover:text-white shrink-0"
          >
            {showDossier ? 'Compact Outcome' : 'Review Audit Findings'}
          </button>
        )}
      </div>

      {showDossierDetails && (
        <div className="mt-5 space-y-5">
          {/* Claim 1: Audit Seals */}
          <div
            className={`cue-focus-panel border border-white/15 bg-[#141419] p-5 ${
              activeCueId === '004-seals' || activeCueId === '004-broken'
                ? 'cue-focus-active'
                : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#D8C8FF]">Launch Page Claim</p>
                <h3 className="font-display mt-0.5 text-2xl text-[#F5F3F8]">
                  “Mainnet Live and Triple Audited”
                </h3>
              </div>

              {stage === 'pitch' ? (
                <button
                  type="button"
                  onClick={handleCheckAudits}
                  className="guided-target-highlight inline-flex min-h-[46px] items-center gap-2 bg-[#7D00FF] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9326FF]"
                >
                  <FileSearch className="h-4 w-4" aria-hidden="true" />
                  <span>Verify Audit Seals</span>
                </button>
              ) : (
                <span className="font-mono-tabular text-xs font-semibold text-[#E0675A]">
                  404 BROKEN · 0 CONTRACTS
                </span>
              )}
            </div>

            {stage !== 'pitch' && (
              <p className="animate-museum-reveal mt-3 border-t border-[#E0675A]/30 pt-3 text-sm leading-relaxed text-[#F5F3F8]/90">
                Verification Finding: Zero contracts exist on-chain, and both security badges
                point to dead 404 pages.
              </p>
            )}
          </div>

          {/* Claim 2: Fair Launch & Insider Allocation (slides into focus after audits checked) */}
          {stage !== 'pitch' && (
            <div
              className={`cue-focus-panel animate-museum-reveal border border-white/15 bg-[#141419] p-5 ${
                activeCueId === '004-supply' || activeCueId === '004-insider'
                  ? 'cue-focus-active'
                  : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#D8C8FF]">Treasury and Yield Claim</p>
                  <h3 className="font-display mt-0.5 text-2xl text-[#F5F3F8]">
                    “100% Fair Launch · 18% Monthly Yield”
                  </h3>
                </div>

                {stage === 'audit-checked' && (
                  <button
                    type="button"
                    onClick={handleCheckSupply}
                    className="guided-target-highlight inline-flex min-h-[46px] items-center gap-2 bg-[#7D00FF] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9326FF]"
                  >
                    <BarChart3 className="h-4 w-4" aria-hidden="true" />
                    <span>Inspect Token Supply</span>
                  </button>
                )}
              </div>

              {(stage === 'supply-checked' || stage === 'outcome') && (
                <div className="animate-museum-reveal mt-4 space-y-2.5 border-t border-white/10 pt-4">
                  <div className="flex justify-between font-mono-tabular text-sm">
                    <span className="text-[#F5F3F8]">Insider Day-One Unlock</span>
                    <span className="font-semibold text-[#E0675A]">72%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden bg-white/10">
                    <div
                      className="h-full w-full origin-left bg-[#E0675A] transition-transform duration-700"
                      style={{ transform: 'scaleX(0.72)' }}
                    />
                  </div>
                  <p className="text-sm leading-relaxed text-[#B8B3C4]">
                    No transparent revenue exists to sustain 628% annualized guaranteed returns.
                  </p>
                </div>
              )}
            </div>
          )}

          {stage === 'supply-checked' && (
            <button
              type="button"
              onClick={handleRevealOutcome}
              className="guided-target-highlight inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9326FF]"
            >
              <span>Reveal Treasury Outcome</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {stage === 'outcome' && (
        <div
          role="status"
          className="animate-museum-reveal mt-5 flex items-start gap-3 border border-[#D8C8FF]/40 bg-[#7D00FF]/15 p-4 text-sm text-[#F5F3F8]"
        >
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[#D8C8FF]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">
              Simulated Outcome: Empty Vitrine After Insider Exit
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-[#F5F3F8]/85">
              With 72% unlocked on day one and broken audit links, deposits drain immediately.
              Verifying directly at primary sources stops phantom losses early.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
