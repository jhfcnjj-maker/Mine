/** 카카오맵 · 네이버 지도 링크 생성 (별점·메뉴를 지어내지 않고 지도로 바로 연결) */

function enc(value) {
  return encodeURIComponent(String(value || ''));
}

export function hasCoords(item) {
  return Boolean(item) && Number.isFinite(Number(item.lat)) && Number.isFinite(Number(item.lng));
}

export function kakaoMapUrl(item) {
  if (item?.placeUrl) return item.placeUrl;
  return `https://map.kakao.com/?q=${enc([item?.name, item?.address].filter(Boolean).join(' '))}`;
}

export function kakaoRouteUrl(item) {
  if (hasCoords(item)) {
    return `https://map.kakao.com/link/to/${enc(item.name)},${Number(item.lat)},${Number(item.lng)}`;
  }
  const query = [item?.name, item?.address].filter(Boolean).join(' ');
  return `https://map.kakao.com/?q=${enc(query)}`;
}

export function naverMapUrl(item) {
  const query = [item?.name, item?.address].filter(Boolean).join(' ');
  return `https://map.naver.com/p/search/${enc(query)}`;
}

export function naverRouteUrl(item) {
  const query = [item?.name, item?.address].filter(Boolean).join(' ');
  // 네이버 지도 검색으로 연결해 길찾기 버튼을 바로 누를 수 있게 한다.
  return `https://map.naver.com/p/search/${enc(query)}`;
}

export function telUrl(phone) {
  if (!phone) return '';
  return `tel:${String(phone).replace(/[^\d+]/g, '')}`;
}

export function formatPhone(phone) {
  const raw = String(phone || '').trim();
  if (!raw) return '';
  return raw;
}
