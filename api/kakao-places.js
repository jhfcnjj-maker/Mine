/**
 * GET /api/kakao-places
 * 카카오 로컬(Local) REST API 프록시 — 맛집(FD6) / 카페·디저트(CE7)
 *
 * 쿼리 파라미터
 *  - type: 'food' | 'cafe' (기본 food)
 *  - q:    동네/지역 이름 (예: 성수동). 좌표가 없으면 이 이름으로 중심 좌표를 찾는다.
 *  - kw:   추가 검색어 (예: 베이커리, 국밥)
 *  - lat, lng: 현재 위치(GPS) 좌표
 *  - radius: 검색 반경(m, 200~20000, 기본 2000)
 *  - page:  1~45 (기본 1)
 *
 * 환경변수
 *  - KAKAO_REST_API_KEY (필수, 없으면 데모 데이터 반환)
 *
 * 응답
 *  { source: 'kakao' | 'demo', demo: boolean, type, origin: {lat,lng}|null, items: [...], meta: {...} }
 */
import { getDemoPlaces, DEMO_DISCLAIMER } from '../src/data/demo.js';

const KAKAO_BASE = 'https://dapi.kakao.com/v2/local/search';
const TYPE_CONFIG = {
  food: { code: 'FD6', label: '맛집' },
  cafe: { code: 'CE7', label: '카페·디저트' },
};
const DEMO_CACHE = 'public, max-age=60';

function clampInt(value, min, max, fallback) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

async function kakaoSearch(path, params, apiKey) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  }
  const res = await fetch(`${KAKAO_BASE}/${path}?${qs.toString()}`, {
    headers: { Authorization: `KakaoAK ${apiKey}` },
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`Kakao Local API ${res.status}: ${text.slice(0, 200)}`);
    err.status = res.status;
    err.body = text.slice(0, 500);
    throw err;
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Kakao Local API 응답을 해석하지 못했어요.');
  }
}

function normalizePlace(doc, origin) {
  const lat = Number(doc.y);
  const lng = Number(doc.x);
  let distance = toNumber(doc.distance);
  if (distance === null && origin && Number.isFinite(lat) && Number.isFinite(lng)) {
    distance = haversineMeters(origin.lat, origin.lng, lat, lng);
  }
  return {
    id: `kakao-${doc.id}`,
    source: 'kakao',
    name: doc.place_name || '',
    category: doc.category_name || '',
    categoryGroup: doc.category_group_name || '',
    phone: doc.phone || '',
    address: doc.road_address_name || doc.address_name || '',
    roadAddress: doc.road_address_name || '',
    jibunAddress: doc.address_name || '',
    lat,
    lng,
    distance,
    placeUrl: doc.place_url || '',
  };
}

async function geocodeArea(q, apiKey) {
  // 동네 이름으로 중심 좌표 찾기 (첫 번째 결과 사용)
  try {
    const data = await kakaoSearch('keyword.json', { query: q, size: 1 }, apiKey);
    const doc = data?.documents?.[0];
    if (doc) return { lat: Number(doc.y), lng: Number(doc.x) };
  } catch {
    // 지오코딩 실패 시 아래 키워드 검색으로 폴백
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'GET 요청만 지원해요.' });
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const read = (name) => (req.query && req.query[name] !== undefined ? req.query[name] : url.searchParams.get(name));

  const type = read('type') === 'cafe' ? 'cafe' : 'food';
  const config = TYPE_CONFIG[type];
  const q = String(read('q') || '').trim();
  const kw = String(read('kw') || '').trim();
  const radius = clampInt(read('radius'), 200, 20000, 2000);
  const page = clampInt(read('page'), 1, 45, 1);
  const inputLat = toNumber(read('lat'));
  const inputLng = toNumber(read('lng'));
  const hasCoords = inputLat !== null && inputLng !== null;
  const apiKey = process.env.KAKAO_REST_API_KEY;

  // ── API 키가 없으면 데모 데이터 ──
  if (!apiKey) {
    res.setHeader('Cache-Control', DEMO_CACHE);
    const items = getDemoPlaces({
      type,
      area: q,
      kw,
      lat: hasCoords ? inputLat : null,
      lng: hasCoords ? inputLng : null,
    });
    return res.status(200).json({
      source: 'demo',
      demo: true,
      notice: DEMO_DISCLAIMER,
      type,
      typeLabel: config.label,
      origin: hasCoords ? { lat: inputLat, lng: inputLng } : null,
      items,
      meta: { totalCount: items.length, page: 1, isEnd: true },
    });
  }

  try {
    let origin = hasCoords ? { lat: inputLat, lng: inputLng } : null;
    if (!origin && q) origin = await geocodeArea(q, apiKey);

    let data;
    if (origin) {
      // 좌표 중심 검색 (위치 기반 또는 동네 중심 반경 검색)
      const common = {
        x: origin.lng,
        y: origin.lat,
        radius,
        page,
        size: 15,
        category_group_code: config.code,
        sort: 'distance',
      };
      if (kw) {
        data = await kakaoSearch('keyword.json', { query: kw, ...common }, apiKey);
      } else {
        data = await kakaoSearch('category.json', common, apiKey);
      }
    } else if (q) {
      // 좌표를 못 찾았을 때: 동네 이름 + 키워드를 키워드 검색으로
      const query = [q, kw].filter(Boolean).join(' ');
      data = await kakaoSearch(
        'keyword.json',
        { query, category_group_code: config.code, page, size: 15, sort: 'accuracy' },
        apiKey
      );
    } else {
      return res.status(400).json({ error: '검색할 동네 이름이나 현재 위치가 필요해요.' });
    }

    const docs = Array.isArray(data?.documents) ? data.documents : [];
    const items = docs.map((doc) => normalizePlace(doc, origin));
    const meta = data?.meta || {};

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({
      source: 'kakao',
      demo: false,
      type,
      typeLabel: config.label,
      origin,
      items,
      meta: {
        totalCount: meta.total_count ?? items.length,
        pageableCount: meta.pageable_count ?? items.length,
        isEnd: meta.is_end ?? true,
      },
    });
  } catch (err) {
    return res.status(502).json({
      error:
        err?.status === 403 || err?.status === 401
          ? '카카오 REST API 키가 올바르지 않거나 사용이 제한되었어요. (KAKAO_REST_API_KEY 확인)'
          : err?.status === 429
            ? '카카오 API 호출 한도를 초과했어요. 잠시 후 다시 시도해 주세요.'
            : '카카오 장소를 불러오지 못했어요.',
      detail: err?.message || String(err),
    });
  }
}
