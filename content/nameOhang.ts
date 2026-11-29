import type { ElementCode } from '@/content/profile';

/**
 * 성명학 발음오행 from the initial consonant (초성).
 * ㄱㅋ 목, ㄴㄷㄹㅌ 화, ㅇㅎ 토, ㅅㅈㅊ 금, ㅁㅂㅍ 수.
 * Tense consonants follow the same element as the plain one.
 */
const CHOSEONG = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
] as const;

const CHO_ELEMENT: Record<string, ElementCode> = {
  ㄱ: '목',
  ㄲ: '목',
  ㅋ: '목',
  ㄴ: '화',
  ㄷ: '화',
  ㄸ: '화',
  ㄹ: '화',
  ㅌ: '화',
  ㅇ: '토',
  ㅎ: '토',
  ㅅ: '금',
  ㅆ: '금',
  ㅈ: '금',
  ㅉ: '금',
  ㅊ: '금',
  ㅁ: '수',
  ㅂ: '수',
  ㅃ: '수',
  ㅍ: '수',
};

export const ELEMENT_CHO: Record<ElementCode, string> = {
  목: 'ㄱ·ㅋ',
  화: 'ㄴ·ㄷ·ㄹ·ㅌ',
  토: 'ㅇ·ㅎ',
  금: 'ㅅ·ㅈ·ㅊ',
  수: 'ㅁ·ㅂ·ㅍ',
};

export const ELEMENT_WORD: Record<ElementCode, string> = {
  목: '나무',
  화: '불',
  토: '흙',
  금: '쇠',
  수: '물',
};

/** Element that feeds (생) the target. */
export const FED_BY: Record<ElementCode, ElementCode> = {
  목: '수',
  화: '목',
  토: '화',
  금: '토',
  수: '금',
};

/** Element that presses (극) the target. */
export const PRESSED_BY: Record<ElementCode, ElementCode> = {
  목: '금',
  화: '수',
  토: '목',
  금: '화',
  수: '토',
};

export const SAMPLE_GIVEN_NAMES: Record<ElementCode, readonly string[]> = {
  목: ['가온', '규림', '경호', '가을'],
  화: ['나은', '도윤', '라온', '태이'],
  토: ['하린', '은우', '예온', '이안'],
  금: ['서윤', '지안', '채린', '시우'],
  수: ['민재', '보민', '푸름', '미래'],
};

export type SyllableReading = {
  char: string;
  cho: string;
  element: ElementCode;
};

export type NameReading = {
  raw: string;
  syllables: SyllableReading[];
  elements: ElementCode[];
};

const HANGUL_BASE = 0xac00;
const HANGUL_LAST = 0xd7a3;

export function choseongOf(char: string): string | null {
  const code = char.charCodeAt(0);
  if (code < HANGUL_BASE || code > HANGUL_LAST) return null;
  const index = Math.floor((code - HANGUL_BASE) / 588);
  return CHOSEONG[index] ?? null;
}

export function analyzeName(raw: string | undefined | null): NameReading | null {
  const trimmed = raw?.trim().replace(/\s+/g, '') ?? '';
  if (!trimmed) return null;
  const syllables: SyllableReading[] = [];
  for (const char of trimmed) {
    const cho = choseongOf(char);
    if (!cho) continue;
    const element = CHO_ELEMENT[cho];
    if (!element) continue;
    syllables.push({ char, cho, element });
  }
  if (syllables.length === 0) return null;
  return {
    raw: trimmed,
    syllables,
    elements: syllables.map((item) => item.element),
  };
}

export function elementChain(elements: readonly ElementCode[]): string {
  const unique: ElementCode[] = [];
  for (const element of elements) {
    if (!unique.includes(element)) unique.push(element);
  }
  return unique.map((element) => ELEMENT_WORD[element]).join('·');
}
