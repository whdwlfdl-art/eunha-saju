import { pickIndex } from '@/content/keys';
import {
  BALANCE_HOUR_NOTE,
  BLEND,
  BRANCH_SPOUSE,
  CHARM_BRANCH,
  DOHWA_HIT,
  DOHWA_MISS,
  DOMINANT_LINE,
  ELEMENT_PARTNER,
  ELEMENT_TIMING,
  GENDER_LINE,
  HONGYEOM_HIT,
  HONGYEOM_MISS,
  HOUR_RHYTHM,
  MODALITY,
  MOON_LINE,
  PUSHPULL_STEM,
  REUNION_ELEMENT,
  REUNION_REL,
  SIGN_CHARM,
  SIGN_MATCH,
  SITUATION,
  STEM_CHARM,
  TEN_ATTRACT_TYPE,
  TEN_CAUTION,
  TEN_OBSESS,
  TEN_TEMPER,
  WEAK_LINE,
  WHERE_KR,
  YINYANG,
} from '@/content/romance/paidCopy';
import {
  TEASER_GOD,
  TEASER_OPEN_SIGN,
  TEASER_OPEN_STEM,
  TEASER_SIGN,
  TEASER_STEM,
} from '@/content/romance/teaserCopy';
import {
  DETAIL_OVERVIEW,
  DETAIL_PERSONALITY,
  DETAIL_WEALTH,
} from '@/content/templates';
import type { DetailReading, DetailSection, DetailSectionId } from '@/content/types';
import {
  analyzeName,
  ELEMENT_CHO,
  ELEMENT_WORD,
  elementChain,
  FED_BY,
  PRESSED_BY,
  SAMPLE_GIVEN_NAMES,
  type NameReading,
} from '@/content/nameOhang';
import {
  buildReadingProfile,
  ELEMENT_KR,
  hapBranch,
  monthNameForBranch,
  samhaePartners,
  type ElementCode,
  type ReadingProfile,
} from '@/content/profile';
import type { BirthInput } from '@/content/types';

function alt(key: string, options: readonly string[]): string {
  if (options.length === 0) return '';
  return options[pickIndex(key, options.length)];
}

function salt(profile: ReadingProfile, tag: string): string {
  return `${profile.profileKey}:${profile.sun.id}:${profile.moon?.id ?? 'nomoon'}:${tag}`;
}

function blocks(parts: Array<string | null | undefined>): string {
  return parts
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join('\n\n');
}

function h2(title: string): string {
  return `## ${title}`;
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

/** First prose paragraph, trimmed to two sentences. Headings are not the lead. */
function leadFromBody(body: string): string {
  const blocks = body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const prose = blocks.find((part) => !part.startsWith('## ')) ?? body;
  return firstSentences(prose, 2);
}

function cliffhanger(id: DetailSectionId, profile: ReadingProfile): string {
  const sign = profile.sun.name;
  const weak = ELEMENT_KR[profile.weakElement];
  const lines: Record<DetailSectionId, readonly string[]> = {
    chemistry: [
      `그런데 ${sign}이 이 일간 위에 겹치면, 같은 사랑이 전혀 다른 속도가 돼요…`,
      '그런데 달자리까지 얹히면, 밖에서 보이던 매력이 속에서 뒤집혀요…',
    ],
    elements: [
      `그런데 얇은 ${weak} 기운이 연애에서 빈자리를 만드는 장면은 따로 있어요…`,
      '그런데 별자리 원소와 만나면 이 균형이 사랑을 이렇게 바꿔요…',
    ],
    names: [
      '그런데 피해야 할 초성과, 실제로 잘 붙는 이름들은 여기서 갈려요…',
      '그런데 그 소리로 시작하는 이름 예시는 아직 잠겨 있어요…',
    ],
    obsession: [
      '그런데 당신을 집착하게 만드는 상대는, 이 설명보다 훨씬 구체적인 얼굴이에요…',
      '그런데 그 사람이 어떤 별자리일 때 더 위험한지는 다음이에요…',
    ],
    temperament: [
      '그런데 바람과 질투가 실제로 터지는 순간은 이 다음이에요…',
      '그런데 도화가 이 기질 위에 앉으면 티가 전혀 달라져요…',
    ],
    pushPull: [
      '그런데 연락이 살아나는 시간대는 사람마다 완전히 갈려요…',
      '그런데 밀당이 전략이 되는 밤과, 마음이 먼저 새는 밤은 달라요…',
    ],
    spirits: [
      '그런데 도화와 홍염이 당신 기둥 어디에 있는지가 인기의 결을 바꿔요…',
      '그런데 살이 없는 것과, 조용히 스미는 매력은 같은 말이 아니에요…',
    ],
    timing: [
      '그런데 올해 이 달에는 상황이 완전히 달라져요…',
      '그런데 인연이 붙는 달과, 고백을 미뤄야 하는 달은 따로 있어요…',
    ],
    reunion: [
      '그런데 올해의 재회는 그리움과 다른 얼굴로 찾아올 수 있어요…',
      '그런데 돌아왔을 때 붙잡아야 할지, 놓아야 할지는 이 다음이에요…',
    ],
    marriage: [
      '그런데 일지가 그리는 배우자 얼굴은 여기서부터예요…',
      '그런데 같이 살 때 이 사주가 요구하는 온기는 따로 있어요…',
    ],
    caution: [
      '그런데 이 사주가 연애에서 가장 크게 다치는 지점은 따로 있어요…',
      `그런데 ${sign}의 버릇이 그 상처를 더 키우는 방식이 있어요…`,
    ],
    situations: [
      '그런데 솔로인지, 연애 중인지, 이미 같이 사는지에 따라 처방이 정반대로 갈려요…',
      '그런데 같은 사주라도 지금 관계에 따라 이번 달의 할 일이 달라요…',
    ],
    personality: [
      '그런데 띠와 별자리가 이 성격에 얹히는 말은 한 줄이 더 있어요…',
      '그런데 연애에서 이 성격이 무기가 되는 순간과 독이 되는 순간은 달라요…',
    ],
    wealth: [
      '그런데 연애 때문에 새는 돈의 구멍은 이 다음이에요…',
      '그런데 기분이 지갑을 여는 패턴은 오행마다 달라요…',
    ],
    overview: [
      '그런데 올해 지지와 일지가 만나면 속도가 이렇게 바뀌어요…',
      '그런데 한 해의 점수는 성과보다 관계의 리듬으로 갈려요…',
    ],
  };
  return alt(salt(profile, `cliff:${id}`), lines[id]);
}

function spiritWhere(hits: ReadingProfile['peachHits']): string {
  const names = [...new Set(hits.map((hit) => WHERE_KR[hit.where]))];
  const branches = [...new Set(hits.map((hit) => `‘${hit.branch}’`))];
  return `${branches.join('·')} 글자가 ${names.join('·')}에서 보여요.`;
}

export function composeTeaser(profile: ReadingProfile): DetailReading['teaser'] {
  const stemLine = alt(salt(profile, 'ts'), TEASER_STEM[profile.dayStemIndex]);
  const signLine = alt(salt(profile, 'tg'), TEASER_SIGN[profile.sun.id]);
  const godLine = TEASER_GOD[profile.tenGod];
  return {
    chip: `${profile.sun.name} · ${profile.stemName}`,
    hook: `${stemLine} ${signLine} ${godLine}`,
    sections: [
      {
        title: '나의 연애 결',
        body: TEASER_OPEN_STEM[profile.dayStemIndex],
      },
      {
        title: '별자리가 건드리는 곳',
        body: TEASER_OPEN_SIGN[profile.sun.id],
      },
    ],
  };
}

function chemistry(profile: ReadingProfile): string {
  const moonBlock = profile.moon
    ? blocks([
        h2('달자리'),
        `해는 ${profile.sun.name}, 달은 ${profile.moon.name} 쪽이에요. 밖으로는 ${profile.sun.element}처럼 보이고, 속마음은 ${profile.moon.element} 쪽으로 기울어요.`,
        MOON_LINE[profile.moon.id],
      ])
    : '태어난 시간을 몰라 달자리는 빼 두었어요. 상승궁은 태어난 장소가 있어야 해서 이번 풀이에는 넣지 않았어요. 태양궁과 사주만으로도 낮에 보이는 연애의 결은 갈려요.';

  return blocks([
    h2('일간'),
    alt(salt(profile, 'charm'), STEM_CHARM[profile.dayStemIndex]),
    h2(profile.sun.name),
    alt(salt(profile, 'sign'), SIGN_CHARM[profile.sun.id]),
    h2('겹치는 리듬'),
    alt(salt(profile, 'mod'), MODALITY[profile.modality]),
    YINYANG[profile.yinYang],
    moonBlock,
  ]);
}

function elements(profile: ReadingProfile): string {
  return blocks([
    `${ELEMENT_KR[profile.dominantElement]} 기운이 두껍고, ${ELEMENT_KR[profile.weakElement]} 기운은 얇아요.`,
    DOMINANT_LINE[profile.dominantElement],
    WEAK_LINE[profile.weakElement],
    profile.hourKnown ? null : BALANCE_HOUR_NOTE,
    `별자리 원소는 ${profile.astroElement}(${profile.modality}궁)이에요.`,
    BLEND[profile.stemElement][profile.astroElement],
  ]);
}

function obsession(profile: ReadingProfile): string {
  return blocks([
    alt(salt(profile, 'obs'), TEN_OBSESS[profile.tenGod]),
    TEN_ATTRACT_TYPE[profile.tenGod],
    ELEMENT_PARTNER[profile.stemElement],
    h2('별자리 궁합'),
    SIGN_MATCH[profile.sun.id],
  ]);
}

function temperament(profile: ReadingProfile): string {
  return blocks([
    alt(salt(profile, 'tmp'), TEN_TEMPER[profile.tenGod]),
    profile.peachHits.length
      ? '도화가 얹히면 이 기질이 사람 눈 앞에서 더 빨리 타요. 바람처럼 보이는 장면이 늘어도, 본심의 결은 위 십신 쪽에 더 가까워요.'
      : '도화가 두드러지지 않아, 바람과 집착의 결은 십신 쪽이 더 커요. 첫인상보다 깊어진 뒤의 태도를 믿으면 돼요.',
  ]);
}

function pushPull(profile: ReadingProfile): string {
  const hourLine =
    profile.hourBranchIndex == null
      ? HOUR_RHYTHM[12]
      : HOUR_RHYTHM[profile.hourBranchIndex];
  return blocks([
    h2('시작하는 방식'),
    PUSHPULL_STEM[profile.dayStemIndex],
    h2('별자리 리듬'),
    alt(salt(profile, 'mod2'), MODALITY[profile.modality]),
    h2('연락이 살아나는 시간'),
    hourLine,
  ]);
}

function spirits(profile: ReadingProfile): string {
  const dohwa = profile.peachHits.length
    ? blocks([
        `도화살은 ${spiritWhere(profile.peachHits)}`,
        alt(salt(profile, 'dh'), DOHWA_HIT),
      ])
    : alt(salt(profile, 'dhm'), DOHWA_MISS);
  const charm = profile.dayBranchIsCharm
    ? CHARM_BRANCH[profile.dayBranch]
    : null;
  const hong = profile.hongyeomHits.length
    ? blocks([
        `홍염살은 ‘${profile.hongyeomBranch}’예요. ${spiritWhere(profile.hongyeomHits)}`,
        alt(salt(profile, 'hy'), HONGYEOM_HIT),
      ])
    : alt(salt(profile, 'hym'), HONGYEOM_MISS);
  const both =
    profile.peachHits.length && profile.hongyeomHits.length
      ? '도화와 홍염이 같이 있으면 사람 눈이 먼저 머뭅니다. 인기가 기술이 아니라 온도처럼 느껴져요. 그 온도를 아무 데나 흘리지 않는 게 관계의 과제예요.'
      : null;
  return blocks([h2('도화'), dohwa, charm, h2('홍염'), hong, both]);
}

function timing(profile: ReadingProfile): string {
  const day = profile.dayBranchIndex;
  const hap = hapBranch(day);
  const sam = samhaePartners(day);
  const chung = (day + 6) % 12;
  const good = [hap, ...sam].map(monthNameForBranch);
  const yearLove: Record<ReadingProfile['flowRelation'], string> = {
    육합: '올해는 사람 사이가 붙는 속도가 빨라요. 새 인연이든 지금 인연이든, 한 번 손대면 가까워지기 쉬운 해예요.',
    충: '올해는 관계가 부딪히며 선명해져요. 어정쩡한 썸은 오래 못 가고, 진짜와 아닌 것이 빨리 갈려요.',
    삼합: '올해는 사람 자리가 넓어져요. 소개와 모임에서 인연이 스치기 쉽고, 혼자만의 루틴을 지키면 그 복을 비껴요.',
    원진: '올해는 미운 정과 끌림이 같이 와요. 설레면서 화가 나는 사람이 생기면, 바로 운명이라 부르지 마세요.',
    무난: '올해는 관계를 크게 뒤집기보다 내가 고르는 해예요. 극적인 사건보다 반복되는 만남이 인연이 돼요.',
  };
  return blocks([
    `${profile.flowYearAnimal}의 해예요. 일지 ‘${profile.dayBranch}’ 쪽과 올해 지지 ‘${profile.flowYearBranch}’는 ${profile.flowRelation}이에요.`,
    yearLove[profile.flowRelation],
    `인연이 붙기 쉬운 달은 ${good.join(', ')}이에요. 그중 ${monthNameForBranch(hap)}은 관계가 가까워지는 속도가 빠르고, ${sam.map(monthNameForBranch).join('·')}은 사람 자리가 넓어져요.`,
    `마음이 부딪히기 쉬운 달은 ${monthNameForBranch(chung)}이에요. 그달의 고백은 한 박자 늦추는 편이 덜 상해요.`,
    ELEMENT_TIMING[profile.stemElement],
  ]);
}

function reunion(profile: ReadingProfile): string {
  return blocks([
    alt(salt(profile, 're'), REUNION_ELEMENT[profile.stemElement]),
    REUNION_REL[profile.flowRelation],
    `일지 ‘${profile.dayBranch}’는 배우자 자리라, 재회도 이 글자의 속도로 와요. ${profile.dayBranch === '자' || profile.dayBranch === '해' ? '감정은 빨리 고이고 말은 늦어요.' : profile.dayBranch === '오' || profile.dayBranch === '사' ? '마음이 올라오면 티를 숨기기 어려워요.' : '한 번 더 확인하고 움직이는 편이에요.'}`,
  ]);
}

function marriage(profile: ReadingProfile): string {
  return blocks([
    alt(salt(profile, 'sp'), BRANCH_SPOUSE[profile.dayBranchIndex]),
    GENDER_LINE[profile.gender],
    TEN_ATTRACT_TYPE[profile.tenGod],
    profile.hourTenGod
      ? `시주의 십신은 ${profile.hourTenGod}이에요. 결혼 후의 생활 리듬이 이 글자 쪽으로 기울기 쉬워요.`
      : '태어난 시간을 몰라 시주가 비어 있어요. 배우자상은 일지를 중심으로 읽었어요.',
  ]);
}

function caution(profile: ReadingProfile): string {
  return blocks([
    TEN_CAUTION[profile.tenGod],
    WEAK_LINE[profile.weakElement],
    `별자리로는 ${profile.sun.name}의 ${profile.modality}궁이라, ${profile.modality === '활동' ? '시작만 열고 끝을 흐리는 패턴' : profile.modality === '고정' ? '식은 마음을 고집으로 붙잡는 패턴' : '심심함을 이별로 착각하는 패턴'}을 특히 보면 좋아요.`,
  ]);
}

function situations(profile: ReadingProfile): string {
  return blocks([
    h2('솔로라면'),
    SITUATION.solo[profile.stemElement],
    h2('연애 중이라면'),
    SITUATION.love[profile.stemElement],
    h2('이미 같이 사는 사이라면'),
    SITUATION.married[profile.stemElement],
  ]);
}

function personality(profile: ReadingProfile): string {
  const base = DETAIL_PERSONALITY[pickIndex(salt(profile, 'per'), DETAIL_PERSONALITY.length)];
  return blocks([
    `${profile.stemName} 일간, 띠는 ${profile.zodiac}, 태양은 ${profile.sun.name}이에요.`,
    YINYANG[profile.yinYang],
    base,
  ]);
}

function wealth(profile: ReadingProfile): string {
  const base = DETAIL_WEALTH[pickIndex(salt(profile, 'we'), DETAIL_WEALTH.length)];
  return blocks([
    `재물 글자보다 연애의 지출이 먼저 새기 쉬운 건 ${ELEMENT_KR[profile.dominantElement]} 쪽이 두꺼워서예요. 기분으로 쓰는 돈을 하루만 미루면 마음이 가벼워져요.`,
    base,
  ]);
}

function eul(word: string): string {
  const code = word.charCodeAt(word.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return `${word}를`;
  return (code - 0xac00) % 28 === 0 ? `${word}를` : `${word}을`;
}

function iro(word: string): string {
  const code = word.charCodeAt(word.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return `${word}로`;
  const jong = (code - 0xac00) % 28;
  return jong === 0 || jong === 8 ? `${word}로` : `${word}으로`;
}

function nameCompat(profile: ReadingProfile, name: NameReading | null): string {
  const weak = profile.weakElement;
  const feed = FED_BY[weak];
  const thick = profile.dominantElement;
  const pressure = PRESSED_BY[profile.stemElement];
  const samples = (element: ElementCode) =>
    SAMPLE_GIVEN_NAMES[element]
      .slice(0, 3)
      .map((given) => `‘${given}’`)
      .join(', ');
  const own = name
    ? blocks([
        h2('내 이름의 소리'),
        name.syllables
          .map(
            (item) =>
              `‘${item.char}’ 초성 ${item.cho}, ${ELEMENT_WORD[item.element]}`,
          )
          .join('. ') + '이에요.',
        name.syllables.length >= 3
          ? `세 글자면 첫 글자 ‘${name.syllables[0].char}’를 성으로 보고, 뒤 ‘${name.syllables
              .slice(1)
              .map((item) => item.char)
              .join('')}’의 흐름을 더 봐요. ${elementChain(name.elements.slice(1))} 쪽으로 이름이 앉아 있어요.`
          : `이름 전체의 소리는 ${elementChain(name.elements)}로 이어져요.`,
        name.elements.includes(weak)
          ? `이름 안에 사주가 얇게 둔 ${ELEMENT_WORD[weak]} 소리가 이미 있어요. 그 글자를 숨기지 않는 호칭이 잘 맞아요.`
          : `이름에는 ${ELEMENT_WORD[weak]} 소리가 거의 없어요. 그래서 상대 이름에서 그 소리를 들으면 더 크게 기울어요.`,
      ])
    : '이름을 비워 두면 본인 발음오행은 빼요. 상대 초성 궁합은 사주의 빈 오행만으로도 읽을 수 있어요.';

  const signLine =
    profile.astroElement === '불'
      ? `${profile.sun.name}의 불은 첫소리가 짧고 또렷한 이름과 더 빨리 붙어요.`
      : profile.astroElement === '흙'
        ? `${profile.sun.name}의 흙은 ㅇ·ㅎ처럼 둥글게 앉는 소리에서 마음이 놓여요.`
        : profile.astroElement === '바람'
          ? `${profile.sun.name}의 바람은 초성이 단조롭지 않은 이름, 말이 가벼운 쪽과 대화가 맞아요.`
          : `${profile.sun.name}의 물은 ㅁ·ㅂ·ㅍ처럼 입술을 여닫는 소리에 정이 오래 남아요.`;

  const opener = name
    ? `${name.raw}의 초성은 ${name.syllables.map((item) => item.cho).join('·')}, 오행은 ${elementChain(name.elements)}이에요. 사주에서 얇은 ${eul(ELEMENT_WORD[weak])} 채워 주는 상대의 초성은 ${ELEMENT_CHO[weak]}이에요.`
    : `이름을 적지 않아도, 사주가 비는 오행으로 상대의 초성은 골라져요. 얇은 ${eul(ELEMENT_WORD[weak])} 채워 주는 소리는 ${ELEMENT_CHO[weak]}이에요.`;

  return blocks([
    opener,
    h2('같이 채우는 소리'),
    `${eul(ELEMENT_WORD[weak])} 키워 주는 쪽은 ${ELEMENT_WORD[feed]}예요. 그 초성 ${ELEMENT_CHO[feed]}도 빈자리를 옆에서 받쳐 줘요. 이미 두꺼운 ${ELEMENT_WORD[thick]}(${ELEMENT_CHO[thick]})만 반복되면 같은 고집이 두 번 만나요.`,
    h2('조심할 초성'),
    `일간을 누르는 소리는 ${ELEMENT_WORD[pressure]}, 초성 ${ELEMENT_CHO[pressure]}이에요. 편해 보여도 자존심이 먼저 상하기 쉬워요. ${ELEMENT_WORD[thick]} 초성 ${ELEMENT_CHO[thick]}은 매력은 있어도, 이미 충분한 기운을 더 붓는 이름이에요.`,
    h2('이런 이름이 가까워요'),
    `${iro(ELEMENT_WORD[weak])} 여는 이름 ${samples(weak)} 쪽이 빈자리를 건드려요. ${iro(ELEMENT_WORD[feed])} 여는 ${samples(feed)} 쪽은 그 빈자리를 키워 주는 결이에요.`,
    signLine,
    own,
  ]);
}

function overview(profile: ReadingProfile): string {
  const base = DETAIL_OVERVIEW[pickIndex(salt(profile, 'ov'), DETAIL_OVERVIEW.length)];
  return blocks([
    `올해는 ${profile.flowYearAnimal}의 해이고, 일지와는 ${profile.flowRelation}이에요. 연애의 속도도 이 관계처럼 ${profile.flowRelation === '충' ? '부딪히며 선명해지고' : profile.flowRelation === '육합' ? '붙는 힘이 세지고' : '크게 뒤집히기보다 자리를 찾아요'}.`,
    base,
  ]);
}

const SECTION_BUILDERS: {
  id: DetailSectionId;
  title: string;
  body: (profile: ReadingProfile, name: NameReading | null) => string;
}[] = [
  { id: 'chemistry', title: '사주 × 별자리 연애 케미', body: chemistry },
  { id: 'elements', title: '오행과 별자리 원소', body: elements },
  { id: 'names', title: '나와 궁합이 좋은 이름', body: nameCompat },
  { id: 'obsession', title: '당신을 집착하게 만드는 상대', body: obsession },
  { id: 'temperament', title: '바람기·질투의 민낯', body: temperament },
  { id: 'pushPull', title: '썸에서 밀고 당기는 타이밍', body: pushPull },
  { id: 'spirits', title: '도화살·홍염살', body: spirits },
  { id: 'timing', title: '올해 인연이 들어오는 달', body: timing },
  { id: 'reunion', title: '재회운', body: reunion },
  { id: 'marriage', title: '결혼운과 배우자상', body: marriage },
  { id: 'caution', title: '연애에서 조심할 점', body: caution },
  { id: 'situations', title: '솔로·연애 중·같이 사는 사이', body: situations },
  { id: 'personality', title: '성격', body: personality },
  { id: 'wealth', title: '재물', body: wealth },
  { id: 'overview', title: '총운', body: overview },
];

export function composeDetailReading(birth: BirthInput, asOf: Date = new Date()): Omit<
  DetailReading,
  'source'
> {
  const profile = buildReadingProfile(birth, asOf);
  const name = analyzeName(birth.name);
  const teaser = composeTeaser(profile);
  const sections: DetailSection[] = SECTION_BUILDERS.map((section) => {
    const body = section.body(profile, name);
    return {
      id: section.id,
      title: section.title,
      lead: leadFromBody(body),
      cliffhanger: cliffhanger(section.id, profile),
      body,
    };
  });

  return {
    summary: teaser.hook,
    teaser,
    lockedPreviews: sections.map((section) => ({
      id: section.id,
      title: section.title,
    })),
    sections,
    highlights: [
      { label: '일간', value: profile.stemName },
      { label: '일지', value: profile.dayBranch },
      { label: '십신', value: profile.tenGod },
      { label: '별자리', value: profile.sun.name },
      { label: '원소', value: `${ELEMENT_KR[profile.stemElement]}/${profile.astroElement}` },
      { label: '도화', value: profile.peachHits.length ? '있음' : '없음' },
      { label: '홍염', value: profile.hongyeomHits.length ? '있음' : '없음' },
      { label: '달', value: profile.moon?.name ?? '모름' },
      ...(name
        ? [
            { label: '이름', value: name.raw },
            { label: '이름오행', value: elementChain(name.elements) },
          ]
        : []),
    ],
    keys: profile,
  };
}

/** Hand-written fragment slots. Chart axes multiply these into distinct readings. */
export function variantSpaceSummary() {
  const handwritten = {
    teaserStem: TEASER_STEM.reduce((n, row) => n + row.length, 0),
    teaserSign: Object.values(TEASER_SIGN).reduce((n, row) => n + row.length, 0),
    teaserGod: Object.keys(TEASER_GOD).length,
    teaserOpenStem: TEASER_OPEN_STEM.length,
    teaserOpenSign: Object.keys(TEASER_OPEN_SIGN).length,
    stemCharm: STEM_CHARM.reduce((n, row) => n + row.length, 0),
    signCharm: Object.values(SIGN_CHARM).reduce((n, row) => n + row.length, 0),
    blend: 5 * 4,
    modality: Object.values(MODALITY).reduce((n, row) => n + row.length, 0),
    tenObsess: Object.values(TEN_OBSESS).reduce((n, row) => n + row.length, 0),
    tenTemper: Object.values(TEN_TEMPER).reduce((n, row) => n + row.length, 0),
    tenCaution: Object.keys(TEN_CAUTION).length,
    branchSpouse: BRANCH_SPOUSE.reduce((n, row) => n + row.length, 0),
    signMatch: Object.keys(SIGN_MATCH).length,
    pushPull: PUSHPULL_STEM.length,
    hour: HOUR_RHYTHM.length,
    reunionElement: Object.values(REUNION_ELEMENT).reduce((n, row) => n + row.length, 0),
    situations: 3 * 5,
    moon: Object.keys(MOON_LINE).length,
  };
  const handwrittenFragments = Object.values(handwritten).reduce((n, v) => n + v, 0);
  const dayPillars = 60;
  const sunSigns = 12;
  const yearBranches = 12;
  const hourStates = 13;
  const genders = 3;
  const charts = dayPillars * sunSigns * yearBranches * hourStates * genders;
  return {
    dimensions: [
      { name: '일주 (일간×일지, 음양 짝)', variants: dayPillars },
      { name: '태양 별자리', variants: sunSigns },
      { name: '띠·년지', variants: yearBranches },
      { name: '시주 (모름 포함)', variants: hourStates },
      { name: '성별', variants: genders },
      { name: '십신 (일지 본기)', variants: 10 },
      { name: '오행×별자리 원소', variants: 20 },
      { name: '별자리 모달리티', variants: 3 },
      { name: '도화·홍염 유무와 위치', variants: 8 },
      { name: '달자리 (시간 있을 때)', variants: 12 },
    ],
    handwritten,
    handwrittenFragments,
    approximateDistinctCharts: charts,
  };
}
