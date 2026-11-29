import { dayPillarIndex } from '@/content/keys';
import type { ElementCode } from '@/content/profile';
import { BRANCHES, DAY_STEMS, STEM_ELEMENTS } from '@/content/stems';

export type Pillar = {
  stemIndex: number;
  branchIndex: number;
  stem: string;
  branch: string;
  element: ElementCode;
  label: string;
};

const IN_MONTH_STEM = [2, 4, 6, 8, 0, 2, 4, 6, 8, 0];

/** Calendar month → 월지. 1월 축 … 11월 해, 12월 자. 절기 보정 없는 근사. */
const MONTH_BRANCH = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];

function pillar(stemIndex: number, branchIndex: number): Pillar {
  const stem = ((stemIndex % 10) + 10) % 10;
  const branch = ((branchIndex % 12) + 12) % 12;
  return {
    stemIndex: stem,
    branchIndex: branch,
    stem: DAY_STEMS[stem],
    branch: BRANCHES[branch],
    element: STEM_ELEMENTS[stem],
    label: `${DAY_STEMS[stem]}${BRANCHES[branch]}`,
  };
}

/** 세운. 2026 → 병오, 2027 → 정미. */
export function yearPillar(year: number): Pillar {
  return pillar(year - 4, year - 4);
}

/** 월주 from the year stem (월두법) and the calendar month branch. */
export function monthPillar(year: number, month: number): Pillar {
  const yearStem = ((year - 4) % 10 + 10) % 10;
  const branchIndex = MONTH_BRANCH[month - 1] ?? 0;
  const steps = (branchIndex - 2 + 12) % 12;
  return pillar(IN_MONTH_STEM[yearStem] + steps, branchIndex);
}

export function startOfWeek(date: Date): Date {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const weekday = local.getDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  local.setDate(local.getDate() + mondayOffset);
  return local;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

/** 주간 간지 = that week's Monday 일진. */
export function weekPillar(date: Date): Pillar {
  const monday = startOfWeek(date);
  const index = dayPillarIndex(
    monday.getFullYear(),
    monday.getMonth() + 1,
    monday.getDate(),
  );
  return pillar(index.stemIndex, index.branchIndex);
}

export function formatMonthDay(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}
