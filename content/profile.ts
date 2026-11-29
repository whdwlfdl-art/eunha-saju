import {
  moonSignFromUtc,
  seoulToUtcMs,
  sunSignFromMonthDay,
  type AstroElement,
  type Modality,
  type SunSign,
} from '@/content/astro';
import { deriveSajuKeys } from '@/content/keys';
import {
  BRANCHES,
  DAY_STEMS,
  STEM_ELEMENTS,
  ZODIACS,
} from '@/content/stems';
import type { BirthInput, Gender, SajuKeys } from '@/content/types';

export type ElementCode = (typeof STEM_ELEMENTS)[number];

export type TenGod =
  | '비견'
  | '겁재'
  | '식신'
  | '상관'
  | '편재'
  | '정재'
  | '편관'
  | '정관'
  | '편인'
  | '정인';

export type PillarWhere = '년' | '일' | '시';

export type BranchRelation = '육합' | '충' | '삼합' | '원진' | '무난';

const YANG_STEM = [true, false, true, false, true, false, true, false, true, false];

/** 지지 본기 오행·음양 (자계, 축기, 인갑, 묘을, 진무, 사병, 오정, 미기, 신경, 유신, 술무, 해임). */
const BRANCH_QI_ELEMENT: ElementCode[] = [
  '수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수',
];
const BRANCH_QI_YANG = [
  false, false, true, false, true, true, false, false, true, false, true, true,
];

/** 지지 오행 (자해수, 인묘목, 사오화, 신유금, 진술축미토). */
const BRANCH_ELEMENT: ElementCode[] = [
  '수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수',
];

const PRODUCES: Record<ElementCode, ElementCode> = {
  목: '화',
  화: '토',
  토: '금',
  금: '수',
  수: '목',
};

const CONTROLS: Record<ElementCode, ElementCode> = {
  목: '토',
  토: '수',
  수: '화',
  화: '금',
  금: '목',
};

/** 도화: 신자진→유, 인오술→묘, 사유축→오, 해묘미→자. */
const PEACH_OF = [9, 6, 3, 0, 9, 6, 3, 0, 9, 6, 3, 0];

/** 홍염살 by 일간 index: 갑오 을신 병인 정미 무진 기진 경술 신유 임자 계신. */
const HONGYEOM_OF = [6, 8, 2, 7, 4, 4, 10, 9, 0, 8];

const HAPB: Record<number, number> = {
  0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6,
};

const WONJIN: Record<number, number> = {
  0: 7, 7: 0, 1: 6, 6: 1, 2: 9, 9: 2, 3: 8, 8: 3, 4: 11, 11: 4, 5: 10, 10: 5,
};

const SAMHAP: readonly (readonly number[])[] = [
  [8, 0, 4],
  [2, 6, 10],
  [5, 9, 1],
  [11, 3, 7],
];

export const ELEMENT_KR: Record<ElementCode, string> = {
  목: '나무',
  화: '불',
  토: '흙',
  금: '쇠',
  수: '물',
};

export const STEM_NAME = [
  '갑목', '을목', '병화', '정화', '무토', '기토', '경금', '신금', '임수', '계수',
] as const;

const MONTH_OF_BRANCH = [
  '12월', '1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월',
];

export type SpiritHit = { branch: string; where: PillarWhere };

export type ReadingProfile = SajuKeys & {
  gender: Gender;
  stemName: string;
  yinYang: '양' | '음';
  stemElement: ElementCode;
  dayBranchElement: ElementCode;
  tenGod: TenGod;
  hourTenGod: TenGod | null;
  birthYearBranchIndex: number;
  flowYearBranchIndex: number;
  flowYearBranch: string;
  flowYearAnimal: string;
  flowRelation: BranchRelation;
  peachHits: SpiritHit[];
  hongyeomBranch: string;
  hongyeomHits: SpiritHit[];
  dayBranchIsCharm: boolean;
  dominantElement: ElementCode;
  weakElement: ElementCode;
  hourKnown: boolean;
  sun: SunSign;
  moon: SunSign | null;
  astroElement: AstroElement;
  modality: Modality;
};

export function tenGodFromStem(dayStemIndex: number, otherStemIndex: number): TenGod {
  return tenGodOf(dayStemIndex, STEM_ELEMENTS[otherStemIndex], YANG_STEM[otherStemIndex]);
}

function tenGodOf(
  dayStemIndex: number,
  otherElement: ElementCode,
  otherYang: boolean,
): TenGod {
  const me = STEM_ELEMENTS[dayStemIndex];
  const myYang = YANG_STEM[dayStemIndex];
  const same = myYang === otherYang;
  if (me === otherElement) return same ? '비견' : '겁재';
  if (PRODUCES[me] === otherElement) return same ? '식신' : '상관';
  if (CONTROLS[me] === otherElement) return same ? '편재' : '정재';
  if (CONTROLS[otherElement] === me) return same ? '편관' : '정관';
  return same ? '편인' : '정인';
}

function hitsFor(
  target: number,
  year: number,
  day: number,
  hour: number | null,
): SpiritHit[] {
  const hits: SpiritHit[] = [];
  if (year === target) hits.push({ branch: BRANCHES[target], where: '년' });
  if (day === target) hits.push({ branch: BRANCHES[target], where: '일' });
  if (hour != null && hour === target) {
    hits.push({ branch: BRANCHES[target], where: '시' });
  }
  return hits;
}

export function branchRelation(a: number, b: number): BranchRelation {
  if (a === b) return '무난';
  if (HAPB[a] === b) return '육합';
  if ((a + 6) % 12 === b) return '충';
  if (SAMHAP.some((g) => g.includes(a) && g.includes(b))) return '삼합';
  if (WONJIN[a] === b) return '원진';
  return '무난';
}

export function monthNameForBranch(branchIndex: number): string {
  return MONTH_OF_BRANCH[((branchIndex % 12) + 12) % 12];
}

export function hapBranch(index: number): number {
  return HAPB[index];
}

export function samhaePartners(index: number): number[] {
  const group = SAMHAP.find((g) => g.includes(index)) ?? [];
  return group.filter((n) => n !== index);
}

function parseYmd(iso: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return { y, m, d };
}

function parseHm(time: string): { hour: number; minute: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

function tallyElements(
  stemEl: ElementCode,
  dayBranch: number,
  yearBranch: number,
  hourBranch: number | null,
): Record<ElementCode, number> {
  const counts: Record<ElementCode, number> = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  counts[stemEl] += 1;
  counts[BRANCH_ELEMENT[dayBranch]] += 1;
  counts[BRANCH_ELEMENT[yearBranch]] += 1;
  if (hourBranch != null) counts[BRANCH_ELEMENT[hourBranch]] += 1;
  return counts;
}

export function buildReadingProfile(birth: BirthInput, asOf: Date = new Date()): ReadingProfile {
  const keys = deriveSajuKeys(birth, asOf);
  const parts = parseYmd(birth.date);
  const sun = parts
    ? sunSignFromMonthDay(parts.m, parts.d)
    : sunSignFromMonthDay(3, 21);

  let moon: SunSign | null = null;
  if (parts && !birth.timeUnknown) {
    const clock = parseHm(birth.time);
    if (clock) {
      moon = moonSignFromUtc(
        seoulToUtcMs(parts.y, parts.m, parts.d, clock.hour, clock.minute),
      );
    }
  }

  const stemElement = STEM_ELEMENTS[keys.dayStemIndex];
  const year = keys.zodiacIndex;
  const day = keys.dayBranchIndex;
  const hour = keys.hourBranchIndex;
  const peachTargets = new Set([PEACH_OF[year], PEACH_OF[day]]);
  const peachHits = [...peachTargets].flatMap((target) =>
    hitsFor(target, year, day, hour),
  );
  const hongyeomBranchIndex = HONGYEOM_OF[keys.dayStemIndex];
  const counts = tallyElements(stemElement, day, year, hour);
  let dominant: ElementCode = stemElement;
  let weak: ElementCode = stemElement === '목' ? '화' : '목';
  (Object.keys(counts) as ElementCode[]).forEach((el) => {
    if (counts[el] > counts[dominant]) dominant = el;
  });
  (Object.keys(counts) as ElementCode[]).forEach((el) => {
    if (el === dominant) return;
    if (weak === dominant || counts[el] < counts[weak]) weak = el;
  });

  const flowYearBranchIndex = ((asOf.getFullYear() - 4) % 12 + 12) % 12;

  return {
    ...keys,
    gender: birth.gender,
    stemName: STEM_NAME[keys.dayStemIndex],
    yinYang: YANG_STEM[keys.dayStemIndex] ? '양' : '음',
    stemElement,
    dayBranchElement: BRANCH_ELEMENT[day],
    tenGod: tenGodOf(keys.dayStemIndex, BRANCH_QI_ELEMENT[day], BRANCH_QI_YANG[day]),
    hourTenGod:
      hour == null
        ? null
        : tenGodOf(keys.dayStemIndex, BRANCH_QI_ELEMENT[hour], BRANCH_QI_YANG[hour]),
    birthYearBranchIndex: year,
    flowYearBranchIndex,
    flowYearBranch: BRANCHES[flowYearBranchIndex],
    flowYearAnimal: ZODIACS[flowYearBranchIndex],
    flowRelation: branchRelation(flowYearBranchIndex, day),
    peachHits,
    hongyeomBranch: BRANCHES[hongyeomBranchIndex],
    hongyeomHits: hitsFor(hongyeomBranchIndex, year, day, hour),
    dayBranchIsCharm: day === 0 || day === 3 || day === 6 || day === 9,
    dominantElement: dominant,
    weakElement: weak,
    hourKnown: hour != null,
    sun,
    moon,
    astroElement: sun.element,
    modality: sun.modality,
  };
}

export { DAY_STEMS, BRANCHES };
