/**
 * GET /api/neis-academies
 * 나이스 교육정보 개방 포털 `acaInsTiInfo`(학원교습소정보) 프록시
 *
 * 쿼리 파라미터
 *  - sido:     시도교육청 코드 (예: B10 서울, J10 경기) — 필수(API 키 사용 시)
 *  - district: 행정구역명 (예: 강남구, 성남시 분당구)
 *  - area:     데모 데이터 매칭용 동네 이름 (예: 대치동) — 데모일 때만 사용
 *  - kw:       학원명/과정 필터 (서버에서 부분 일치로 거름)
 *  - page:     페이지 (기본 1)
 *
 * 환경변수
 *  - NEIS_API_KEY (없으면 데모 데이터 반환)
 *
 * 응답
 *  { source: 'neis' | 'demo', demo: boolean, items: [...], meta: {...} }
 */
import { getDemoAcademies, DEMO_DISCLAIMER } from '../src/data/demo.js';

const NEIS_URL = 'https://open.neis.go.kr/hub/acaInsTiInfo';
const DEMO_CACHE = 'public, max-age=60';

function clampInt(value, min, max, fallback) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function cleanText(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\u3000/g, ' ').trim();
}

function normalizeAcademy(row) {
  const rd = cleanText(row.FA_RDNMA);
  const rdDetail = cleanText(row.FA_RDNDA);
  const tuitionPublic = cleanText(row.THCC_OTHBC_YN).toUpperCase() === 'Y';
  const tuitionText = tuitionPublic ? cleanText(row.PSNBY_THCC_CNTNT).replace(/\s+/g, ' ') : '';
  return {
    id: `neis-${cleanText(row.ATPT_OFCDC_SC_CODE)}-${cleanText(row.ACA_ASNUM)}`,
    source: 'neis',
    name: cleanText(row.ACA_NM),
    kind: cleanText(row.ACA_INSTI_SC_NM),
    sidoName: cleanText(row.ATPT_OFCDC_SC_NM),
    district: cleanText(row.ADMST_ZONE_NM),
    realm: cleanText(row.REALM_SC_NM),
    series: cleanText(row.LE_ORD_NM),
    courseList: cleanText(row.LE_CRSE_LIST_NM),
    course: cleanText(row.LE_CRSE_NM),
    tuitionPublic,
    tuitionText,
    capacity: Number(row.TOFOR_SMTOT) || 0,
    capacityInstant: Number(row.DTM_RCPTN_ABLTY_NMPR_SMTOT) || 0,
    address: [rd, rdDetail].filter(Boolean).join(' ').trim(),
    phone: cleanText(row.FA_TELNO),
    openedAt: cleanText(row.ESTBL_YMD),
    status: cleanText(row.REG_STTUS_NM),
    loadDate: cleanText(row.LOAD_DTM),
  };
}

function parseNeisResponse(json) {
  if (!json) return { rows: [], totalCount: 0, code: 'INFO-200', message: '응답이 비어 있어요.' };
  if (json.RESULT) {
    return {
      rows: [],
      totalCount: 0,
      code: json.RESULT.CODE || '',
      message: json.RESULT.MESSAGE || '',
    };
  }
  const block = Array.isArray(json.acaInsTiInfo) ? json.acaInsTiInfo : [];
  const head = block.find((b) => Array.isArray(b.head))?.head || [];
  const rowBlock = block.find((b) => Array.isArray(b.row));
  const rows = rowBlock ? rowBlock.row : [];
  const totalEntry = head.find((h) => h && h.list_total_count !== undefined);
  const resultEntry = head.find((h) => h && h.RESULT);
  return {
    rows,
    totalCount: totalEntry ? Number(totalEntry.list_total_count) || 0 : rows.length,
    code: resultEntry?.RESULT?.CODE || 'INFO-000',
    message: resultEntry?.RESULT?.MESSAGE || '',
  };
}

function filterByKeyword(items, kw) {
  const q = String(kw || '').replace(/\s+/g, '').toLowerCase();
  if (!q) return items;
  return items.filter((a) =>
    [a.name, a.courseList, a.course, a.realm, a.series].join(' ').replace(/\s+/g, '').toLowerCase().includes(q)
  );
}

export default async function handler(req, res) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'GET 요청만 지원해요.' });
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const read = (name) => (req.query && req.query[name] !== undefined ? req.query[name] : url.searchParams.get(name));

  const sido = String(read('sido') || '').trim();
  const district = String(read('district') || '').trim();
  const area = String(read('area') || '').trim();
  const kw = String(read('kw') || '').trim();
  const page = clampInt(read('page'), 1, 100, 1);
  const apiKey = process.env.NEIS_API_KEY || process.env.NEIS_OPEN_API_KEY;

  // ── API 키가 없으면 데모 데이터 ──
  if (!apiKey) {
    res.setHeader('Cache-Control', DEMO_CACHE);
    const items = getDemoAcademies({ area, district, kw });
    return res.status(200).json({
      source: 'demo',
      demo: true,
      notice: DEMO_DISCLAIMER,
      items,
      meta: { totalCount: items.length, page: 1, isEnd: true },
    });
  }

  if (!sido) {
    return res.status(400).json({ error: '학원을 찾으려면 시도교육청 코드(sido)가 필요해요. 동네를 골라 주세요.' });
  }
  if (!district && !kw) {
    return res.status(400).json({ error: '학원을 찾으려면 시군구(district)나 학원명 검색어(kw)가 필요해요.' });
  }

  try {
    const params = new URLSearchParams({
      KEY: apiKey,
      Type: 'json',
      pIndex: String(page),
      pSize: '1000',
      ATPT_OFCDC_SC_CODE: sido,
    });
    if (district) params.set('ADMST_ZONE_NM', district);

    const upstream = await fetch(`${NEIS_URL}?${params.toString()}`);
    const text = await upstream.text();
    if (!upstream.ok) {
      return res.status(502).json({
        error: '나이스 학원 정보를 불러오지 못했어요.',
        detail: `NEIS ${upstream.status}: ${text.slice(0, 200)}`,
      });
    }
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      return res.status(502).json({ error: '나이스 응답을 해석하지 못했어요.', detail: text.slice(0, 200) });
    }

    const parsed = parseNeisResponse(json);
    if (parsed.code === 'ERROR-336' || /인증키/.test(parsed.message || '')) {
      return res.status(502).json({
        error: '나이스 인증키가 올바르지 않아요. NEIS_API_KEY를 확인해 주세요.',
        detail: parsed.message,
      });
    }
    // INFO-200 = 조건에 맞는 데이터 없음 → 빈 목록으로 정상 응답
    const items = filterByKeyword(
      parsed.rows.map(normalizeAcademy).filter((a) => a.name),
      kw
    );

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({
      source: 'neis',
      demo: false,
      items,
      meta: {
        totalCount: parsed.totalCount,
        returnedCount: parsed.rows.length,
        filteredCount: items.length,
        page,
        isEnd: parsed.rows.length < 1000,
        code: parsed.code,
        message: parsed.message,
      },
    });
  } catch (err) {
    return res.status(502).json({
      error: '나이스 학원 정보를 불러오지 못했어요.',
      detail: err?.message || String(err),
    });
  }
}
