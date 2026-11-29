/**
 * Content pipeline types — rules/templates + AI draft (검수 후 출고).
 */

export type Gender = 'female' | 'male' | 'other';

export type BirthInput = {
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm or empty when unknown */
  time: string;
  timeUnknown: boolean;
  gender: Gender;
  /** Optional Korean name. Readings still work when this is empty. */
  name?: string;
};

/** Deterministic 사주-inspired keys (MVP approximation — see README). */
export type SajuKeys = {
  /** 천간 (day stem) index 0–9 */
  dayStemIndex: number;
  dayStem: string;
  /** 지지 (day branch) index 0–11 */
  dayBranchIndex: number;
  dayBranch: string;
  /** 띠 from birth year */
  zodiacIndex: number;
  zodiac: string;
  /** 오행 from day stem */
  element: string;
  /** 시진 index 0–11, or null if time unknown */
  hourBranchIndex: number | null;
  hourBranch: string | null;
  /** Stable hash for template picking */
  profileKey: string;
  /** Daily rotation key (profile + calendar day) */
  dailyKey: string;
};

export type DailyFortune = {
  headline: string;
  body: string;
  tip: string;
  keys: SajuKeys;
  source: 'template' | 'ai-draft';
};

export type DetailSectionId =
  | 'chemistry'
  | 'elements'
  | 'obsession'
  | 'temperament'
  | 'pushPull'
  | 'spirits'
  | 'timing'
  | 'reunion'
  | 'marriage'
  | 'caution'
  | 'situations'
  | 'names'
  | 'personality'
  | 'wealth'
  | 'overview';

export type DetailSection = {
  id: DetailSectionId;
  title: string;
  /** Opening shown before purchase. */
  lead: string;
  /** Cut line shown above the locked fade. */
  cliffhanger: string;
  /** Full chapter after unlock. */
  body: string;
};

/** Free result: sign + day master, one hook, two short open chapters. */
export type ReportTeaser = {
  chip: string;
  hook: string;
  sections: { title: string; body: string }[];
};

export type LockedPreview = {
  id: DetailSectionId;
  title: string;
};

export type DetailHighlight = {
  label: string;
  value: string;
};

export type DetailReading = {
  summary: string;
  teaser: ReportTeaser;
  lockedPreviews: LockedPreview[];
  sections: DetailSection[];
  highlights: DetailHighlight[];
  keys: SajuKeys;
  source: 'template' | 'ai-draft';
};

export type ContentRequest = {
  birth: BirthInput;
  /** Reference day for “today’s” fortune; defaults to local today */
  asOf?: Date;
};

/**
 * Pluggable content source. Ship only reviewed template (or reviewed AI) text.
 */
export interface ContentProvider {
  readonly id: string;
  getDailyFortune(request: ContentRequest): Promise<DailyFortune | null>;
  getDetailReading(request: ContentRequest): Promise<DetailReading | null>;
}

/** AI draft review gate — only `approved` may ship to UI. */
export type DraftReviewStatus = 'pending_review' | 'approved' | 'rejected';

export type DraftKind = 'daily' | 'detail';

/**
 * Human-reviewable AI draft record.
 * `draftText` is the mock LLM string (always marked for review).
 * Structured `payload` ships only when status === 'approved'.
 */
export type AiContentDraft = {
  id: string;
  kind: DraftKind;
  status: DraftReviewStatus;
  /** Matching key: dailyKey or profileKey */
  requestKey: string;
  /** Raw mock output — for 종철 review, never auto-publish */
  draftText: string;
  payload: DailyFortune | DetailReading;
  createdAt: string;
  reviewedAt?: string;
  reviewNote?: string;
};

export type GenerateDraftInput = {
  request: ContentRequest;
  kind: DraftKind;
};
