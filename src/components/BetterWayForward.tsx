import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  ExternalLink,
  Mail,
  ShieldCheck,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { MUSEUM_SOURCES } from '../data/exhibits';
import { BetterWayRecord, NarrationCue, SfxKind } from '../types/museum';
import { useNarrationSync } from '../utils/useNarrationSync';
import { MoonPayLogo } from './MoonPayLogo';

interface BetterWayForwardProps {
  savedRecord: BetterWayRecord | null;
  onComplete: (record: BetterWayRecord) => void;
  onEnterAchievement: () => void;
  onBackToHall: () => void;
  onPlaySfx: (kind: SfxKind) => void;
  onNarrate: (text: string, cues?: NarrationCue[]) => void;
}

const STEPS = [
  '1. Where to Start',
  '2. Verification',
  '3. Asset & Amount',
  '4. Wallet Details',
  '5. Pay & Review',
  '6. Confirmation',
  '7. Order Tracking',
];

interface AssetOption {
  id: string;
  name: string;
  network: string;
  note: string;
  ratePerUsd: number;
  sampleAddress: string;
  shortAddress: string;
}

const ASSETS: AssetOption[] = [
  {
    id: 'BTC',
    name: 'Bitcoin (BTC)',
    network: 'Bitcoin Network',
    note: 'Original decentralized settlement asset',
    ratePerUsd: 0.0000104,
    sampleAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    shortAddress: 'bc1q...0wlh',
  },
  {
    id: 'ETH',
    name: 'Ethereum (ETH)',
    network: 'Ethereum Mainnet',
    note: 'Native network and smart contract asset',
    ratePerUsd: 0.00029,
    sampleAddress: '0x71C4A9F201B448E3D9920144C28E1122AA3489A2',
    shortAddress: '0x71C4...89A2',
  },
  {
    id: 'SOL',
    name: 'Solana (SOL)',
    network: 'Solana Mainnet',
    note: 'High throughput application network asset',
    ratePerUsd: 0.0052,
    sampleAddress: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
    shortAddress: '7xKX...gAsU',
  },
  {
    id: 'USDC',
    name: 'USD Coin (USDC)',
    network: 'Ethereum Mainnet',
    note: 'Dollar pegged digital asset',
    ratePerUsd: 1.0,
    sampleAddress: '0x71C4A9F201B448E3D9920144C28E1122AA3489A2',
    shortAddress: '0x71C4...89A2',
  },
];

const CURRENCIES = [
  { code: 'USD', symbol: '$', rateToUsd: 1.0 },
  { code: 'EUR', symbol: '€', rateToUsd: 1.08 },
  { code: 'GBP', symbol: '£', rateToUsd: 1.26 },
];

const AMOUNTS = ['50', '100', '250'];

const PAYMENT_OPTIONS = [
  {
    id: 'card',
    label: 'Credit or Debit Card',
    note: 'Eligible regions',
    detail: 'May check card ownership during setup',
  },
  {
    id: 'wallet-pay',
    label: 'Apple Pay or Google Pay',
    note: 'Where supported',
    detail: 'Compatible devices and jurisdictions',
  },
  {
    id: 'paypal',
    label: 'PayPal',
    note: 'Select regions',
    detail: 'Depends on region and eligibility',
  },
  {
    id: 'bank',
    label: 'Local Bank Transfer',
    note: 'Region dependent',
    detail: 'ACH, SEPA, or Faster Payments rails',
  },
  {
    id: 'balance',
    label: 'MoonPay Balance (Optional)',
    note: 'Where supported',
    detail: 'Optional product in eligible markets',
  },
];

const STEP_NARRATIONS: { text: string; cues: NarrationCue[] }[] = [
  {
    text: 'Stage one. Choose where to start. People can begin directly with MoonPay or inside supported partner wallets, apps, and websites.',
    cues: [
      { id: 'mp-s1-open', phrase: 'Choose where to start', fallbackRatio: 0 },
      { id: 'mp-s1-partner', phrase: 'supported partner wallets', fallbackRatio: 0.45 },
    ],
  },
  {
    text: 'Stage two. Account and verification. Depending on your location, eligibility, and flow, you may need to create an account and complete identity verification.',
    cues: [
      { id: 'mp-s2-verify', phrase: 'Account and verification', fallbackRatio: 0 },
      { id: 'mp-s2-eligibility', phrase: 'location, eligibility', fallbackRatio: 0.48 },
    ],
  },
  {
    text: 'Stage three. Choose an asset and enter an amount in familiar currency. Minimum thresholds help cover underlying network fees.',
    cues: [
      { id: 'mp-s3-asset', phrase: 'Choose an asset', fallbackRatio: 0 },
      { id: 'mp-s3-amount', phrase: 'familiar currency', fallbackRatio: 0.48 },
    ],
  },
  {
    text: 'Stage four. Provide or confirm the wallet where your crypto should be delivered. Supported partner wallets can fill this address automatically.',
    cues: [
      { id: 'mp-s4-wallet', phrase: 'confirm the wallet', fallbackRatio: 0 },
      { id: 'mp-s4-fill', phrase: 'fill this address automatically', fallbackRatio: 0.48 },
    ],
  },
  {
    text: 'Stage five. Review available payment methods, the quoted exchange rate, and applicable fees. Available methods and rates depend on your location and eligibility.',
    cues: [
      { id: 'mp-s5-pay', phrase: 'available payment methods', fallbackRatio: 0 },
      { id: 'mp-s5-quote', phrase: 'quoted exchange rate', fallbackRatio: 0.46 },
    ],
  },
  {
    text: 'Stage six. Once you have checked every detail, you can confirm the simulated order.',
    cues: [
      { id: 'mp-s6-confirm', phrase: 'checked every detail', fallbackRatio: 0 },
    ],
  },
  {
    text: 'Stage seven. After an order is placed, MoonPay provides confirmation and order tracking so you can follow its progress cleanly.',
    cues: [
      { id: 'mp-s7-track', phrase: 'confirmation and order tracking', fallbackRatio: 0 },
      { id: 'mp-s7-progress', phrase: 'follow its progress', fallbackRatio: 0.48 },
    ],
  },
];

export function BetterWayForward({
  savedRecord,
  onComplete,
  onEnterAchievement,
  onBackToHall,
  onPlaySfx,
  onNarrate,
}: BetterWayForwardProps) {
  const { activeCueId, isPaused } = useNarrationSync();
  const [enteredDemo, setEnteredDemo] = useState<boolean>(Boolean(savedRecord?.completed));
  const [step, setStep] = useState<number>(savedRecord?.completed ? 6 : 0);
  const [entryOrigin, setEntryOrigin] = useState<'partner' | 'direct'>(
    savedRecord?.entryOrigin ?? 'partner'
  );
  const [accountState, setAccountState] = useState<'new' | 'returning'>('new');
  const [selectedAsset, setSelectedAsset] = useState<string>(
    savedRecord?.selectedAsset ?? 'ETH'
  );
  const [currencyCode, setCurrencyCode] = useState<string>('USD');
  const [selectedAmountVal, setSelectedAmountVal] = useState<string>(() => {
    const raw = savedRecord?.selectedAmount ?? '$100';
    return raw.replace(/[^0-9]/g, '') || '100';
  });
  const [inputMode, setInputMode] = useState<'fiat' | 'crypto'>('fiat');
  const [walletMode, setWalletMode] = useState<'partner' | 'manual'>(
    savedRecord?.walletMode ?? 'partner'
  );
  const [manualAddressTouched, setManualAddressTouched] = useState<boolean>(false);
  const [customAddress, setCustomAddress] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>(
    savedRecord?.paymentMethod ?? 'card'
  );
  const [showBreakdown, setShowBreakdown] = useState<boolean>(true);
  const [reviewedTerms, setReviewedTerms] = useState<boolean>(
    Boolean(savedRecord?.completed)
  );
  const [confirmed, setConfirmed] = useState<boolean>(Boolean(savedRecord?.completed));

  const assetObj = ASSETS.find((a) => a.id === selectedAsset) ?? ASSETS[1];
  const currencyObj =
    CURRENCIES.find((c) => c.code === currencyCode) ?? CURRENCIES[0];

  const numericFiat = Number(selectedAmountVal) || 100;
  const usdEquivalent = numericFiat * currencyObj.rateToUsd;
  const sampleNetworkFee =
    selectedAsset === 'BTC' ? 2.4 : selectedAsset === 'SOL' ? 0.15 : 1.85;
  const sampleServiceFee = Number((usdEquivalent * 0.035).toFixed(2));
  const netUsdValue = Math.max(0, usdEquivalent - sampleNetworkFee - sampleServiceFee);
  const estimatedCryptoAmount = (netUsdValue * assetObj.ratePerUsd).toFixed(
    selectedAsset === 'USDC' ? 2 : selectedAsset === 'BTC' ? 6 : 4
  );

  const effectiveManualAddress =
    manualAddressTouched && customAddress.trim().length > 0
      ? customAddress.trim()
      : assetObj.sampleAddress;

  const displayShortAddress =
    walletMode === 'manual' && manualAddressTouched && customAddress.trim().length > 0
      ? effectiveManualAddress.length > 14
        ? `${effectiveManualAddress.slice(0, 6)}...${effectiveManualAddress.slice(-4)}`
        : effectiveManualAddress
      : assetObj.shortAddress;

  const activePaymentLabel =
    PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.label ?? 'Credit or Debit Card';

  const handleBeginWalkthrough = () => {
    onPlaySfx('riser');
    setEnteredDemo(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const first = STEP_NARRATIONS[0];
    onNarrate(first.text, first.cues);
  };

  const handleGoToStep = (nextStep: number) => {
    onPlaySfx('click');
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const beat = STEP_NARRATIONS[nextStep];
    if (beat) {
      onNarrate(beat.text, beat.cues);
    }
  };

  const handleSelectOrigin = (origin: 'partner' | 'direct') => {
    onPlaySfx('discover');
    setEntryOrigin(origin);
    setWalletMode(origin === 'partner' ? 'partner' : 'manual');
  };

  const handleConfirmPurchase = () => {
    onPlaySfx('success');
    setConfirmed(true);
    setStep(6);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const trackBeat = STEP_NARRATIONS[6];
    onNarrate(trackBeat.text, trackBeat.cues);
    onComplete({
      completed: true,
      selectedAsset,
      selectedAmount: `${currencyObj.symbol}${selectedAmountVal} ${currencyObj.code}`,
      walletMode,
      paymentMethod,
      entryOrigin,
      completedAt: new Date().toISOString(),
    });
  };

  return (
    <main
      className={`museum-spotlight flex-1 pb-5 ${
        isPaused ? 'cue-animation-paused' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 pt-3.5 sm:px-8">
        {/* Narrative Transition Intro: Meet MoonPay (Two-column editorial spread) */}
        {!enteredDemo ? (
          <>
            <button
              type="button"
              onClick={onBackToHall}
              className="inline-flex min-h-[40px] items-center gap-2 text-xs text-[#B8B3C4] transition-colors hover:text-[#F5F3F8]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Exhibition Hall</span>
            </button>

            <section
              aria-label="Better Way Forward Transition"
              className={`museum-card-glow animate-museum-reveal cue-focus-panel mt-4 border border-[#D8C8FF]/35 bg-[#141419] p-6 sm:p-8 lg:p-10 ${
                activeCueId === 'bw-puzzle' ? 'cue-focus-active' : ''
              }`}
            >
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Left Editorial Thesis & Primary Entry CTA */}
                <div className="lg:col-span-5">
                  <p className="text-xs tracking-widest text-[#D8C8FF]">
                    Closing Exhibition Chapter
                  </p>

                  <h1
                    style={{ textWrap: 'balance' }}
                    className="font-display mt-2.5 text-3xl font-medium leading-[1.08] text-[#F5F3F8] sm:text-4xl lg:text-[2.65rem]"
                  >
                    Understanding crypto matters. Knowing what to look out for matters. But
                    getting started should not feel like solving a puzzle.
                  </h1>

                  <p className="mt-4 text-sm leading-relaxed text-[#B8B3C4]">
                    Clear onboarding removes early confusion, while wallet recovery safety and
                    smart contract vigilance always remain in your hands.
                  </p>

                  <button
                    type="button"
                    onClick={handleBeginWalkthrough}
                    className="guided-target-highlight mt-6 inline-flex min-h-[50px] items-center gap-3 bg-[#7D00FF] px-6 py-3 text-xs font-semibold tracking-wider text-white transition-colors hover:bg-[#9326FF]"
                  >
                    <span>See How the Purchase Journey Works</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Right Authentic MoonPay Identity & Bridge Explanation */}
                <div
                  className={`cue-focus-panel border border-[#7D00FF]/45 bg-[#0D0D10] p-6 sm:p-7 lg:col-span-7 ${
                    activeCueId === 'bw-meet' || activeCueId === 'bw-infra'
                      ? 'cue-focus-active'
                      : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-display text-2xl italic text-[#D8B3FF] sm:text-3xl">
                      Meet
                    </p>
                    <MoonPayLogo className="h-7 w-auto text-[#F5F3F8] sm:h-8" />
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#F5F3F8]/95 sm:text-[15px]">
                    MoonPay is a financial technology company that builds payment infrastructure
                    for cryptocurrency. It provides ways to buy, sell, and swap digital assets
                    using familiar payment methods, and also powers crypto experiences inside
                    supported wallets, apps, and websites.
                  </p>

                  {/* Conceptual Bridge Visual */}
                  <div
                    className={`cue-focus-panel mt-5 grid grid-cols-1 gap-3 border border-white/15 bg-[#141419] p-4 sm:grid-cols-3 ${
                      activeCueId === 'bw-bridge' ? 'cue-focus-active' : ''
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#D8C8FF]">Traditional Money</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#B8B3C4]">
                        Cards, bank transfers, and supported mobile wallets you already recognize.
                      </p>
                    </div>
                    <div className="border-t border-white/10 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                      <p className="text-xs font-semibold text-[#F5F3F8]">MoonPay Bridge</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#B8B3C4]">
                        Clear step-by-step checkout, verification where needed, and order tracking.
                      </p>
                    </div>
                    <div className="border-t border-white/10 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                      <p className="text-xs font-semibold text-[#49A87E]">Your Wallet</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#B8B3C4]">
                        Digital assets delivered to an address you provide or confirm yourself.
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-[#B8B3C4]">
                    Services, supported payment options, and required verification steps vary by
                    location, eligibility, and whether you start directly on MoonPay or inside a
                    partner application.
                  </p>
                </div>
              </div>
            </section>
          </>
        ) : (
          <>
            {/* Compact Top Product Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onBackToHall}
                  className="inline-flex min-h-[38px] items-center gap-2 text-xs text-[#B8B3C4] transition-colors hover:text-[#F5F3F8]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Exhibition Hall</span>
                </button>
                <span aria-hidden="true" className="hidden text-white/20 sm:inline">
                  |
                </span>
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h1 className="font-display text-2xl font-medium text-[#F5F3F8] sm:text-3xl">
                    A Better Way Forward
                  </h1>
                  <span className="text-xs text-[#B8B3C4]">
                    Educational simulation · No live credentials or payments
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="font-mono-tabular text-xs text-[#D8C8FF]">
                  Stage {step + 1} of 7
                </span>
                <MoonPayLogo className="h-6 w-auto text-[#F5F3F8]" />
              </div>
            </div>

            <section
              aria-label="Interactive MoonPay Purchase Journey Simulation"
              className="museum-card-glow animate-museum-reveal mt-3 border border-[#7D00FF]/45 bg-[#141419] p-4"
            >
              {/* 7-Stage Stepper */}
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
                {STEPS.map((label, idx) => {
                  const active = idx === step;
                  const done = confirmed || idx < step;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => handleGoToStep(idx)}
                      className={`min-h-[36px] border px-2.5 py-1 text-left text-xs font-medium leading-tight transition-colors ${
                        active
                          ? 'border-[#7D00FF] bg-[#7D00FF] text-white'
                          : done
                          ? 'border-[#49A87E]/50 bg-[#49A87E]/10 text-[#F5F3F8]'
                          : 'border-white/15 bg-[#0D0D10] text-[#B8B3C4] hover:border-white/30 hover:text-[#F5F3F8]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Main 2-Column Purchase Workspace: Active Stage Controls + Live Order & Fee Summary */}
              <div className="mt-3 grid grid-cols-1 items-stretch gap-3.5 lg:grid-cols-12">
                {/* Left: Active Stage Interaction */}
                <div className="flex flex-col justify-between border border-white/15 bg-[#0D0D10] p-4 lg:col-span-7">
                  <div>
                    {/* STAGE 1: Choose where to start */}
                    {step === 0 && (
                      <div
                        className={`cue-focus-panel ${
                          activeCueId === 'mp-s1-open' || activeCueId === 'mp-s1-partner'
                            ? 'cue-focus-active border border-[#D8C8FF]/45 p-3'
                            : ''
                        }`}
                      >
                        <h2 className="font-display text-2xl text-[#F5F3F8]">
                          Stage 1: Choose Where to Start
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#B8B3C4]">
                          You can access MoonPay directly or use it inside supported partner
                          wallets, apps, and websites.
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => handleSelectOrigin('partner')}
                            aria-pressed={entryOrigin === 'partner'}
                            className={`flex min-h-[44px] flex-col items-start border p-4 text-left transition-colors ${
                              entryOrigin === 'partner'
                                ? 'border-[#7D00FF] bg-[#7D00FF]/15 text-[#F5F3F8]'
                                : 'border-white/15 bg-[#141419] text-[#B8B3C4] hover:border-white/30'
                            }`}
                          >
                            <div className="flex w-full flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#F5F3F8]">
                                Supported Partner Wallet or App
                              </span>
                              <span className="font-mono-tabular text-xs text-[#49A87E]">
                                Powered by MoonPay
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed">
                              The partner app remains your wallet, while MoonPay handles the
                              purchase flow and your wallet may supply your destination address
                              automatically.
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSelectOrigin('direct')}
                            aria-pressed={entryOrigin === 'direct'}
                            className={`flex min-h-[44px] flex-col items-start border p-4 text-left transition-colors ${
                              entryOrigin === 'direct'
                                ? 'border-[#7D00FF] bg-[#7D00FF]/15 text-[#F5F3F8]'
                                : 'border-white/15 bg-[#141419] text-[#B8B3C4] hover:border-white/30'
                            }`}
                          >
                            <div className="flex w-full flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#F5F3F8]">
                                Directly on MoonPay
                              </span>
                              <span className="font-mono-tabular text-xs text-[#D8C8FF]">
                                moonpay.com/buy
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed">
                              Start directly on MoonPay, then provide and verify your own
                              external wallet destination in Stage 4.
                            </p>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STAGE 2: Account and verification */}
                    {step === 1 && (
                      <div
                        className={`cue-focus-panel ${
                          activeCueId === 'mp-s2-verify' || activeCueId === 'mp-s2-eligibility'
                            ? 'cue-focus-active border border-[#D8C8FF]/45 p-3'
                            : ''
                        }`}
                      >
                        <h2 className="font-display text-2xl text-[#F5F3F8]">
                          Stage 2: Account and Verification
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#B8B3C4]">
                          Depending on your location, eligibility, and purchase flow, you may be
                          asked to create an account and complete identity verification before
                          buying.
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => {
                              onPlaySfx('click');
                              setAccountState('new');
                            }}
                            aria-pressed={accountState === 'new'}
                            className={`flex min-h-[44px] items-start gap-3 border p-4 text-left transition-colors ${
                              accountState === 'new'
                                ? 'border-[#7D00FF] bg-[#7D00FF]/15 text-[#F5F3F8]'
                                : 'border-white/15 bg-[#141419] text-[#B8B3C4]'
                            }`}
                          >
                            <UserCheck
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#D8C8FF]"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#F5F3F8]">
                                First-Time Account & Identity Check
                              </p>
                              <p className="mt-1 text-xs leading-relaxed">
                                Verify email and identity documents where required by local
                                regulations before placing an order.
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onPlaySfx('click');
                              setAccountState('returning');
                            }}
                            aria-pressed={accountState === 'returning'}
                            className={`flex min-h-[44px] items-start gap-3 border p-4 text-left transition-colors ${
                              accountState === 'returning'
                                ? 'border-[#7D00FF] bg-[#7D00FF]/15 text-[#F5F3F8]'
                                : 'border-white/15 bg-[#141419] text-[#B8B3C4]'
                            }`}
                          >
                            <ShieldCheck
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#49A87E]"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#F5F3F8]">
                                Returning Verified Account
                              </p>
                              <p className="mt-1 text-xs leading-relaxed">
                                Previously verified customers typically sign in with email and
                                proceed directly to purchase details.
                              </p>
                            </div>
                          </button>
                        </div>

                        <p className="mt-3.5 text-xs leading-relaxed text-[#B8B3C4]">
                          Educational preview only: no personal documents, emails, or payment
                          credentials are collected in this exhibition.
                        </p>
                      </div>
                    )}

                    {/* STAGE 3: Choose an asset & amount */}
                    {step === 2 && (
                      <div
                        className={`cue-focus-panel ${
                          activeCueId === 'mp-s3-asset' || activeCueId === 'mp-s3-amount'
                            ? 'cue-focus-active border border-[#D8C8FF]/45 p-3'
                            : ''
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h2 className="font-display text-2xl text-[#F5F3F8]">
                              Stage 3: Choose an Asset and Amount
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-[#B8B3C4]">
                              Select the digital asset and a familiar currency amount. Minimum
                              thresholds help cover network fees.
                            </p>
                          </div>

                          <div className="inline-flex border border-white/20 bg-[#141419] shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onPlaySfx('click');
                                setInputMode('fiat');
                              }}
                              className={`min-h-[38px] px-3 text-xs font-medium transition-colors ${
                                inputMode === 'fiat'
                                  ? 'bg-[#7D00FF] text-white'
                                  : 'text-[#B8B3C4] hover:text-[#F5F3F8]'
                              }`}
                            >
                              Fiat
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onPlaySfx('click');
                                setInputMode('crypto');
                              }}
                              className={`min-h-[38px] px-3 text-xs font-medium transition-colors ${
                                inputMode === 'crypto'
                                  ? 'bg-[#7D00FF] text-white'
                                  : 'text-[#B8B3C4] hover:text-[#F5F3F8]'
                              }`}
                            >
                              Crypto
                            </button>
                          </div>
                        </div>

                        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {ASSETS.map((asset) => (
                            <button
                              key={asset.id}
                              type="button"
                              onClick={() => {
                                onPlaySfx('click');
                                setSelectedAsset(asset.id);
                              }}
                              aria-pressed={selectedAsset === asset.id}
                              className={`min-h-[44px] border p-3 text-left transition-colors ${
                                selectedAsset === asset.id
                                  ? 'border-[#7D00FF] bg-[#7D00FF]/15 text-[#F5F3F8]'
                                  : 'border-white/15 bg-[#141419] text-[#B8B3C4] hover:border-white/30'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono-tabular text-xs font-semibold text-[#F5F3F8]">
                                  {asset.name}
                                </span>
                                <span className="text-xs text-[#D8C8FF]">{asset.network}</span>
                              </div>
                              <p className="mt-0.5 text-xs">{asset.note}</p>
                            </button>
                          ))}
                        </div>

                        <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                          <label htmlFor="moonpay-currency-select" className="sr-only">
                            Select Fiat Currency
                          </label>
                          <select
                            id="moonpay-currency-select"
                            value={currencyCode}
                            onChange={(e) => {
                              onPlaySfx('click');
                              setCurrencyCode(e.target.value);
                            }}
                            className="min-h-[44px] border border-white/20 bg-[#141419] px-3 text-xs font-semibold text-[#F5F3F8]"
                          >
                            {CURRENCIES.map((cur) => (
                              <option key={cur.code} value={cur.code}>
                                {cur.code}
                              </option>
                            ))}
                          </select>

                          {AMOUNTS.map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => {
                                onPlaySfx('click');
                                setSelectedAmountVal(amt);
                              }}
                              className={`min-h-[44px] border px-5 py-2 font-mono-tabular text-xs font-semibold transition-colors ${
                                selectedAmountVal === amt
                                  ? 'border-[#7D00FF] bg-[#7D00FF] text-white'
                                  : 'border-white/20 bg-[#141419] text-[#F5F3F8] hover:border-[#D8C8FF]'
                              }`}
                            >
                              {currencyObj.symbol}
                              {amt} {currencyObj.code}
                            </button>
                          ))}

                          <span className="ml-auto font-mono-tabular text-xs font-semibold text-[#D8C8FF]">
                            {inputMode === 'fiat'
                              ? `~${estimatedCryptoAmount} ${selectedAsset}`
                              : `${estimatedCryptoAmount} ${selectedAsset} (~${currencyObj.symbol}${selectedAmountVal})`}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* STAGE 4: Wallet details */}
                    {step === 3 && (
                      <div
                        className={`cue-focus-panel ${
                          activeCueId === 'mp-s4-wallet' || activeCueId === 'mp-s4-fill'
                            ? 'cue-focus-active border border-[#D8C8FF]/45 p-3'
                            : ''
                        }`}
                      >
                        <h2 className="font-display text-2xl text-[#F5F3F8]">
                          Stage 4: Provide or Confirm Wallet Details
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#B8B3C4]">
                          Confirm the destination wallet where your crypto should be sent. A
                          supported partner wallet can fill your address automatically; MoonPay
                          does not operate every external wallet.
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => {
                              onPlaySfx('click');
                              setWalletMode('partner');
                            }}
                            aria-pressed={walletMode === 'partner'}
                            className={`flex min-h-[44px] items-start gap-3 border p-4 text-left transition-colors ${
                              walletMode === 'partner'
                                ? 'border-[#7D00FF] bg-[#7D00FF]/15 text-[#F5F3F8]'
                                : 'border-white/15 bg-[#141419] text-[#B8B3C4]'
                            }`}
                          >
                            <Wallet
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#D8C8FF]"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#F5F3F8]">
                                Partner Wallet Auto-Fill
                              </p>
                              <p className="font-mono-tabular mt-1 text-xs text-[#49A87E]">
                                Filled for {assetObj.network}: {assetObj.shortAddress}
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onPlaySfx('click');
                              setWalletMode('manual');
                            }}
                            aria-pressed={walletMode === 'manual'}
                            className={`flex min-h-[44px] items-start gap-3 border p-4 text-left transition-colors ${
                              walletMode === 'manual'
                                ? 'border-[#7D00FF] bg-[#7D00FF]/15 text-[#F5F3F8]'
                                : 'border-white/15 bg-[#141419] text-[#B8B3C4]'
                            }`}
                          >
                            <ShieldCheck
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#D8C8FF]"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#F5F3F8]">
                                External Wallet Address
                              </p>
                              <p className="mt-1 text-xs">
                                Paste from your saved address book and verify every character.
                              </p>
                            </div>
                          </button>
                        </div>

                        {walletMode === 'manual' && (
                          <div className="mt-3.5 border border-white/15 bg-[#141419] p-3.5">
                            <label
                              htmlFor="simulated-wallet-address"
                              className="block text-xs font-medium text-[#D8C8FF]"
                            >
                              Simulated Destination Address ({assetObj.network})
                            </label>
                            <input
                              id="simulated-wallet-address"
                              type="text"
                              value={effectiveManualAddress}
                              onChange={(e) => {
                                setManualAddressTouched(true);
                                setCustomAddress(e.target.value);
                              }}
                              className="font-mono-tabular mt-1.5 min-h-[42px] w-full border border-white/20 bg-[#0D0D10] px-3 py-2 text-xs text-[#F5F3F8]"
                            />
                          </div>
                        )}

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B3C4]">
                          <span>
                            MoonPay also documents external wallets and native wallet setup when needed.
                          </span>
                          <a
                            href={MUSEUM_SOURCES.moonpayWallet.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-[#D8C8FF] hover:underline whitespace-nowrap"
                          >
                            <span>Wallet Address Guide</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    )}

                    {/* STAGE 5: Payment methods (Fee Breakdown sits right beside it in the Live Rail!) */}
                    {step === 4 && (
                      <div
                        className={`cue-focus-panel ${
                          activeCueId === 'mp-s5-pay'
                            ? 'cue-focus-active border border-[#D8C8FF]/45 p-3'
                            : ''
                        }`}
                      >
                        <h2 className="font-display text-2xl text-[#F5F3F8]">
                          Stage 5: Payment Methods and Rate Review
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#B8B3C4]">
                          Choose an illustrative payment method on the left and inspect the
                          quoted exchange rate and fees in the summary panel beside it.
                        </p>

                        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {PAYMENT_OPTIONS.map((pm) => (
                            <button
                              key={pm.id}
                              type="button"
                              onClick={() => {
                                onPlaySfx('click');
                                setPaymentMethod(pm.id);
                              }}
                              aria-pressed={paymentMethod === pm.id}
                              className={`flex min-h-[44px] flex-col justify-between border p-3 text-left transition-colors ${
                                paymentMethod === pm.id
                                  ? 'border-[#7D00FF] bg-[#7D00FF]/15 text-[#F5F3F8]'
                                  : 'border-white/15 bg-[#141419] text-[#B8B3C4] hover:border-white/30'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#F5F3F8]">
                                  <CreditCard
                                    className="h-3.5 w-3.5 shrink-0 text-[#D8C8FF]"
                                    aria-hidden="true"
                                  />
                                  {pm.label}
                                </span>
                                <span className="text-[#D8C8FF]">{pm.note}</span>
                              </div>
                              <p className="mt-1 text-xs">{pm.detail}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* STAGE 6: Confirmation */}
                    {step === 5 && (
                      <div
                        className={`cue-focus-panel ${
                          activeCueId === 'mp-s6-confirm'
                            ? 'cue-focus-active border border-[#D8C8FF]/45 p-3'
                            : ''
                        }`}
                      >
                        <h2 className="font-display text-2xl text-[#F5F3F8]">
                          Stage 6: Review and Confirm Simulated Order
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#B8B3C4]">
                          Check every transaction detail carefully before confirming. Confirming
                          this educational step opens the simulated order tracker.
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-3 border border-white/15 bg-[#141419] p-3.5 text-xs sm:grid-cols-4">
                          <div>
                            <span className="text-[#B8B3C4]">Asset</span>
                            <p className="font-mono-tabular mt-0.5 font-semibold text-[#F5F3F8]">
                              {estimatedCryptoAmount} {selectedAsset}
                            </p>
                          </div>
                          <div>
                            <span className="text-[#B8B3C4]">Amount</span>
                            <p className="font-mono-tabular mt-0.5 font-semibold text-[#F5F3F8]">
                              {currencyObj.symbol}
                              {selectedAmountVal} {currencyObj.code}
                            </p>
                          </div>
                          <div>
                            <span className="text-[#B8B3C4]">Destination</span>
                            <p className="font-mono-tabular mt-0.5 font-semibold text-[#49A87E]">
                              {walletMode === 'partner'
                                ? `Partner ${assetObj.shortAddress}`
                                : `External ${displayShortAddress}`}
                            </p>
                          </div>
                          <div>
                            <span className="text-[#B8B3C4]">Payment</span>
                            <p className="mt-0.5 font-semibold text-[#F5F3F8]">
                              {activePaymentLabel}
                            </p>
                          </div>
                        </div>

                        <label className="mt-3.5 flex min-h-[44px] cursor-pointer items-center gap-3 border border-white/15 bg-[#141419] px-3.5 py-2.5 text-xs text-[#F5F3F8]">
                          <input
                            type="checkbox"
                            checked={reviewedTerms}
                            onChange={(e) => {
                              onPlaySfx('click');
                              setReviewedTerms(e.target.checked);
                            }}
                            className="h-4 w-4 shrink-0 accent-[#7D00FF]"
                          />
                          <span>
                            I understand this is a simulated educational purchase and have
                            checked the destination address, asset, and illustrative details.
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={handleConfirmPurchase}
                          className="guided-target-highlight mt-4 inline-flex min-h-[46px] items-center gap-2 bg-[#7D00FF] px-6 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF]"
                        >
                          <span>Confirm Simulated Order</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    {/* STAGE 7: Order tracking */}
                    {step === 6 && (
                      <div
                        className={`cue-focus-panel ${
                          activeCueId === 'mp-s7-track' || activeCueId === 'mp-s7-progress'
                            ? 'cue-focus-active border border-[#D8C8FF]/45 p-3'
                            : ''
                        }`}
                      >
                        <h2 className="font-display text-2xl text-[#F5F3F8]">
                          Stage 7: Confirmation and Order Tracking
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#B8B3C4]">
                          After an order is placed, MoonPay provides confirmation and order
                          tracking so you can follow its progress cleanly.
                        </p>

                        {!confirmed ? (
                          <div className="mt-4 border border-white/15 bg-[#141419] p-4">
                            <p className="text-xs leading-relaxed text-[#F5F3F8]/90">
                              Click below to preview the simulated order confirmation and
                              tracking status view.
                            </p>
                            <button
                              type="button"
                              onClick={handleConfirmPurchase}
                              className="guided-target-highlight mt-3.5 inline-flex min-h-[44px] items-center gap-2 bg-[#7D00FF] px-6 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF]"
                            >
                              <span>Confirm Simulated Order</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <div
                            role="status"
                            className="animate-museum-reveal mt-4 space-y-3.5 border border-[#49A87E]/50 bg-[#49A87E]/10 p-4"
                          >
                            <div className="flex items-start gap-3">
                              <CheckCircle2
                                className="mt-0.5 h-5 w-5 shrink-0 text-[#49A87E]"
                                aria-hidden="true"
                              />
                              <div>
                                <p className="text-sm font-semibold text-[#F5F3F8]">
                                  Simulated Order Confirmed
                                </p>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#F5F3F8]/90">
                                  Your illustrative order for {estimatedCryptoAmount}{' '}
                                  {selectedAsset} ({currencyObj.symbol}
                                  {selectedAmountVal} {currencyObj.code}) is tracked below.
                                </p>
                              </div>
                            </div>

                            <div className="border border-white/15 bg-[#0D0D10] p-3.5 text-xs">
                              <div className="flex items-center gap-2 text-[#D8C8FF]">
                                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                <span className="font-semibold">
                                  Illustrative Order Status Tracker
                                </span>
                              </div>
                              <div className="mt-2.5 grid grid-cols-2 gap-2.5 font-mono-tabular text-xs sm:grid-cols-4">
                                <span className="border-t-2 border-[#49A87E] pt-1.5 text-[#49A87E]">
                                  1. Order Placed
                                </span>
                                <span className="border-t-2 border-[#49A87E] pt-1.5 text-[#49A87E]">
                                  2. Verification Check
                                </span>
                                <span className="border-t-2 border-[#49A87E] pt-1.5 text-[#49A87E]">
                                  3. Delivery Dispatched
                                </span>
                                <span className="border-t-2 border-[#D8C8FF] pt-1.5 text-[#F5F3F8]">
                                  4. {displayShortAddress}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={onEnterAchievement}
                              className="guided-target-highlight inline-flex min-h-[46px] items-center gap-2 bg-[#7D00FF] px-6 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF]"
                            >
                              <span>Complete Exhibition and Celebrate</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Stage Navigation Footer */}
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
                    <button
                      type="button"
                      disabled={step === 0}
                      onClick={() => handleGoToStep(Math.max(0, step - 1))}
                      className="min-h-[42px] border border-white/20 px-4 py-2 text-xs text-[#F5F3F8] disabled:opacity-40"
                    >
                      Previous Stage
                    </button>

                    {step < 6 && (
                      <button
                        type="button"
                        onClick={() => handleGoToStep(Math.min(6, step + 1))}
                        className="guided-target-highlight inline-flex min-h-[42px] items-center gap-2 bg-[#7D00FF] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#9326FF]"
                      >
                        <span>Next Stage</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Right: Live Simulated Order Summary, Fee Breakdown & Official References */}
                <aside
                  aria-label="Live purchase summary and fee breakdown"
                  className="flex flex-col justify-between gap-4 border border-white/15 bg-[#0D0D10] p-4 sm:p-5 lg:col-span-5"
                >
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold tracking-wider text-[#D8C8FF]">
                          Simulated Order Snapshot
                        </p>
                        <span className="font-mono-tabular text-xs text-[#49A87E]">
                          {confirmed ? 'Confirmed' : 'Live Preview'}
                        </span>
                      </div>

                      <dl className="mt-2.5 space-y-2 border border-white/10 bg-[#141419] p-3.5 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#B8B3C4]">Starting Flow</dt>
                          <dd className="font-medium text-[#F5F3F8]">
                            {entryOrigin === 'partner' ? 'Partner Wallet' : 'Direct MoonPay'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#B8B3C4]">Account Verification</dt>
                          <dd className="text-[#F5F3F8]">
                            {accountState === 'new' ? 'First-Time Check' : 'Returning Verified'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#B8B3C4]">Destination ({assetObj.network})</dt>
                          <dd className="font-mono-tabular text-[#49A87E]">
                            {walletMode === 'partner'
                              ? `Partner ${assetObj.shortAddress}`
                              : `External ${displayShortAddress}`}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#B8B3C4]">Payment Rail</dt>
                          <dd className="text-[#F5F3F8]">{activePaymentLabel}</dd>
                        </div>
                      </dl>
                    </div>

                    {/* Live Illustrative Quote & Fee Breakdown (Right next to Stage 5 Payment Options!) */}
                    <div
                      className={`cue-focus-panel border border-white/15 bg-[#141419] ${
                        activeCueId === 'mp-s5-quote' ? 'cue-focus-active' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onPlaySfx('click');
                          setShowBreakdown((prev) => !prev);
                        }}
                        aria-expanded={showBreakdown}
                        className="flex min-h-[42px] w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#F5F3F8]"
                      >
                        <span>
                          Illustrative Quote & Fee Breakdown ({estimatedCryptoAmount}{' '}
                          {selectedAsset})
                        </span>
                        {showBreakdown ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-[#D8C8FF]" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-[#D8C8FF]" aria-hidden="true" />
                        )}
                      </button>

                      {showBreakdown && (
                        <dl className="animate-museum-reveal space-y-2 border-t border-white/10 px-3.5 py-3 text-xs">
                          <div className="flex justify-between">
                            <dt className="text-[#B8B3C4]">Illustrative Order Amount</dt>
                            <dd className="font-mono-tabular text-[#F5F3F8]">
                              {currencyObj.symbol}
                              {selectedAmountVal}.00 {currencyObj.code}
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-[#B8B3C4]">Example Network Fee</dt>
                            <dd className="font-mono-tabular text-[#F5F3F8]">
                              ${sampleNetworkFee.toFixed(2)} USD
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-[#B8B3C4]">Example Service Fee</dt>
                            <dd className="font-mono-tabular text-[#F5F3F8]">
                              ${sampleServiceFee.toFixed(2)} USD
                            </dd>
                          </div>
                          <div className="flex justify-between border-t border-white/10 pt-2 font-semibold">
                            <dt className="text-[#D8C8FF]">
                              Illustrative {selectedAsset} Estimate
                            </dt>
                            <dd className="font-mono-tabular text-[#49A87E]">
                              {estimatedCryptoAmount} {selectedAsset}
                            </dd>
                          </div>
                        </dl>
                      )}
                    </div>
                  </div>

                  {/* Official References & Accuracy Notice */}
                  <div className="border-t border-white/10 pt-3 text-xs">
                    <p className="leading-relaxed text-[#B8B3C4]">
                      Payment methods, assets, and verification steps vary by jurisdiction and
                      eligibility. Sample educational numbers only.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-4">
                      <a
                        href={MUSEUM_SOURCES.moonpayBuy.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-[#D8C8FF] hover:underline"
                      >
                        <span>moonpay.com/buy</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <a
                        href={MUSEUM_SOURCES.moonpayGuide.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-[#D8C8FF] hover:underline"
                      >
                        <span>MoonPay Support Guide</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </aside>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
