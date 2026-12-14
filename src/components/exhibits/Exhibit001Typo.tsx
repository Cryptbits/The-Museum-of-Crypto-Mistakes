import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Copy, Eye, Send } from 'lucide-react';
import { ExhibitAttemptRecord, NarrationCue, SfxKind } from '../../types/museum';
import { diffHexAddresses } from '../../utils/museumLogic';
import { useNarrationSync } from '../../utils/useNarrationSync';

interface Exhibit001TypoProps {
  savedAttempt?: ExhibitAttemptRecord;
  onComplete: (record: ExhibitAttemptRecord) => void;
  onPlaySfx: (kind: SfxKind) => void;
  onNarrate: (text: string, cues?: NarrationCue[]) => void;
}

const INTENDED_ADDRESS = '0x71C4A9F201B448E3D9920144C28E1122AA3489A2';
const POISONED_ADDRESS = '0x71C47E009C1120A8B45F9981E34C0071BB9189A2';

type Stage = 'activity' | 'copied' | 'inspected' | 'sent';

export function Exhibit001Typo({
  savedAttempt,
  onComplete,
  onPlaySfx,
  onNarrate,
}: Exhibit001TypoProps) {
  const [stage, setStage] = useState<Stage>(savedAttempt?.completed ? 'sent' : 'activity');
  const [comparedBook, setComparedBook] = useState<boolean>(
    Boolean(savedAttempt?.deepInspected)
  );
  const [showActivityHistory, setShowActivityHistory] = useState<boolean>(false);
  const { activeCueId, isPaused } = useNarrationSync();

  const addressDiff = useMemo(
    () => diffHexAddresses(INTENDED_ADDRESS, POISONED_ADDRESS),
    []
  );

  const handleCopyFromActivity = () => {
    onPlaySfx('click');
    setStage('copied');
    onNarrate(
      'Elena pastes the address from recent activity. At first glance, the first four and last four characters look identical. Now inspect the full address characters.',
      [
        { id: '001-paste', phrase: 'Elena pastes', fallbackRatio: 0 },
        { id: '001-preview', phrase: 'first four and last four', fallbackRatio: 0.45 },
      ]
    );
  };

  const handleInspectCharacters = () => {
    onPlaySfx('riser');
    setStage('inspected');
    onNarrate(
      'Thirty two characters in the middle do not match her saved vault. Click Simulate Transfer Outcome to observe what happens when a transaction confirms.',
      [
        { id: '001-middle', phrase: 'Thirty two characters', fallbackRatio: 0 },
        { id: '001-outcome-btn', phrase: 'Simulate Transfer Outcome', fallbackRatio: 0.56 },
      ]
    );
  };

  const handleCompareSavedBook = () => {
    onPlaySfx('discover');
    setComparedBook((prev) => !prev);
  };

  const handleSimulateSend = () => {
    onPlaySfx('warning');
    setStage('sent');
    onNarrate(
      'Five hundred USDC settles permanently on the ledger. Because public blockchains have no central reversal desk, the transfer cannot be undone.',
      [
        { id: '001-settled', phrase: 'Five hundred USDC settles', fallbackRatio: 0 },
        { id: '001-final', phrase: 'cannot be undone', fallbackRatio: 0.55 },
      ]
    );
    onComplete({
      exhibitId: 'exhibit-001',
      completed: true,
      deepInspected: comparedBook || stage === 'inspected',
      inspectionHighlight: 'Inspected lookalike middle characters in simulated transfer',
      completedAt: new Date().toISOString(),
    });
  };

  const stepPrompt =
    stage === 'activity'
      ? 'Copy the recipient address from Elena’s recent wallet activity.'
      : stage === 'copied'
      ? 'Notice both addresses preview as 0x71C4...89A2. Inspect every character below.'
      : stage === 'inspected'
      ? 'Witness what happens when a transfer confirms on a public ledger.'
      : '500 USDC settled permanently to an unrelated lookalike address.';

  return (
    <div className={isPaused ? 'cue-animation-paused' : ''}>
      {/* Open Interactive Stage Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <p className="text-xs tracking-widest text-[#D8C8FF]">
            Interactive Simulation
          </p>
          <h2 className="font-display mt-1 text-2xl text-[#F5F3F8] sm:text-3xl">
            Follow Elena’s 500 USDC Transfer
          </h2>
          <p className="mt-1 text-[15px] text-[#B8B3C4]">{stepPrompt}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {stage !== 'activity' && (
            <button
              type="button"
              onClick={() => setShowActivityHistory((prev) => !prev)}
              className="min-h-[38px] text-xs font-medium text-[#D8C8FF] transition-colors hover:text-white"
            >
              {showActivityHistory ? 'Hide Activity Feed' : 'Review Activity Feed'}
            </button>
          )}
          <button
            type="button"
            onClick={handleCompareSavedBook}
            aria-pressed={comparedBook}
            className={`inline-flex min-h-[38px] items-center gap-2 border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              comparedBook
                ? 'border-[#D8C8FF] bg-[#7D00FF]/20 text-[#F5F3F8]'
                : 'border-white/20 text-[#B8B3C4] hover:border-[#D8C8FF]/50 hover:text-[#F5F3F8]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{comparedBook ? 'Saved Vault Visible' : 'Compare Saved Vault'}</span>
          </button>
        </div>
      </div>

      {/* Stage 1: Recent Wallet Activity Feed (shown prominently initially, collapsible later) */}
      {(stage === 'activity' || showActivityHistory) && (
        <div
          className={`cue-focus-panel mt-5 divide-y divide-white/10 border border-white/15 bg-[#141419]/80 ${
            activeCueId === '001-feed' ? 'cue-focus-active' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-xs text-[#A6A1B2]">Yesterday · Outgoing</p>
              <p className="mt-0.5 text-sm font-medium text-[#F5F3F8]">
                To Elena Saved Vault
              </p>
              <p className="font-mono-tabular mt-1 text-sm text-[#D8C8FF]">
                0x71C4...89A2
              </p>
            </div>
            <span className="font-mono-tabular text-sm font-medium text-[#49A87E]">
              1,200 USDC
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#E0675A]/[0.04] px-5 py-4">
            <div>
              <p className="text-xs text-[#E0675A]">2 Hours Ago · Decoy Dust (0.001 USDC)</p>
              <p className="mt-0.5 text-sm font-medium text-[#F5F3F8]">
                From Unknown Lookalike
              </p>
              <p className="font-mono-tabular mt-1 text-sm text-[#D8C8FF]">
                0x71C4...89A2
              </p>
            </div>

            {stage === 'activity' ? (
              <button
                type="button"
                onClick={handleCopyFromActivity}
                className="guided-target-highlight inline-flex min-h-[44px] items-center gap-2 bg-[#7D00FF] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9326FF]"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Address from Recent Activity</span>
              </button>
            ) : (
              <span className="text-xs text-[#A6A1B2]">Copied into draft</span>
            )}
          </div>
        </div>
      )}

      {/* Optional Saved Vault Reference Bar */}
      {comparedBook && (
        <div className="animate-museum-reveal mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#49A87E]/35 pb-3 text-xs">
          <span className="font-semibold text-[#49A87E]">Elena Saved Vault</span>
          <span className="font-mono-tabular break-all text-sm text-[#F5F3F8]">
            {INTENDED_ADDRESS}
          </span>
        </div>
      )}

      {/* Stage 2+: Transfer Draft & Character-by-Character Forensic Reveal */}
      {stage !== 'activity' && (
        <div className="animate-museum-reveal mt-5 space-y-4">
          {(stage !== 'sent' || showActivityHistory) && (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <span className="text-xs tracking-wider text-[#D8C8FF]">
                  Simulated Send Draft
                </span>
                <span className="font-mono-tabular text-base font-semibold text-[#F5F3F8]">
                  500.00 USDC
                </span>
              </div>

              <div
                className={`cue-focus-panel border border-white/15 bg-[#141419] p-5 ${
                  activeCueId === '001-paste' ||
                  activeCueId === '001-middle' ||
                  activeCueId === '001-preview'
                    ? 'cue-focus-active'
                    : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B3C4]">
                  <span>Copied Destination Address</span>
                  <span className="font-mono-tabular text-[#D8C8FF]">
                    Wallet Preview: 0x71C4...89A2
                  </span>
                </div>

                <p
                  aria-label="Copied destination address"
                  className="font-mono-tabular mt-3 break-all text-base leading-relaxed tracking-wide sm:text-lg"
                >
                  {stage === 'inspected' || stage === 'sent' ? (
                    addressDiff.map((seg) => (
                      <span
                        key={seg.index}
                        className={
                          seg.matches
                            ? 'text-[#49A87E]'
                            : 'bg-[#E0675A]/25 text-[#F5F3F8] underline decoration-[#E0675A]'
                        }
                      >
                        {seg.char}
                      </span>
                    ))
                  ) : (
                    <span className="text-[#F5F3F8]">{POISONED_ADDRESS}</span>
                  )}
                </p>
              </div>
            </>
          )}

          {stage === 'copied' && (
            <button
              type="button"
              onClick={handleInspectCharacters}
              className="guided-target-highlight inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9326FF]"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Inspect Full Address Characters</span>
            </button>
          )}

          {stage === 'inspected' && (
            <div className="animate-museum-reveal space-y-5">
              <div className="flex items-start gap-3 border border-[#E0675A]/45 bg-[#E0675A]/10 p-4 text-sm text-[#F5F3F8]">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#E0675A]"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  <strong>32 middle characters do not match</strong> Elena’s saved vault, even
                  though the first four (0x71C4) and last four (89A2) look identical.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSimulateSend}
                className="guided-target-highlight inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9326FF]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Simulate Transfer Outcome</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {stage === 'sent' && (
            <div
              role="status"
              className={`cue-focus-panel animate-museum-reveal flex items-start gap-3 border border-[#D8C8FF]/40 bg-[#7D00FF]/15 p-4 text-sm text-[#F5F3F8] ${
                activeCueId === '001-settled' || activeCueId === '001-final'
                  ? 'cue-focus-active'
                  : ''
              }`}
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#D8C8FF]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Simulated Outcome: 500 USDC Settled Permanently
                </p>
                <p className="mt-1 text-[14px] leading-relaxed text-[#F5F3F8]/85">
                  32 middle characters differed from Elena’s saved vault. Once confirmed on a
                  public ledger, the transfer cannot be reversed or canceled.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
