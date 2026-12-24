/** 서버리스 API 호출 + 실패/키 없음 시 브라우저 데모 폴백 */
import { getDemoPlaces, getDemoAcademies, DEMO_DISCLAIMER, haversineMeters } from '../data/demo.js';

async function getJson(url, signal) {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  if (!res.ok) {
    const err = new Error(body?.error || `요청에 실패했어요 (${res.status})`);
    err.status = res.status;
    err.detail = body?.detail || '';
    throw err;
  }
  if (!body || typeof body !== 'object') {
    throw new Error('API 응답을 해석하지 못했어요.');
  }
  return body;
}

/** 맛집(food) / 카페·디저트(cafe) 장소 조회 */
export async function fetchPlaces({ type = 'food', q = '', kw = '', lat = null, lng = null, radius = 2000, signal } = {}) {
  const params = new URLSearchParams({ type });
  if (q) params.set('q', q);
  if (kw) params.set('kw', kw);
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    params.set('lat', String(lat));
    params.set('lng', String(lng));
    params.set('radius', String(radius));
  }
  try {
    return await getJson(`/api/kakao-places?${params.toString()}`, signal);
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    // 서버리스 API를 못 부르는 환경(정적 미리보기 등)에서도 데모로 바로 동작
    const demoItems = getDemoPlaces({
      type,
      area: q,
      kw,
      lat: Number.isFinite(lat) ? lat : null,
      lng: Number.isFinite(lng) ? lng : null,
    }).map((p) => ({
      ...p,
      distance:
        p.distance ??
        (Number.isFinite(lat) && Number.isFinite(lng) ? haversineMeters(lat, lng, p.lat, p.lng) : null),
    }));
    return {
      source: 'demo',
      demo: true,
      notice: DEMO_DISCLAIMER,
      fallbackReason: err?.message || 'API에 연결하지 못했어요.',
      type,
      items: demoItems,
      meta: { totalCount: demoItems.length, page: 1, isEnd: true },
    };
  }
}

/** 학원 조회 (NEIS) */
export async function fetchAcademies({ area = '', sido = '', district = '', kw = '', signal } = {}) {
  const params = new URLSearchParams();
  if (area) params.set('area', area);
  if (sido) params.set('sido', sido);
  if (district) params.set('district', district);
  if (kw) params.set('kw', kw);
  try {
    return await getJson(`/api/neis-academies?${params.toString()}`, signal);
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    const demoItems = getDemoAcademies({ area, district, kw });
    return {
      source: 'demo',
      demo: true,
      notice: DEMO_DISCLAIMER,
      fallbackReason: err?.message || 'API에 연결하지 못했어요.',
      items: demoItems,
      meta: { totalCount: demoItems.length, page: 1, isEnd: true },
    };
  }
}
