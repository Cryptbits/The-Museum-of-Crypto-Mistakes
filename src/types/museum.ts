export type ExhibitId =
  | 'exhibit-001'
  | 'exhibit-002'
  | 'exhibit-003'
  | 'exhibit-004'
  | 'exhibit-005';

export type MuseumView =
  | 'entrance'
  | 'hall'
  | 'exhibit'
  | 'better-way'
  | 'notes'
  | 'report';

export type CharacterId =
  | 'chain-detective'
  | 'vault-guardian'
  | 'crypto-strategist'
  | 'curious-explorer';

export type AudioStage =
  | 'entrance'
  | 'hall'
  | 'simulation'
  | 'better-way'
  | 'achievement';

export type SfxKind = 'click' | 'discover' | 'warning' | 'riser' | 'success' | 'fanfare';

export type NarrationStatus = 'idle' | 'speaking' | 'paused';

export interface NarrationCue {
  id: string;
  phrase: string;
  fallbackRatio: number;
}

export interface SourceReference {
  title: string;
  publisher: string;
  url: string;
  relevance: string;
}

export interface ExhibitCatalogItem {
  id: ExhibitId;
  number: string;
  galleryWing: string;
  title: string;
  subtitle: string;
  themeLabel: string;
  imagePath: string;
  imageAlt: string;
  placardCaption: string;
  fictionalNotice: string;
  openingNarration: string;
  openingCues?: NarrationCue[];
  summary: string;
  whatHappenedTitle: string;
  whatHappenedBody: string;
  lessonTitle: string;
  lessonBody: string;
  keyTakeaways: string[];
  betterWayBridge: string;
  sources: SourceReference[];
}

export interface ExhibitAttemptRecord {
  exhibitId: ExhibitId;
  completed: boolean;
  deepInspected: boolean;
  inspectionHighlight: string;
  completedAt: string;
}

export interface BetterWayRecord {
  completed: boolean;
  selectedAsset: string;
  selectedAmount: string;
  walletMode: 'partner' | 'manual';
  paymentMethod: string;
  entryOrigin?: 'direct' | 'partner';
  completedAt: string;
}

export interface AudioPreferences {
  soundEnabled: boolean;
  narrationEnabled: boolean;
  captionsEnabled: boolean;
}

export interface VisitorProgress {
  visitorName: string;
  enteredMuseum: boolean;
  activeExhibitId: ExhibitId;
  attempts: Partial<Record<ExhibitId, ExhibitAttemptRecord>>;
  betterWay: BetterWayRecord | null;
  audio: AudioPreferences;
}

export interface CharacterIdentity {
  id: CharacterId;
  title: string;
  subtitle: string;
  archiveRank: string;
  imagePath: string;
  imageAlt: string;
  description: string;
}

export interface VisitorReportSummary {
  completedCount: number;
  totalExhibits: number;
  deepInspectionCount: number;
  betterWayCompleted: boolean;
  exhibitionCompleted: boolean;
  character: CharacterIdentity;
  completedRecords: ExhibitAttemptRecord[];
}
