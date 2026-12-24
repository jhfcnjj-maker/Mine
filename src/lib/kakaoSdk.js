/** 카카오맵 JavaScript SDK 로더 (VITE_KAKAO_JS_KEY가 있을 때만 동작) */

let loadingPromise = null;

export function getKakaoJsKey() {
  return import.meta.env.VITE_KAKAO_JS_KEY || '';
}

export function loadKakaoMaps() {
  const key = getKakaoJsKey();
  if (!key) return Promise.resolve(null);
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.kakao?.maps?.Map) return Promise.resolve(window.kakao);
  if (loadingPromise) return loadingPromise;

  loadingPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-kakao-maps-sdk]');
    const onReady = () => {
      if (!window.kakao?.maps) {
        reject(new Error('카카오맵 SDK를 초기화하지 못했어요.'));
        return;
      }
      if (typeof window.kakao.maps.load === 'function') {
        window.kakao.maps.load(() => resolve(window.kakao));
      } else {
        resolve(window.kakao);
      }
    };
    if (existing) {
      existing.addEventListener('load', onReady, { once: true });
      existing.addEventListener('error', () => reject(new Error('카카오맵 SDK를 불러오지 못했어요.')), {
        once: true,
      });
      if (window.kakao?.maps) onReady();
      return;
    }
    const script = document.createElement('script');
    script.async = true;
    script.dataset.kakaoMapsSdk = 'true';
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false`;
    script.onload = onReady;
    script.onerror = () => reject(new Error('카카오맵 SDK를 불러오지 못했어요.'));
    document.head.appendChild(script);
  }).catch((err) => {
    loadingPromise = null;
    throw err;
  });

  return loadingPromise;
}
