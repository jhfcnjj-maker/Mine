/** 디저트/카페 · 학원 분류 칩, 정렬, 거리 표시 유틸 */

export const DESSERT_TYPES = [
  { key: 'all', label: '전체', emoji: '🍽️' },
  { key: 'coffee', label: '아메리카노·커피', emoji: '☕' },
  { key: 'bakery', label: '빵·베이커리', emoji: '🥐' },
  { key: 'cake', label: '케이크·타르트', emoji: '🍰' },
  { key: 'cookie', label: '구움과자·쿠키', emoji: '🍪' },
  { key: 'bingsu', label: '빙수·젤라또', emoji: '🍨' },
];

const DESSERT_RULES = [
  { key: 'bingsu', re: /빙수|젤라또|아이스크림|아이스크림|스노우볼|팥빙수/ },
  { key: 'cake', re: /케이크|타르트|케이크샵|생크림/ },
  { key: 'bakery', re: /베이커리|제과|빵|베이글|도넛|페이스트리|크루아상|브런치|식빵/ },
  { key: 'cookie', re: /구움과자|쿠키|스콘|마카롱|약과|휘낭시에|다쿠아즈|파이/ },
  { key: 'coffee', re: /카페|커피|로스터리|아메리카노|찻집|티하우스|에스프레소/ },
];

/**
 * 카카오 카테고리·이름 텍스트로 디저트 세부 유형을 추정한다.
 * (카카오 로컬 API에는 메뉴·세부 유형 데이터가 없어서 자동 분류임을 화면에 함께 밝힌다)
 */
export function classifyDessert(item) {
  if (item?.dessertType) return item.dessertType;
  const text = `${item?.category || ''} ${item?.name || ''}`;
  for (const rule of DESSERT_RULES) {
    if (rule.re.test(text)) return rule.key;
  }
  return 'etc';
}

export const ACADEMY_SUBJECTS = [
  { key: 'all', label: '전체 과목' },
  { key: 'math', label: '수학', re: /수학|수리|사고력|연산/ },
  { key: 'english', label: '영어', re: /영어|영문법|리딩|파닉스|토플|토익|텝스/ },
  { key: 'korean', label: '국어·논술', re: /국어|논술|독서|글쓰기|한자|한국어/ },
  { key: 'science', label: '과학·코딩', re: /과학|코딩|프로그래밍|로봇|컴퓨터|소프트웨어|SW|정보/ },
  { key: 'arts', label: '예체능', re: /예능|미술|음악|피아노|태권도|체육|무용|발레|바둑|요리|연기|보컬|드럼|기타|축구|수영/ },
  { key: 'other', label: '기타', re: null },
];

export const ACADEMY_LEVELS = [
  { key: 'all', label: '전체 대상' },
  { key: 'elementary', label: '유아·초등', re: /유아|초등|초\d|초교|어린이|키즈|유치/ },
  { key: 'middle', label: '중등', re: /중등|중\d|중학/ },
  { key: 'high', label: '고등', re: /고등|고\d|고교|입시|대입|수능/ },
];

function academyText(item) {
  return [item.name, item.courseList, item.course, item.realm, item.series].filter(Boolean).join(' ');
}

function matchSpecificSubject(item) {
  const text = academyText(item);
  return ACADEMY_SUBJECTS.filter((s) => s.re && s.re.test(text)).map((s) => s.key);
}

export function matchesAcademySubject(item, subjectKey) {
  if (!subjectKey || subjectKey === 'all') return true;
  const matched = matchSpecificSubject(item);
  if (subjectKey === 'other') return matched.length === 0;
  return matched.includes(subjectKey);
}

export function matchesAcademyLevel(item, levelKey) {
  if (!levelKey || levelKey === 'all') return true;
  const rule = ACADEMY_LEVELS.find((l) => l.key === levelKey);
  if (!rule?.re) return true;
  return rule.re.test(academyText(item));
}

export function matchesAcademyKeyword(item, kw) {
  const q = String(kw || '').replace(/\s+/g, '').toLowerCase();
  if (!q) return true;
  return academyText(item).replace(/\s+/g, '').toLowerCase().includes(q);
}

/** 직선거리 표시 */
export function formatDistance(meters) {
  if (meters === null || meters === undefined || !Number.isFinite(Number(meters))) return '';
  const m = Math.round(Number(meters));
  if (m < 1000) return `${m}m`;
  return `${(m / 1000).toFixed(1)}km`;
}

export function sortPlaces(items, sortKey) {
  const list = [...items];
  if (sortKey === 'name') {
    return list.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  }
  // 기본: 가까운순 (거리 없는 항목은 뒤로)
  return list.sort((a, b) => {
    const da = a.distance === null || a.distance === undefined ? Infinity : Number(a.distance);
    const db = b.distance === null || b.distance === undefined ? Infinity : Number(b.distance);
    if (da !== db) return da - db;
    return a.name.localeCompare(b.name, 'ko');
  });
}

export function sortAcademies(items, sortKey) {
  const list = [...items];
  if (sortKey === 'capacity') {
    return list.sort((a, b) => (b.capacity || 0) - (a.capacity || 0) || a.name.localeCompare(b.name, 'ko'));
  }
  if (sortKey === 'tuition') {
    return list.sort(
      (a, b) => Number(b.tuitionPublic) - Number(a.tuitionPublic) || a.name.localeCompare(b.name, 'ko')
    );
  }
  return list.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
}

/** 수강료 문자열 "초등 영어:150000, 중등 영어:180000" → [{label, amount}] */
export function parseTuition(text) {
  if (!text) return [];
  return String(text)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const idx = part.lastIndexOf(':');
      if (idx === -1) return { label: part, amount: '' };
      const label = part.slice(0, idx).trim();
      const raw = part.slice(idx + 1).trim();
      const num = Number(raw.replace(/[^\d]/g, ''));
      return {
        label,
        amount: Number.isFinite(num) && num > 0 ? `${num.toLocaleString('ko-KR')}원` : raw,
      };
    });
}
