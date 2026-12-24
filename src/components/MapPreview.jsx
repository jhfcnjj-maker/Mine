import React, { useEffect, useRef, useState } from 'react';
import { getKakaoJsKey, loadKakaoMaps } from '../lib/kakaoSdk.js';
import { hasCoords, kakaoMapUrl } from '../lib/links.js';

/**
 * 카카오맵 SDK가 설정돼 있으면 실제 지도를, 아니면 좌표 + 지도 링크 대체 화면을 보여 준다.
 */
export default function MapPreview({ item }) {
  const containerRef = useRef(null);
  const [sdkFailed, setSdkFailed] = useState(false);
  const key = getKakaoJsKey();
  const coords = hasCoords(item);
  const mapUrl = kakaoMapUrl(item);

  useEffect(() => {
    if (!key || !coords || sdkFailed) return undefined;
    let cancelled = false;
    loadKakaoMaps()
      .then((kakao) => {
        if (cancelled || !kakao || !containerRef.current) return;
        const position = new kakao.maps.LatLng(Number(item.lat), Number(item.lng));
        const map = new kakao.maps.Map(containerRef.current, { center: position, level: 4 });
        new kakao.maps.Marker({ map, position });
      })
      .catch(() => {
        if (!cancelled) setSdkFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [key, coords, sdkFailed, item?.id, item?.lat, item?.lng]);

  if (key && coords && !sdkFailed) {
    return <div className="map-preview map-preview--live" ref={containerRef} aria-label="카카오맵 미리보기" />;
  }

  return (
    <a className="map-preview map-preview--fallback" href={mapUrl} target="_blank" rel="noreferrer">
      <span className="map-preview__pin" aria-hidden="true">
        📍
      </span>
      <span className="map-preview__text">
        <strong>{item?.name}</strong>
        {coords ? (
          <span className="map-preview__coords">
            좌표 {Number(item.lat).toFixed(5)}, {Number(item.lng).toFixed(5)}
          </span>
        ) : (
          <span className="map-preview__coords">주소로 지도 검색</span>
        )}
        <span className="map-preview__hint">
          {key ? '지도를 불러오지 못했어요. 카카오맵에서 열기 →' : '카카오맵에서 열기 →'}
          {!key ? ' (VITE_KAKAO_JS_KEY를 넣으면 지도가 바로 표시돼요)' : ''}
        </span>
      </span>
    </a>
  );
}
