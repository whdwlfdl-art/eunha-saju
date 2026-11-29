/**
 * Western sun sign from the birth date, plus a moon sign when birth time is known.
 * Rising is omitted: it needs a birth place, which this app does not collect.
 * Moon longitude is Meeus ch.47, truncated — sign-level, not an ephemeris.
 * Birth times are read as Asia/Seoul (UTC+9, no DST correction).
 */

export type SunSignId =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces';

export type AstroElement = '불' | '흙' | '바람' | '물';
export type Modality = '활동' | '고정' | '변통';

export type SunSign = {
  id: SunSignId;
  name: string;
  element: AstroElement;
  modality: Modality;
};

const SIGNS: readonly SunSign[] = [
  { id: 'aries', name: '양자리', element: '불', modality: '활동' },
  { id: 'taurus', name: '황소자리', element: '흙', modality: '고정' },
  { id: 'gemini', name: '쌍둥이자리', element: '바람', modality: '변통' },
  { id: 'cancer', name: '게자리', element: '물', modality: '활동' },
  { id: 'leo', name: '사자자리', element: '불', modality: '고정' },
  { id: 'virgo', name: '처녀자리', element: '흙', modality: '변통' },
  { id: 'libra', name: '천칭자리', element: '바람', modality: '활동' },
  { id: 'scorpio', name: '전갈자리', element: '물', modality: '고정' },
  { id: 'sagittarius', name: '사수자리', element: '불', modality: '변통' },
  { id: 'capricorn', name: '염소자리', element: '흙', modality: '활동' },
  { id: 'aquarius', name: '물병자리', element: '바람', modality: '고정' },
  { id: 'pisces', name: '물고기자리', element: '물', modality: '변통' },
];

/** Index 0 = Aries, matching ecliptic longitude / 30. */
export function signByIndex(index: number): SunSign {
  const i = ((index % 12) + 12) % 12;
  return SIGNS[i];
}

export function signById(id: SunSignId): SunSign {
  return SIGNS.find((s) => s.id === id) ?? SIGNS[0];
}

/**
 * Popular tropical boundaries used in Korean horoscopes.
 * Capricorn wraps the new year.
 */
export function sunSignFromMonthDay(month: number, day: number): SunSign {
  const md = month * 100 + day;
  if (md >= 1222 || md <= 119) return signById('capricorn');
  if (md <= 218) return signById('aquarius');
  if (md <= 320) return signById('pisces');
  if (md <= 419) return signById('aries');
  if (md <= 520) return signById('taurus');
  if (md <= 621) return signById('gemini');
  if (md <= 722) return signById('cancer');
  if (md <= 822) return signById('leo');
  if (md <= 922) return signById('virgo');
  if (md <= 1022) return signById('libra');
  if (md <= 1122) return signById('scorpio');
  return signById('sagittarius');
}

function norm360(deg: number): number {
  const x = deg % 360;
  return x < 0 ? x + 360 : x;
}

/** Longitude terms: coeff (1e-6°), D, M, Mp, F. Largest Meeus 47.A terms. */
const MOON_TERMS: readonly (readonly [number, number, number, number, number])[] = [
  [6288774, 0, 0, 1, 0],
  [1274027, 2, 0, -1, 0],
  [658314, 2, 0, 0, 0],
  [213618, 0, 0, 2, 0],
  [-185116, 0, 1, 0, 0],
  [-114332, 0, 0, 0, 2],
  [58793, 2, 0, -2, 0],
  [57066, 2, -1, -1, 0],
  [53322, 2, 0, 1, 0],
  [45758, 2, -1, 0, 0],
  [-40923, 0, 1, -1, 0],
  [-34720, 1, 0, 0, 0],
  [-30383, 0, 1, 1, 0],
  [15327, 2, 0, 0, -2],
  [-12528, 0, 0, 1, 2],
  [10980, 0, 0, 1, -2],
  [10675, 4, 0, -1, 0],
  [10034, 0, 0, 3, 0],
  [8548, 4, 0, -2, 0],
  [-7888, 2, 1, -1, 0],
  [-6766, 2, 1, 0, 0],
  [-5163, 1, 0, -1, 0],
  [4987, 1, 1, 0, 0],
  [4036, 2, -1, 1, 0],
  [3994, 2, 0, 2, 0],
  [3861, 4, 0, 0, 0],
  [3665, 2, 0, -3, 0],
  [-2689, 0, 1, -2, 0],
  [-2602, 2, 0, -1, 2],
  [2390, 2, -1, -2, 0],
  [-2348, 1, 0, 1, 0],
  [2236, 2, -2, 0, 0],
  [-2120, 0, 1, 2, 0],
  [-2069, 0, 2, 0, 0],
  [2048, 2, -2, -1, 0],
  [-1773, 2, 0, 1, -2],
  [-1595, 2, 0, 0, 2],
  [1215, 4, -1, -1, 0],
  [-1110, 0, 0, 2, 2],
  [-892, 3, 0, -1, 0],
  [-810, 2, 1, 1, 0],
  [759, 4, -1, -2, 0],
  [-713, 0, 2, -1, 0],
  [-700, 2, 2, -1, 0],
  [691, 2, 1, -2, 0],
  [596, 2, -1, 0, -2],
  [549, 4, 0, 1, 0],
  [537, 0, 0, 4, 0],
  [520, 4, -1, 0, 0],
  [-487, 1, 0, -2, 0],
  [-399, 2, 1, 0, -2],
  [-381, 0, 0, 2, -2],
  [351, 1, 1, 1, 0],
  [-340, 3, 0, -2, 0],
  [330, 4, 0, -3, 0],
  [327, 2, -1, 2, 0],
  [-323, 0, 2, 1, 0],
  [299, 1, 1, -1, 0],
  [294, 2, 0, 3, 0],
];

/**
 * Geocentric moon ecliptic longitude in degrees.
 * Close to Meeus geometric longitude (example 47.a ≈ 133.16°).
 */
export function moonEclipticLongitude(utcMs: number): number {
  const jd = utcMs / 86_400_000 + 2_440_587.5;
  const T = (jd - 2_451_545.0) / 36_525;
  const L = norm360(
    218.3164477 +
      481267.88123421 * T -
      0.0015786 * T * T +
      (T * T * T) / 538841 -
      (T * T * T * T) / 65194000,
  );
  const D = norm360(
    297.8501921 +
      445267.1114034 * T -
      0.0018819 * T * T +
      (T * T * T) / 545868,
  );
  const M = norm360(
    357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + (T * T * T) / 24490000,
  );
  const Mp = norm360(
    134.9633964 +
      477198.8675055 * T +
      0.0087414 * T * T +
      (T * T * T) / 69699,
  );
  const F = norm360(
    93.272095 +
      483202.0175233 * T -
      0.0036539 * T * T -
      (T * T * T) / 3526000,
  );
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const rad = Math.PI / 180;
  let sum = 0;
  for (const [coeff, d, m, mp, f] of MOON_TERMS) {
    let term = coeff;
    if (m === 1 || m === -1) term *= E;
    else if (m === 2 || m === -2) term *= E * E;
    sum += term * Math.sin((d * D + m * M + mp * Mp + f * F) * rad);
  }
  const A1 = norm360(119.75 + 131.849 * T);
  const A2 = norm360(53.09 + 479264.29 * T);
  sum += 3958 * Math.sin(A1 * rad);
  sum += 1962 * Math.sin((L - F) * rad);
  sum += 318 * Math.sin(A2 * rad);
  return norm360(L + sum / 1_000_000);
}

export function moonSignFromUtc(utcMs: number): SunSign {
  const lon = moonEclipticLongitude(utcMs);
  return signByIndex(Math.floor(lon / 30));
}

/** Interpret a clock time as Asia/Seoul and return UTC milliseconds. */
export function seoulToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): number {
  return Date.UTC(year, month - 1, day, hour - 9, minute);
}
