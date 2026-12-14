import { useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, LockOpen, ShieldCheck } from 'lucide-react';
import { ExhibitAttemptRecord, NarrationCue, SfxKind } from '../../types/museum';
import { simulateAllowanceExposure } from '../../utils/museumLogic';
import { useNarrationSync } from '../../utils/useNarrationSync';

interface Exhibit003ApprovalProps {
  savedAttempt?: ExhibitAttemptRecord;
  onComplete: (record: ExhibitAttemptRecord) => void;
  onPlaySfx: (kind: SfxKind) => void;
  onNarrate: (text: string, cues?: NarrationCue[]) => void;
}

const WALLET_DAI_BALANCE = 4200;
const SWAP_AMOUNT = 150;

type Stage = 'swap' | 'approval' | 'compared' | 'outcome';

export function Exhibit003Approval({
  savedAttempt,
  onComplete,
  onPlaySfx,
  onNarrate,
}: Exhibit003ApprovalProps) {
  const [stage, setStage] = useState<Stage>(savedAttempt?.completed ? 'outcome' : 'swap');
  const [capMode, setCapMode] = useState<'exact' | 'buffered' | 'unlimited'>(
    savedAttempt?.completed ? 'exact' : 'unlimited'
  );
  const [testedExactCap, setTestedExactCap] = useState<boolean>(
    Boolean(savedAttempt?.deepInspected)
  );
  const [showSwapRef, setShowSwapRef] = useState<boolean>(false);
  const { activeCueId, isPaused } = useNarrationSync();

  const exposure = simulateAllowanceExposure(
    WALLET_DAI_BALANCE,
    SWAP_AMOUNT,
    capMode
  );
  const exposurePercent = Math.round((exposure.atRiskAmount / WALLET_DAI_BALANCE) * 100);

  const handleOpenPrompt = () => {
    onPlaySfx('click');
    setStage('approval');
    onNarrate(
      'Although Jordan is swapping only 150 DAI, the wallet permission defaults to Unlimited. Inspect what that standing allowance exposes.',
      [
        { id: '003-default', phrase: 'defaults to Unlimited', fallbackRatio: 0 },
        { id: '003-exposure', phrase: 'standing allowance exposes', fallbackRatio: 0.5 },
      ]
    );
  };

  const handleSelectCap = (mode: 'exact' | 'buffered' | 'unlimited') => {
    onPlaySfx('discover');
    setCapMode(mode);
    if (mode === 'exact') {
      setTestedExactCap(true);
    }
    if (stage === 'approval') {
      setStage('compared');
    }
  };

  const handleInspectExactComparison = () => {
    onPlaySfx('riser');
    setCapMode('exact');
    setTestedExactCap(true);
    setStage('compared');
    onNarrate(
      'Capping the allowance to 150 DAI leaves zero lingering DAI exposed after the trade. Now trigger the compromise simulation to compare both outcomes.',
      [
        { id: '003-exact', phrase: 'Capping the allowance', fallbackRatio: 0 },
        { id: '003-compare', phrase: 'compromise simulation', fallbackRatio: 0.52 },
      ]
    );
  };

  const handleSimulateCompromise = () => {
    onPlaySfx('warning');
    setStage('outcome');
    onNarrate(
      'Six months later, if the old contract is exploited, an unlimited permission leaves all 4,050 remaining DAI exposed. An exact cap keeps remaining funds untouched.',
      [
        { id: '003-drain', phrase: 'Six months later', fallbackRatio: 0 },
        { id: '003-safe', phrase: 'exact cap keeps', fallbackRatio: 0.55 },
      ]
    );
    onComplete({
      exhibitId: 'exhibit-003',
      completed: true,
      deepInspected: testedExactCap,
      inspectionHighlight: testedExactCap
        ? 'Compared unlimited allowance against exact 150 DAI cap'
        : 'Observed unlimited spending exposure',
      completedAt: new Date().toISOString(),
    });
  };

  const promptText =
    stage === 'swap'
      ? 'Open the wallet approval prompt triggered by Jordan’s 150 DAI swap.'
      : stage === 'approval'
      ? 'Compare an Unlimited permission against an Exact 150 DAI cap.'
      : stage === 'compared'
      ? 'Simulate what happens six months later if that contract is compromised.'
      : 'Exact spending caps leave zero open allowance after your trade settles.';

  return (
    <div className={isPaused ? 'cue-animation-paused' : ''}>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <p className="text-xs tracking-widest text-[#D8C8FF]">
            Interactive Simulation
          </p>
          <h2 className="font-display mt-1 text-2xl text-[#F5F3F8] sm:text-3xl">
            Follow Jordan’s 150 DAI Approval
          </h2>
          <p className="mt-1 text-[15px] text-[#B8B3C4]">{promptText}</p>
        </div>

        {stage !== 'swap' && (
          <button
            type="button"
            onClick={() => setShowSwapRef((prev) => !prev)}
            className="min-h-[38px] text-xs font-medium text-[#D8C8FF] transition-colors hover:text-white shrink-0"
          >
            {showSwapRef ? 'Hide Swap Request' : 'Review Swap Request'}
          </button>
        )}
      </div>

      {/* Stage 1: Initial Swap Order */}
      {(stage === 'swap' || showSwapRef) && (
        <div
          className={`cue-focus-panel mt-5 border border-white/15 bg-[#141419] p-6 ${
            activeCueId === '003-swap' ? 'cue-focus-active' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 text-sm">
            <div>
              <p className="text-xs text-[#B8B3C4]">Intended Trade</p>
              <p className="font-mono-tabular mt-0.5 text-xl font-semibold text-[#F5F3F8]">
                150 DAI Swap
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#B8B3C4]">Wallet Balance</p>
              <p className="font-mono-tabular mt-0.5 text-xl font-semibold text-[#D8C8FF]">
                4,200 DAI
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[#B8B3C4]">Default Permission Requested</span>
            <span className="font-mono-tabular font-semibold text-[#E0675A]">
              Unlimited DAI
            </span>
          </div>

          {stage === 'swap' && (
            <button
              type="button"
              onClick={handleOpenPrompt}
              className="guided-target-highlight mt-6 inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9326FF]"
            >
              <LockOpen className="h-4 w-4" aria-hidden="true" />
              <span>Open Wallet Approval Dialog</span>
            </button>
          )}
        </div>
      )}

      {/* Stage 2+: Interactive Spending Cap & Proportional Exposure Visualizer */}
      {stage !== 'swap' && (
        <div className="animate-museum-reveal mt-5 space-y-5">
          <div>
            <p className="text-xs tracking-wider text-[#D8C8FF]">
              Select Spending Limit
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { id: 'unlimited' as const, label: 'Unlimited', sub: 'Default Risk' },
                { id: 'buffered' as const, label: '1,000 DAI', sub: 'Buffered Limit' },
                { id: 'exact' as const, label: '150 DAI', sub: 'Exact Swap' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectCap(opt.id)}
                  aria-pressed={capMode === opt.id}
                  className={`flex min-h-[54px] flex-col items-start justify-center border px-4 py-2.5 text-left transition-colors ${
                    capMode === opt.id
                      ? 'border-[#7D00FF] bg-[#7D00FF]/20 text-[#F5F3F8]'
                      : 'border-white/15 bg-[#141419] text-[#B8B3C4] hover:border-white/30'
                  }`}
                >
                  <span className="font-mono-tabular text-sm font-semibold text-[#F5F3F8]">
                    {opt.label}
                  </span>
                  <span className="text-xs">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Visual Exposure Bar */}
          <div
            role="status"
            className={`cue-focus-panel border p-5 ${
              exposure.riskSeverity === 'Contained'
                ? 'border-[#49A87E]/50 bg-[#49A87E]/10'
                : exposure.riskSeverity === 'Elevated'
                ? 'border-[#D8C8FF]/40 bg-[#7D00FF]/10'
                : 'border-[#E0675A]/50 bg-[#E0675A]/10'
            } ${
              activeCueId === '003-exposure' ||
              activeCueId === '003-exact' ||
              activeCueId === '003-drain'
                ? 'cue-focus-active'
                : ''
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-[#F5F3F8]">
                Standing Exposure: {exposure.riskSeverity}
              </span>
              <span className="font-mono-tabular text-base font-semibold text-[#F5F3F8]">
                {exposure.atRiskAmount.toLocaleString()} DAI at risk
              </span>
            </div>

            <div className="mt-3 h-2.5 w-full overflow-hidden bg-white/10">
              <div
                className={`h-full origin-left transition-transform duration-500 ${
                  exposure.riskSeverity === 'Contained'
                    ? 'bg-[#49A87E]'
                    : exposure.riskSeverity === 'Elevated'
                    ? 'bg-[#D8C8FF]'
                    : 'bg-[#E0675A]'
                }`}
                style={{ transform: `scaleX(${Math.max(0.03, exposurePercent / 100)})` }}
              />
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#F5F3F8]/90">
              {exposure.explanation}
            </p>
          </div>

          {stage === 'approval' && (
            <button
              type="button"
              onClick={handleInspectExactComparison}
              className="guided-target-highlight inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9326FF]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Preview Exact 150 DAI Cap</span>
            </button>
          )}

          {stage === 'compared' && (
            <button
              type="button"
              onClick={handleSimulateCompromise}
              className="guided-target-highlight inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9326FF]"
            >
              <span>Simulate Six Months Later</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {stage === 'outcome' && (
            <div className="animate-museum-reveal flex items-start gap-3 border border-[#D8C8FF]/40 bg-[#7D00FF]/15 p-4 text-sm text-[#F5F3F8]">
              {capMode === 'exact' ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#49A87E]"
                  aria-hidden="true"
                />
              ) : (
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#E0675A]"
                  aria-hidden="true"
                />
              )}
              <div>
                <p className="font-semibold">
                  Outcome With Selected Cap: {exposure.atRiskAmount.toLocaleString()} DAI
                  Vulnerable
                </p>
                <p className="mt-1 text-[14px] leading-relaxed text-[#F5F3F8]/85">
                  Approving unlimited access leaves 4,050 DAI exposed months after a small
                  swap. Exact caps leave zero lingering permission behind.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
