import type { AstroElement } from '@/content/astro';
import { pickIndex } from '@/content/keys';
import {
  CATEGORY_CLIFF,
  CATEGORY_TITLE,
  GOD_LINES,
  LUCK_COLOR,
  RELATION_LINES,
  SIGN_LINES,
  WEEKDAYS,
  type PeriodCategoryId,
} from '@/content/periodCopy';
import {
  formatMonthDay,
  monthPillar,
  startOfWeek,
  addDays,
  weekPillar,
  yearPillar,
  type Pillar,
} from '@/content/period';
import {
  branchRelation,
  buildReadingProfile,
  tenGodFromStem,
  type ReadingProfile,
  type TenGod,
} from '@/content/profile';
import type { BirthInput } from '@/content/types';

export type PeriodKind = 'week' | 'month' | 'year';

export type PeriodSlice = {
  id: PeriodCategoryId | 'overview' | 'luck';
  title: string;
  score: number;
  stars: string;
  lead: string;
  cliffhanger: string;
  body: string;
};

export type PeriodFortune = {
  kind: PeriodKind;
  title: string;
  rangeLabel: string;
  pillarLabel: string;
  tenGod: TenGod;
  slices: PeriodSlice[];
};

const CATEGORIES: PeriodCategoryId[] = [
  'money',
  'love',
  'study',
  'work',
  'health',
  'social',
];

function hasBatchim(word: string): boolean {
  const code = word.charCodeAt(word.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return false;
  return (code - 0xac00) % 28 !== 0;
}

function ieyo(word: string): string {
  return hasBatchim(word) ? `${word}이에요` : `${word}예요`;
}

function wa(word: string): string {
  return hasBatchim(word) ? `${word}과` : `${word}와`;
}

function stars(score: number): string {
  const filled = Math.max(1, Math.min(5, score));
  return `${'★'.repeat(filled)}${'☆'.repeat(5 - filled)}`;
}

function scoreOf(key: string): number {
  return (pickIndex(key, 5) + 1);
}

function firstSentences(paragraph: string, count: number): string {
  const sentences = paragraph
    .replace(/\s+/g, ' ')
    .split(/(?<=다\.|요\.|까\.|죠\.|음\.)\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  if (sentences.length === 0) return paragraph.trim();
  return sentences.slice(0, count).join(' ');
}

function kindWord(kind: PeriodKind): string {
  if (kind === 'week') return '이번 주';
  if (kind === 'month') return '이번 달';
  return '올해';
}

function buildCategory(
  profile: ReadingProfile,
  kind: PeriodKind,
  pillar: Pillar,
  category: PeriodCategoryId,
  salt: string,
): PeriodSlice {
  const god = tenGodFromStem(profile.dayStemIndex, pillar.stemIndex);
  const relation = branchRelation(pillar.branchIndex, profile.dayBranchIndex);
  const variant = pickIndex(`${salt}:${category}:v`, 2) as 0 | 1;
  const godLine = GOD_LINES[category][god][variant];
  const relationLine = RELATION_LINES[category][relation];
  const signLine = SIGN_LINES[category][profile.astroElement as AstroElement];
  const score = scoreOf(`${salt}:${category}:score`);
  const body = [
    godLine,
    `${kindWord(kind)}의 글자 ${wa(pillar.label)} 일지가 ${relation}이에요. ${relationLine}`,
    `${profile.sun.name}이 얹히면 이렇게 읽어요. ${signLine}`,
    `이 칸은 별 다섯 개 가운데 ${score}개예요. 적어도 문을 닫으라는 뜻은 아니고, 힘을 쏟는 칸을 고르라는 뜻이에요.`,
  ].join('\n\n');
  return {
    id: category,
    title: CATEGORY_TITLE[category],
    score,
    stars: stars(score),
    lead: firstSentences(godLine, 2),
    cliffhanger: CATEGORY_CLIFF[category][variant],
    body,
  };
}

function buildOverview(
  profile: ReadingProfile,
  kind: PeriodKind,
  pillar: Pillar,
  salt: string,
  categories: PeriodSlice[],
): PeriodSlice {
  const ranked = [...categories].sort((a, b) => b.score - a.score);
  const best = ranked[0];
  const quiet = ranked[ranked.length - 1];
  const god = tenGodFromStem(profile.dayStemIndex, pillar.stemIndex);
  const lead = `${kindWord(kind)}의 간지는 ${ieyo(pillar.label)}. 일간과 만나면 십신은 ${god} 쪽이라, 힘의 방향이 그 글자를 따라가요.`;
  const body = [
    lead,
    `${profile.sun.name}의 ${profile.astroElement} 기운이 이 기간의 공기에 얹혀요. 같은 간지라도 별자리마다 체감이 달라요.`,
    `여섯 칸 가운데 가장 살아있는 쪽은 ${best.title} 별 ${best.score}개, 힘을 아끼면 좋은 쪽은 ${quiet.title} 별 ${quiet.score}개예요.`,
    categories.map((item) => `${item.title} ${item.stars}`).join(' · '),
  ].join('\n\n');
  return {
    id: 'overview',
    title: `${kindWord(kind)} 키워드`,
    score: best.score,
    stars: best.stars,
    lead: firstSentences(lead, 2),
    cliffhanger: `그런데 여섯 칸의 점수 중, 이번엔 어디를 밀고 어디를 아낄지가 여기서 갈려요…`,
    body,
  };
}

function buildLuck(
  profile: ReadingProfile,
  kind: PeriodKind,
  pillar: Pillar,
  salt: string,
): PeriodSlice {
  const palette = LUCK_COLOR[pillar.element];
  const color = palette[0];
  const colorLine = palette[1];
  const number = pickIndex(`${salt}:num`, 9) + 1;
  const weekday = WEEKDAYS[pickIndex(`${salt}:day`, WEEKDAYS.length)];
  const lead = `${kindWord(kind)}의 행운의 색은 ${color}이에요. ${colorLine}`;
  const body = [
    lead,
    `숫자는 ${number}이에요. 약속 시각, 페이지, 선택할 칸을 이 숫자에 한 번만 걸쳐 보세요. 맞히라는 뜻이 아니라, 고르는 손을 덜 흔들게 하는 표식이에요.`,
    `요일은 ${weekday}요일이에요. ${profile.sun.name}라면 그 요일의 첫 약속을 가볍게 두는 편이 나머지 날을 살려요.`,
    profile.element === '나무' && pillar.element === '화'
      ? '사주의 나무가 기간의 불을 만나 색이 더 따뜻해 보여요.'
      : `사주의 ${profile.element}과 기간의 ${pillar.element} 오행이 색의 온도를 같이 정해요.`,
  ].join('\n\n');
  return {
    id: 'luck',
    title: '행운의 색·숫자·요일',
    score: number,
    stars: '',
    lead: firstSentences(lead, 1),
    cliffhanger: '그런데 숫자와 요일은 색과 다른 결로 움직여요…',
    body,
  };
}

function rangeLabel(kind: PeriodKind, asOf: Date, pillar: Pillar): string {
  if (kind === 'week') {
    const start = startOfWeek(asOf);
    const end = addDays(start, 6);
    return `${formatMonthDay(start)} – ${formatMonthDay(end)} · ${pillar.label}주`;
  }
  if (kind === 'month') {
    return `${asOf.getFullYear()}년 ${asOf.getMonth() + 1}월 · ${pillar.label}월`;
  }
  return `${asOf.getFullYear()}년 · ${pillar.label}년`;
}

function titleOf(kind: PeriodKind): string {
  if (kind === 'week') return '주간운세';
  if (kind === 'month') return '월간운세';
  return '연간운세';
}

export function composePeriodFortune(
  birth: BirthInput,
  kind: PeriodKind,
  asOf: Date = new Date(),
): PeriodFortune {
  const profile = buildReadingProfile(birth, asOf);
  const pillar =
    kind === 'week'
      ? weekPillar(asOf)
      : kind === 'month'
        ? monthPillar(asOf.getFullYear(), asOf.getMonth() + 1)
        : yearPillar(asOf.getFullYear());
  const salt = `${profile.profileKey}:${profile.sun.id}:${kind}:${pillar.label}:${asOf.getFullYear()}`;
  const categories = CATEGORIES.map((category) =>
    buildCategory(profile, kind, pillar, category, salt),
  );
  const slices = [
    buildOverview(profile, kind, pillar, salt, categories),
    ...categories,
    buildLuck(profile, kind, pillar, salt),
  ];
  return {
    kind,
    title: titleOf(kind),
    rangeLabel: rangeLabel(kind, asOf, pillar),
    pillarLabel: pillar.label,
    tenGod: tenGodFromStem(profile.dayStemIndex, pillar.stemIndex),
    slices,
  };
}

export function composePeriodSet(birth: BirthInput, asOf: Date = new Date()) {
  return {
    week: composePeriodFortune(birth, 'week', asOf),
    month: composePeriodFortune(birth, 'month', asOf),
    year: composePeriodFortune(birth, 'year', asOf),
  };
}

export function periodVariantSummary() {
  const gods = 10;
  const godVariants = 2;
  const categories = CATEGORIES.length;
  const relations = 5;
  const signElements = 4;
  const handwritten =
    categories * gods * godVariants +
    categories * relations +
    categories * signElements +
    categories * 2 +
    5;
  return {
    handwrittenFragments: handwritten,
    categoryCount: categories + 2,
    weekPillars: 60,
    monthPillars: 60,
    yearPillars: 60,
    note: 'A fixed person gets a new weekly text whenever Monday’s 일진 changes (60), a new month text per 월주 (60 across the cycle), and a new year text per 세운 (60, including 2026 병오 and 2027 정미). Ten god, branch relation, and sun-sign element each swap a fragment.',
  };
}
