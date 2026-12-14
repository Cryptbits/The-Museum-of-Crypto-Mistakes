import {
  AudioPreferences,
  BetterWayRecord,
  CharacterIdentity,
  ExhibitAttemptRecord,
  ExhibitId,
  VisitorProgress,
  VisitorReportSummary,
} from '../types/museum';

export const STORAGE_KEY = 'museum_crypto_mistakes_v3';

export const EXHIBIT_SEQUENCE: ExhibitId[] = [
  'exhibit-001',
  'exhibit-002',
  'exhibit-003',
  'exhibit-004',
  'exhibit-005',
];

export const CHARACTER_IDENTITIES: Record<CharacterIdentity['id'], CharacterIdentity> = {
  'vault-guardian': {
    id: 'vault-guardian',
    title: 'THE VAULT GUARDIAN',
    subtitle: 'Keeper of Permissions and Disciplined Custody',
    archiveRank: 'Safeguard Distinction',
    imagePath: '/src/assets/images/character_vault_guardian_1797117409634.jpg',
    imageAlt:
      'Portrait of The Vault Guardian standing beside an architectural bronze and glass lock sculpture',
    description:
      'You inspected spending limits carefully, protected recovery words offline, and balanced convenient access with disciplined security boundaries.',
  },
  'chain-detective': {
    id: 'chain-detective',
    title: 'THE CHAIN DETECTIVE',
    subtitle: 'Forensic Observer of Hidden Anomalies',
    archiveRank: 'Forensic Merit',
    imagePath: '/src/assets/images/character_chain_detective_1797117409170.jpg',
    imageAlt:
      'Portrait of The Chain Detective holding a faceted brass and violet prism magnifying lens',
    description:
      'You paused to examine deeper evidence across the exhibition, uncovering subtle address mismatches, disguised prompts, and hollow project claims.',
  },
  'crypto-strategist': {
    id: 'crypto-strategist',
    title: 'THE CRYPTO STRATEGIST',
    subtitle: 'Architect of Informed and Guided Decisions',
    archiveRank: 'Strategic Insight',
    imagePath: '/src/assets/images/character_crypto_strategist_1797117408762.jpg',
    imageAlt:
      'Portrait of The Crypto Strategist examining translucent geometric ledger planes',
    description:
      'You connected every security lesson with the guided purchase walkthrough, pairing healthy skepticism with clearer everyday habits.',
  },
  'curious-explorer': {
    id: 'curious-explorer',
    title: 'THE CURIOUS EXPLORER',
    subtitle: 'Traveler Through Expensive Lessons',
    archiveRank: 'First Expedition',
    imagePath: '/src/assets/images/character_curious_explorer_1797117409758.jpg',
    imageAlt:
      'Portrait of The Curious Explorer holding a brass lantern beneath a carved stone archway',
    description:
      'You stepped through simulated pitfalls where mistakes cost nothing, leaving with sharper instincts for addresses, signatures, and safe first steps.',
  },
};

export function createDefaultAudioPreferences(): AudioPreferences {
  return {
    soundEnabled: true,
    narrationEnabled: true,
    captionsEnabled: true,
  };
}

export function createInitialProgress(): VisitorProgress {
  return {
    visitorName: 'Museum Visitor',
    enteredMuseum: false,
    activeExhibitId: 'exhibit-001',
    attempts: {},
    betterWay: null,
    audio: createDefaultAudioPreferences(),
  };
}

export function loadVisitorProgress(): VisitorProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialProgress();
    }
    const parsed = JSON.parse(raw) as Partial<VisitorProgress>;
    const activeId = EXHIBIT_SEQUENCE.includes(parsed.activeExhibitId as ExhibitId)
      ? (parsed.activeExhibitId as ExhibitId)
      : 'exhibit-001';

    return {
      visitorName:
        typeof parsed.visitorName === 'string' && parsed.visitorName.trim()
          ? parsed.visitorName
          : 'Museum Visitor',
      enteredMuseum: Boolean(parsed.enteredMuseum),
      activeExhibitId: activeId,
      attempts: parsed.attempts && typeof parsed.attempts === 'object' ? parsed.attempts : {},
      betterWay:
        parsed.betterWay && typeof parsed.betterWay === 'object'
          ? parsed.betterWay
          : null,
      audio: {
        soundEnabled: parsed.audio?.soundEnabled ?? true,
        narrationEnabled: parsed.audio?.narrationEnabled ?? true,
        captionsEnabled: parsed.audio?.captionsEnabled ?? true,
      },
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveVisitorProgress(progress: VisitorProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearVisitorProgress(keepAudio?: AudioPreferences): VisitorProgress {
  const fresh = createInitialProgress();
  if (keepAudio) {
    fresh.audio = { ...keepAudio };
  }
  saveVisitorProgress(fresh);
  return fresh;
}

export function getNextPendingExhibitId(progress: VisitorProgress): ExhibitId | null {
  for (const id of EXHIBIT_SEQUENCE) {
    if (!progress.attempts[id]?.completed) {
      return id;
    }
  }
  return null;
}

export function recordExhibitCompletion(
  progress: VisitorProgress,
  record: ExhibitAttemptRecord
): VisitorProgress {
  const updatedAttempts = {
    ...progress.attempts,
    [record.exhibitId]: record,
  };
  const nextTemp: VisitorProgress = {
    ...progress,
    enteredMuseum: true,
    attempts: updatedAttempts,
  };
  const nextPending = getNextPendingExhibitId(nextTemp);
  const next: VisitorProgress = {
    ...nextTemp,
    activeExhibitId: nextPending ?? 'exhibit-005',
  };
  saveVisitorProgress(next);
  return next;
}

export function recordBetterWayCompletion(
  progress: VisitorProgress,
  record: BetterWayRecord
): VisitorProgress {
  const next: VisitorProgress = {
    ...progress,
    enteredMuseum: true,
    betterWay: record,
  };
  saveVisitorProgress(next);
  return next;
}

export function assignCharacterIdentity(progress: VisitorProgress): CharacterIdentity {
  const completedIds = EXHIBIT_SEQUENCE.filter(
    (id) => progress.attempts[id]?.completed
  );
  const deepCount = completedIds.filter(
    (id) => progress.attempts[id]?.deepInspected
  ).length;
  const completedCount = completedIds.length;
  const betterWayDone = Boolean(progress.betterWay?.completed);

  if (completedCount === 0) {
    return CHARACTER_IDENTITIES['curious-explorer'];
  }

  const vaultHabits =
    Boolean(progress.attempts['exhibit-003']?.deepInspected) &&
    Boolean(progress.attempts['exhibit-005']?.completed);
  const forensicDepth =
    Boolean(progress.attempts['exhibit-001']?.deepInspected) ||
    Boolean(progress.attempts['exhibit-002']?.deepInspected) ||
    Boolean(progress.attempts['exhibit-004']?.deepInspected);

  if (completedCount === EXHIBIT_SEQUENCE.length && betterWayDone && vaultHabits && deepCount >= 3) {
    return CHARACTER_IDENTITIES['vault-guardian'];
  }
  if (deepCount >= 2 && forensicDepth) {
    return CHARACTER_IDENTITIES['chain-detective'];
  }
  if (betterWayDone && completedCount >= 3) {
    return CHARACTER_IDENTITIES['crypto-strategist'];
  }
  return CHARACTER_IDENTITIES['curious-explorer'];
}

export function buildVisitorReport(progress: VisitorProgress): VisitorReportSummary {
  const completedRecords = EXHIBIT_SEQUENCE.map((id) => progress.attempts[id]).filter(
    (record): record is ExhibitAttemptRecord => Boolean(record && record.completed)
  );
  const deepInspectionCount = completedRecords.filter((r) => r.deepInspected).length;
  const betterWayCompleted = Boolean(progress.betterWay?.completed);

  return {
    completedCount: completedRecords.length,
    totalExhibits: EXHIBIT_SEQUENCE.length,
    deepInspectionCount,
    betterWayCompleted,
    exhibitionCompleted:
      completedRecords.length === EXHIBIT_SEQUENCE.length && betterWayCompleted,
    character: assignCharacterIdentity(progress),
    completedRecords,
  };
}

export interface AddressSegment {
  char: string;
  index: number;
  matches: boolean;
  zone: 'prefix' | 'head' | 'middle' | 'tail';
}

export function diffHexAddresses(
  intended: string,
  executed: string
): AddressSegment[] {
  const len = Math.max(intended.length, executed.length);
  const segments: AddressSegment[] = [];
  for (let i = 0; i < len; i++) {
    const ch = executed[i] ?? '';
    const ref = intended[i] ?? '';
    let zone: AddressSegment['zone'] = 'middle';
    if (i < 2) zone = 'prefix';
    else if (i < 6) zone = 'head';
    else if (i >= len - 4) zone = 'tail';

    segments.push({
      char: ch,
      index: i,
      matches: ch.toLowerCase() === ref.toLowerCase(),
      zone,
    });
  }
  return segments;
}

export interface AllowanceExposureResult {
  requestedCapLabel: string;
  atRiskAmount: number;
  riskSeverity: 'Contained' | 'Elevated' | 'Total Exposure';
  explanation: string;
}

export function simulateAllowanceExposure(
  walletBalance: number,
  swapAmount: number,
  capMode: 'exact' | 'buffered' | 'unlimited'
): AllowanceExposureResult {
  if (capMode === 'exact') {
    return {
      requestedCapLabel: `${swapAmount.toLocaleString()} DAI (Exact Swap)`,
      atRiskAmount: 0,
      riskSeverity: 'Contained',
      explanation:
        'Once the 150 DAI trade settles, the remaining allowance drops to 0 DAI. Even if the contract is exploited later, zero extra DAI can be moved.',
    };
  }
  if (capMode === 'buffered') {
    const remainingCap = Math.max(0, 1000 - swapAmount);
    const exposed = Math.min(walletBalance - swapAmount, remainingCap);
    return {
      requestedCapLabel: '1,000 DAI (Buffered Cap)',
      atRiskAmount: Math.max(0, exposed),
      riskSeverity: 'Elevated',
      explanation: `After swapping ${swapAmount} DAI, ${remainingCap.toLocaleString()} DAI of unspent allowance remains open until revoked.`,
    };
  }
  const remainingWallet = Math.max(0, walletBalance - swapAmount);
  return {
    requestedCapLabel: 'Unlimited Permission',
    atRiskAmount: remainingWallet,
    riskSeverity: 'Total Exposure',
    explanation: `Unlimited approval gives the contract standing authority over all ${remainingWallet.toLocaleString()} remaining DAI and any future DAI deposited.`,
  };
}
