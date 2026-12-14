import { useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { ExhibitAttemptRecord, NarrationCue, SfxKind } from '../../types/museum';
import { useNarrationSync } from '../../utils/useNarrationSync';

interface Exhibit005FirstStepProps {
  savedAttempt?: ExhibitAttemptRecord;
  onComplete: (record: ExhibitAttemptRecord) => void;
  onPlaySfx: (kind: SfxKind) => void;
  onNarrate: (text: string, cues?: NarrationCue[]) => void;
}

type Stage = 'recovery' | 'verify-quote' | 'completed';

export function Exhibit005FirstStep({
  savedAttempt,
  onComplete,
  onPlaySfx,
  onNarrate,
}: Exhibit005FirstStepProps) {
  const [stage, setStage] = useState<Stage>(
    savedAttempt?.completed ? 'completed' : 'recovery'
  );
  const [checkedCloudWarning, setCheckedCloudWarning] = useState<boolean>(
    Boolean(savedAttempt?.deepInspected)
  );
  const [recoveryWarning, setRecoveryWarning] = useState<string>('');
  const [showRecoveryRef, setShowRecoveryRef] = useState<boolean>(false);
  const { activeCueId, isPaused } = useNarrationSync();

  const handleTestCloud = () => {
    onPlaySfx('warning');
    setCheckedCloudWarning(true);
    const msg =
      'Saving recovery words in cloud photos exposes them if an account is breached. Store them offline on paper or stamped metal instead.';
    setRecoveryWarning(msg);
    onNarrate(msg, [{ id: '005-cloud-warn', phrase: 'cloud photos', fallbackRatio: 0 }]);
  };

  const handleSecureOffline = () => {
    onPlaySfx('riser');
    setRecoveryWarning('');
    setStage('verify-quote');
    onNarrate(
      'Recovery words stay safely offline. Now review Clara’s public destination address, target network, and fee quote before completing her simulated first step.',
      [
        { id: '005-offline', phrase: 'safely offline', fallbackRatio: 0 },
        { id: '005-quote', phrase: 'public destination address', fallbackRatio: 0.44 },
      ]
    );
  };

  const handleCompleteOnboarding = () => {
    onPlaySfx('success');
    setStage('completed');
    onNarrate(
      'Clara confirms her public receiving address and transparent fee summary without ever entering her recovery words. Step forward into A Better Way Forward.',
      [
        { id: '005-done', phrase: 'transparent fee summary', fallbackRatio: 0 },
        { id: '005-bridge', phrase: 'Better Way Forward', fallbackRatio: 0.56 },
      ]
    );
    onComplete({
      exhibitId: 'exhibit-005',
      completed: true,
      deepInspected: checkedCloudWarning,
      inspectionHighlight: 'Protected recovery words offline and verified purchase details',
      completedAt: new Date().toISOString(),
    });
  };

  const promptText =
    stage === 'recovery'
      ? 'Help Clara secure her twelve recovery words before buying her first ETH.'
      : stage === 'verify-quote'
      ? 'Confirm her public destination address, network, and transparent fee quote.'
      : 'Recovery stayed offline and purchase details were verified cleanly.';

  return (
    <div className={isPaused ? 'cue-animation-paused' : ''}>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <p className="text-xs tracking-widest text-[#D8C8FF]">
            Interactive Simulation
          </p>
          <h2 className="font-display mt-1 text-2xl text-[#F5F3F8] sm:text-3xl">
            Guide Clara’s First $100 ETH Purchase
          </h2>
          <p className="mt-1 text-[15px] text-[#B8B3C4]">{promptText}</p>
        </div>

        {stage !== 'recovery' && (
          <button
            type="button"
            onClick={() => setShowRecoveryRef((prev) => !prev)}
            className="min-h-[38px] text-xs font-medium text-[#D8C8FF] transition-colors hover:text-white shrink-0"
          >
            {showRecoveryRef ? 'Hide Recovery Step' : 'Review Recovery Step'}
          </button>
        )}
      </div>

      {/* Stage 1: Recovery Phrase Protection */}
      {(stage === 'recovery' || showRecoveryRef) && (
        <div
          className={`cue-focus-panel mt-5 border border-white/15 bg-[#141419] p-6 ${
            activeCueId === '005-recovery' ||
            activeCueId === '005-cloud-warn' ||
            activeCueId === '005-offline'
              ? 'cue-focus-active'
              : ''
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D8C8FF]">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Self-Custody Recovery Setup</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#B8B3C4]">
            Clara receives a twelve-word recovery phrase for her new wallet. Compare cloud
            photo storage versus keeping those words offline.
          </p>

          <div className="mt-4 space-y-3">
            <button
              type="button"
              disabled={stage !== 'recovery'}
              onClick={handleTestCloud}
              className="flex min-h-[46px] w-full items-center justify-between border border-white/15 px-4 py-2.5 text-left text-sm text-[#B8B3C4] transition-colors hover:border-[#E0675A]/60 hover:text-[#F5F3F8] disabled:opacity-60"
            >
              <span>Preview Cloud Photo Screenshot Risk</span>
              <span className="text-xs font-medium text-[#E0675A]">Inspect Risk</span>
            </button>

            <button
              type="button"
              disabled={stage !== 'recovery'}
              onClick={handleSecureOffline}
              className={`flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold transition-colors ${
                stage === 'recovery'
                  ? 'guided-target-highlight bg-[#7D00FF] text-white hover:bg-[#9326FF]'
                  : 'border border-[#49A87E]/50 bg-[#49A87E]/15 text-[#F5F3F8]'
              }`}
            >
              <span>Store Recovery Words Offline on Paper or Metal</span>
              <span className="text-xs">
                {stage === 'recovery' ? 'Select' : 'Secured'}
              </span>
            </button>
          </div>

          {recoveryWarning && (
            <p className="mt-4 flex items-start gap-2.5 text-sm text-[#E0675A]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{recoveryWarning}</span>
            </p>
          )}
        </div>
      )}

      {/* Stage 2+: Guided Purchase Summary */}
      {stage !== 'recovery' && (
        <div className="animate-museum-reveal mt-5 space-y-5">
          <div
            className={`cue-focus-panel border border-white/15 bg-[#141419] p-6 ${
              activeCueId === '005-quote' || activeCueId === '005-done'
                ? 'cue-focus-active'
                : ''
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D8C8FF]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Guided Purchase Summary</span>
            </div>

            <dl className="mt-4 divide-y divide-white/10 text-sm">
              <div className="flex flex-wrap justify-between gap-2 py-2.5">
                <dt className="text-[#B8B3C4]">Asset and Network</dt>
                <dd className="font-mono-tabular text-[#F5F3F8]">ETH on Ethereum</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-2.5">
                <dt className="text-[#B8B3C4]">Public Receiving Address</dt>
                <dd className="font-mono-tabular text-[#49A87E]">0x71C4...89A2</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-2.5">
                <dt className="text-[#B8B3C4]">Recovery Phrase Requested</dt>
                <dd className="font-semibold text-[#49A87E]">Never Required</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-2.5">
                <dt className="text-[#B8B3C4]">Fee Summary</dt>
                <dd className="font-mono-tabular text-[#49A87E]">Shown Before Confirming</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 pt-3">
                <dt className="font-medium text-[#F5F3F8]">Simulated Order Total</dt>
                <dd className="font-mono-tabular text-base font-semibold text-[#F5F3F8]">
                  $100.00 USD
                </dd>
              </div>
            </dl>
          </div>

          {stage === 'verify-quote' && (
            <button
              type="button"
              onClick={handleCompleteOnboarding}
              className="guided-target-highlight inline-flex min-h-[48px] items-center gap-2.5 bg-[#7D00FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9326FF]"
            >
              <span>Verify Details and Complete Threshold</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {stage === 'completed' && (
            <div
              role="status"
              className="flex items-start gap-3 border border-[#49A87E]/50 bg-[#49A87E]/10 p-4 text-sm text-[#F5F3F8]"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#49A87E]"
                aria-hidden="true"
              />
              <span>
                Threshold Complete: Clara kept her recovery phrase offline and verified her
                destination address, network, and transparent fee summary.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
