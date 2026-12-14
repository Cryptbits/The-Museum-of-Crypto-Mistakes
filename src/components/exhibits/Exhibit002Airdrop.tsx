import { useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Globe, Lock, MessageSquare } from 'lucide-react';
import { ExhibitAttemptRecord, NarrationCue, SfxKind } from '../../types/museum';
import { useNarrationSync } from '../../utils/useNarrationSync';

interface Exhibit002AirdropProps {
  savedAttempt?: ExhibitAttemptRecord;
  onComplete: (record: ExhibitAttemptRecord) => void;
  onPlaySfx: (kind: SfxKind) => void;
  onNarrate: (text: string, cues?: NarrationCue[]) => void;
}

type Stage = 'message' | 'portal' | 'domain-checked' | 'outcome';

export function Exhibit002Airdrop({
  savedAttempt,
  onComplete,
  onPlaySfx,
  onNarrate,
}: Exhibit002AirdropProps) {
  const [stage, setStage] = useState<Stage>(savedAttempt?.completed ? 'outcome' : 'message');
  const [domainInspected, setDomainInspected] = useState<boolean>(
    Boolean(savedAttempt?.deepInspected)
  );
  const [showMessageRef, setShowMessageRef] = useState<boolean>(false);
  const { activeCueId, isPaused } = useNarrationSync();

  const handleOpenPortal = () => {
    onPlaySfx('click');
    setStage('portal');
    onNarrate(
      'The message opens a polished claim site showing a security padlock. Look closely at the browser address bar to check the spelling.',
      [
        { id: '002-site', phrase: 'polished claim site', fallbackRatio: 0 },
        { id: '002-bar', phrase: 'browser address bar', fallbackRatio: 0.48 },
      ]
    );
  };

  const handleInspectDomain = () => {
    onPlaySfx('riser');
    setDomainInspected(true);
    setStage('domain-checked');
    onNarrate(
      'Ethereum is spelled with an r and an n instead of the letter m. Now inspect what the claim button actually asks Marcus to sign.',
      [
        { id: '002-rn', phrase: 'letter m', fallbackRatio: 0 },
        { id: '002-sign', phrase: 'claim button actually asks', fallbackRatio: 0.52 },
      ]
    );
  };

  const handleRevealOutcome = () => {
    onPlaySfx('warning');
    setStage('outcome');
    onNarrate(
      'Behind the bonus button sits a hidden asset approval granting transfer rights over existing collectibles. Rejecting the signature protects the wallet.',
      [
        { id: '002-approval', phrase: 'hidden asset approval', fallbackRatio: 0 },
        { id: '002-protect', phrase: 'Rejecting the signature', fallbackRatio: 0.55 },
      ]
    );
    onComplete({
      exhibitId: 'exhibit-002',
      completed: true,
      deepInspected: domainInspected,
      inspectionHighlight: 'Exposed lookalike domain and disguised wallet signature',
      completedAt: new Date().toISOString(),
    });
  };

  const promptText =
    stage === 'message'
      ? 'Open the urgent message link to see where it leads.'
      : stage === 'portal'
      ? 'Inspect the browser address bar beside the security padlock.'
      : stage === 'domain-checked'
      ? 'Inspect the hidden wallet permission behind the claim button.'
      : 'Rejecting disguised approval signatures protects existing wallet assets.';

  return (
    <div className={isPaused ? 'cue-animation-paused' : ''}>
      {/* Open Stage Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <p className="text-xs tracking-widest text-[#D8C8FF]">
            Interactive Simulation
          </p>
          <h2 className="font-display mt-1 text-2xl text-[#F5F3F8] sm:text-3xl">
            Follow Marcus’s Airdrop Prompt
          </h2>
          <p className="mt-1 text-[15px] text-[#B8B3C4]">{promptText}</p>
        </div>

        {stage !== 'message' && (
          <button
            type="button"
            onClick={() => setShowMessageRef((prev) => !prev)}
            className="min-h-[38px] text-xs font-medium text-[#D8C8FF] transition-colors hover:text-white shrink-0"
          >
            {showMessageRef ? 'Hide Original Message' : 'Review Original Message'}
          </button>
        )}
      </div>

      {/* Stage 1: Incoming Direct Message */}
      {(stage === 'message' || showMessageRef) && (
        <div
          className={`cue-focus-panel mt-5 border border-white/15 bg-[#141419] p-6 ${
            activeCueId === '002-inbox' ? 'cue-focus-active' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B3C4]">
            <span className="inline-flex items-center gap-2 font-semibold text-[#D8C8FF]">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>@Protocol_Airdrop_Desk</span>
            </span>
            <span>Account age: 2 days</span>
          </div>

          <p className="font-display mt-4 text-2xl text-[#F5F3F8]">
            “Congratulations! Your wallet qualifies for 2,400 Bonus Tokens.”
          </p>
          <p className="font-mono-tabular mt-2 text-sm text-[#E0675A]">
            Claim window closes in 14:22
          </p>

          {stage === 'message' && (
            <button
              type="button"
              onClick={handleOpenPortal}
              className="guided-target-highlight mt-6 inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9326FF]"
            >
              <span>Open Claim Portal Preview</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Stage 2+: Simulated Claim Browser Window */}
      {stage !== 'message' && (
        <div className="animate-museum-reveal mt-5 space-y-5">
          {/* Browser Address Bar */}
          <div
            className={`cue-focus-panel flex flex-wrap items-center justify-between gap-3 border border-white/20 bg-[#141419] px-4 py-3 ${
              activeCueId === '002-bar' || activeCueId === '002-rn'
                ? 'cue-focus-active'
                : ''
            }`}
          >
            <div className="flex items-center gap-2.5 font-mono-tabular text-sm">
              <Lock className="h-4 w-4 shrink-0 text-[#49A87E]" aria-hidden="true" />
              <span className="break-all text-[#F5F3F8]">
                https://
                {stage === 'domain-checked' || stage === 'outcome' ? (
                  <>
                    ethereu
                    <span className="bg-[#E0675A]/30 px-1 text-[#F5F3F8] underline decoration-[#E0675A]">
                      rn
                    </span>
                    -foundation-claims.example
                  </>
                ) : (
                  'ethereurn-foundation-claims.example'
                )}
              </span>
            </div>

            {stage === 'portal' && (
              <button
                type="button"
                onClick={handleInspectDomain}
                className="guided-target-highlight inline-flex min-h-[42px] items-center gap-2 bg-[#7D00FF] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#9326FF]"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                <span>Inspect Address Bar</span>
              </button>
            )}
          </div>

          {stage === 'domain-checked' && (
            <div className="animate-museum-reveal border border-[#E0675A]/45 bg-[#E0675A]/10 p-4 text-sm leading-relaxed text-[#F5F3F8]">
              <strong>Lookalike Spelling Detected:</strong> The padlock only encrypts traffic.
              The URL substitutes <strong>r + n</strong> for <strong>m</strong> to mimic an
              official domain.
            </div>
          )}

          {/* Hidden Signature Reveal (Stage 3 & Outcome) */}
          {(stage === 'domain-checked' || stage === 'outcome') && (
            <div
              className={`cue-focus-panel border border-white/15 bg-[#141419] p-5 ${
                activeCueId === '002-sign' || activeCueId === '002-approval'
                  ? 'cue-focus-active'
                  : ''
              }`}
            >
              <p className="text-xs tracking-wider text-[#D8C8FF]">
                Hidden Wallet Signature Behind “Claim Tokens”
              </p>
              <p className="font-mono-tabular mt-2.5 break-all text-sm text-[#F5F3F8]">
                setApprovalForAll(operator: 0x9F21...4B08, approved: true)
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#B8B3C4]">
                Instead of delivering a gift, this signature grants an outside operator
                permission to transfer collectibles already inside Marcus’s wallet.
              </p>

              {stage === 'domain-checked' && (
                <button
                  type="button"
                  onClick={handleRevealOutcome}
                  className="guided-target-highlight mt-5 inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9326FF]"
                >
                  <span>Inspect Signature Consequence</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {stage === 'outcome' && (
            <div
              role="status"
              className="animate-museum-reveal flex items-start gap-3 border border-[#D8C8FF]/40 bg-[#7D00FF]/15 p-4 text-sm text-[#F5F3F8]"
            >
              {domainInspected ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#D8C8FF]"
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
                  Simulated Outcome: Signing Drains Existing Assets
                </p>
                <p className="mt-1 text-[14px] leading-relaxed text-[#F5F3F8]/85">
                  A genuine reward never asks for transfer authority over holdings you already
                  own. Rejecting the prompt keeps the wallet intact.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
