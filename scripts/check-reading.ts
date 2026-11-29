import assert from 'node:assert/strict';

import { moonEclipticLongitude, sunSignFromMonthDay } from '@/content/astro';
import { analyzeName, ELEMENT_CHO } from '@/content/nameOhang';
import { monthPillar, yearPillar } from '@/content/period';
import {
  composePeriodFortune,
  periodVariantSummary,
} from '@/content/periodFortune';
import { buildReadingProfile } from '@/content/profile';
import {
  composeDetailReading,
  variantSpaceSummary,
} from '@/content/romance/compose';
import type { BirthInput } from '@/content/types';

const lon = moonEclipticLongitude(Date.UTC(1992, 3, 12, 0, 0));
assert.ok(
  Math.abs(lon - 133.162655) < 1.5,
  `moon longitude ${lon} drifted from Meeus 47.a`,
);

assert.equal(sunSignFromMonthDay(5, 12).name, '황소자리');
assert.equal(sunSignFromMonthDay(1, 1).name, '염소자리');
assert.equal(sunSignFromMonthDay(1, 20).name, '물병자리');
assert.equal(sunSignFromMonthDay(3, 21).name, '양자리');
assert.equal(sunSignFromMonthDay(12, 21).name, '사수자리');
assert.equal(sunSignFromMonthDay(12, 22).name, '염소자리');

const asOf = new Date(2026, 10, 29);
const withTime: BirthInput = {
  date: '1992-04-12',
  time: '09:00',
  timeUnknown: false,
  gender: 'female',
};
const timed = buildReadingProfile(withTime, asOf);
assert.equal(timed.moon?.name, '사자자리');
assert.equal(timed.sun.name, '양자리');

const noTime = buildReadingProfile(
  { date: '1992-11-03', time: '', timeUnknown: true, gender: 'male' },
  asOf,
);
assert.equal(noTime.moon, null);
assert.notEqual(timed.profileKey, noTime.profileKey);

const left = composeDetailReading(
  { date: '1990-05-12', time: '14:30', timeUnknown: false, gender: 'female' },
  asOf,
);
const right = composeDetailReading(
  { date: '1988-08-02', time: '23:10', timeUnknown: false, gender: 'male' },
  asOf,
);
const leftText = left.sections.map((section) => section.body).join('\n');
const rightText = right.sections.map((section) => section.body).join('\n');
assert.notEqual(leftText, rightText);
assert.ok(leftText.length > 2500, `paid report too short: ${leftText.length}`);
assert.ok(left.teaser.hook.length > 50);
assert.equal(left.teaser.sections.length, 2);
assert.ok(left.lockedPreviews.some((item) => item.title === '재회운'));
assert.ok(left.lockedPreviews.some((item) => item.title === '올해 인연이 들어오는 달'));
assert.ok(left.lockedPreviews.some((item) => item.title === '당신을 집착하게 만드는 상대'));
assert.ok(!leftText.includes('6,900'));
assert.ok(!left.teaser.hook.includes('6,900'));

const seen = new Set<string>();
for (let month = 1; month <= 12; month += 1) {
  for (const day of [3, 17]) {
    for (const hour of ['08:00', '21:30']) {
      const date = `199${month % 10}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const reading = composeDetailReading(
        { date, time: hour, timeUnknown: false, gender: day === 3 ? 'female' : 'male' },
        asOf,
      );
      seen.add(reading.sections.map((section) => section.body).join('\n'));
    }
  }
}
assert.equal(seen.size, 12 * 2 * 2);

const space = variantSpaceSummary();
assert.ok(space.handwrittenFragments > 150);
assert.ok(space.approximateDistinctCharts > 300_000);

let gapStem = '';
for (let n = 0; n < 400; n += 1) {
  const dt = new Date(Date.UTC(1991, 0, 1 + n));
  const iso = dt.toISOString().slice(0, 10);
  const profile = buildReadingProfile(
    { date: iso, time: '12:00', timeUnknown: false, gender: 'other' },
    asOf,
  );
  if (profile.dayStem === '갑' && profile.dayBranch === '인') {
    assert.equal(profile.tenGod, '비견');
    gapStem = iso;
    break;
  }
}
assert.ok(gapStem, 'expected a 갑인 day in the sample');

const seoYeon = analyzeName('김서연');
assert.ok(seoYeon);
assert.deepEqual(
  seoYeon.syllables.map((item) => item.cho),
  ['ㄱ', 'ㅅ', 'ㅇ'],
);
assert.deepEqual(seoYeon.elements, ['목', '금', '토']);
assert.equal(analyzeName(''), null);
assert.equal(analyzeName('Alex'), null);

const named = composeDetailReading(
  {
    date: '1993-05-14',
    time: '14:30',
    timeUnknown: false,
    gender: 'female',
    name: '김서연',
  },
  asOf,
);
const unnamed = composeDetailReading(
  {
    date: '1993-05-14',
    time: '14:30',
    timeUnknown: false,
    gender: 'female',
  },
  asOf,
);
assert.ok(named.sections.every((section) => section.lead && section.cliffhanger.endsWith('…')));
assert.ok(named.sections.every((section) => section.body.length > section.lead.length));
const timing = named.sections.find((section) => section.id === 'timing');
assert.ok(timing);
assert.equal(/\d+월/.test(timing.lead), false);
assert.ok(timing.cliffhanger.includes('달'));
const names = named.sections.find((section) => section.id === 'names');
const namesBare = unnamed.sections.find((section) => section.id === 'names');
assert.ok(names && namesBare);
assert.ok(names.lead.includes('김서연'));
assert.ok(names.lead.includes(ELEMENT_CHO[buildReadingProfile({
  date: '1993-05-14',
  time: '14:30',
  timeUnknown: false,
  gender: 'female',
}, asOf).weakElement]));
assert.equal(names.lead.includes('가온') || names.lead.includes('서윤'), false);
assert.ok(names.body.includes('조심할 초성'));
assert.notEqual(names.body, namesBare.body);
assert.equal(namesBare.lead.includes('김서연'), false);

assert.equal(yearPillar(2026).label, '병오');
assert.equal(yearPillar(2027).label, '정미');
assert.equal(monthPillar(2026, 11).label, '기해');

const periodBirth: BirthInput = {
  date: '1993-05-14',
  time: '14:30',
  timeUnknown: false,
  gender: 'female',
  name: '김서연',
};
const weekNow = composePeriodFortune(periodBirth, 'week', new Date(2026, 10, 29));
const weekNext = composePeriodFortune(periodBirth, 'week', new Date(2026, 11, 7));
const yearNow = composePeriodFortune(periodBirth, 'year', new Date(2026, 10, 29));
const yearNext = composePeriodFortune(periodBirth, 'year', new Date(2027, 0, 10));
const otherPerson = composePeriodFortune(
  { ...periodBirth, date: '1988-08-02', gender: 'male' },
  'week',
  new Date(2026, 10, 29),
);
assert.equal(yearNow.pillarLabel, '병오');
assert.equal(yearNext.pillarLabel, '정미');
assert.notEqual(
  weekNow.slices.map((slice) => slice.body).join('\n'),
  weekNext.slices.map((slice) => slice.body).join('\n'),
);
assert.notEqual(yearNow.rangeLabel, yearNext.rangeLabel);
assert.notEqual(
  weekNow.slices.map((slice) => slice.body).join('\n'),
  otherPerson.slices.map((slice) => slice.body).join('\n'),
);
assert.ok(weekNow.slices.every((slice) => slice.lead && slice.cliffhanger.endsWith('…')));
assert.equal(weekNow.slices.some((slice) => slice.lead.includes('★')), false);
assert.ok(weekNow.slices.find((slice) => slice.id === 'luck')?.lead.includes('색'));
assert.ok(periodVariantSummary().handwrittenFragments > 100);
assert.ok(weekNow.rangeLabel.includes('주'));

console.log(
  JSON.stringify(
    {
      moonLongitude: Number(lon.toFixed(3)),
      handwrittenFragments: space.handwrittenFragments,
      approximateDistinctCharts: space.approximateDistinctCharts,
      sampleUnique: seen.size,
      sampleHook: left.teaser.chip,
      sampleLength: leftText.length,
    },
    null,
    2,
  ),
);
