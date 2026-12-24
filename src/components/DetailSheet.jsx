import React, { useEffect, useState } from 'react';
import MapPreview from './MapPreview.jsx';
import {
  kakaoMapUrl,
  kakaoRouteUrl,
  naverMapUrl,
  telUrl,
  formatPhone,
} from '../lib/links.js';
import { formatDistance, classifyDessert, DESSERT_TYPES, parseTuition } from '../lib/filters.js';
import { copyText } from '../lib/clipboard.js';

export default function DetailSheet({ item, kind, bookmarked, onToggleBookmark, onClose }) {
  const [copied, setCopied] = useState(false);
  const [sheetError, setSheetError] = useState('');

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setCopied(false);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [item, onClose]);

  if (!item) return null;

  const isAcademy = kind === 'academy';
  const address = item.address || '';
  const phone = formatPhone(item.phone);
  const distance = formatDistance(item.distance);
  const dessert = !isAcademy ? classifyDessert(item) : null;
  const dessertMeta = DESSERT_TYPES.find((d) => d.key === dessert);
  const tuition = isAcademy ? parseTuition(item.tuitionText) : [];

  const handleCopy = async () => {
    if (!address) return;
    const ok = await copyText(address);
    if (ok) {
      setCopied(true);
      setSheetError('');
      setTimeout(() => setCopied(false), 1800);
    } else {
      setCopied(false);
      setSheetError('주소를 자동으로 복사하지 못했어요. 주소를 길게 눌러 복사해 주세요.');
    }
  };

  const handleBookmark = () => {
    onToggleBookmark(item, kind);
  };

  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <section
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${item.name} 상세 정보`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__grabber" aria-hidden="true" />
        <header className="sheet__head">
          <div>
            <h2 className="sheet__title">
              {item.name}
              {item.source === 'demo' ? <span className="badge badge--demo">데모</span> : null}
            </h2>
            <p className="sheet__sub">
              {isAcademy
                ? [item.kind, item.realm, item.series].filter(Boolean).join(' · ') || '학원 정보'
                : [item.category, dessertMeta && dessert !== 'etc' ? dessertMeta.label : ''].filter(Boolean).join(' · ')}
              {distance ? ` · 직선 ${distance}` : ''}
            </p>
          </div>
          <button type="button" className="sheet__close" aria-label="닫기" onClick={onClose}>
            ✕
          </button>
        </header>

        <div className="sheet__body">
          <MapPreview item={item} />

          {item.source === 'demo' ? (
            <p className="sheet__note">데모 샘플 정보입니다. 실제 정보가 아니에요.</p>
          ) : null}

          <div className="sheet__actions">
            <button
              type="button"
              className={`btn btn--ghost${bookmarked ? ' btn--liked' : ''}`}
              onClick={handleBookmark}
              aria-pressed={bookmarked}
            >
              {bookmarked ? '♥ 찜 해제' : '♡ 찜하기'}
            </button>
            {phone ? (
              <a className="btn btn--ghost" href={telUrl(phone)}>
                📞 {phone}
              </a>
            ) : null}
          </div>

          {address ? (
            <div className="sheet__row">
              <span className="sheet__label">주소</span>
              <div className="sheet__value">
                <p className="sheet__address">{address}</p>
                <button type="button" className="btn btn--small" onClick={handleCopy}>
                  {copied ? '복사됨 ✓' : '주소 복사'}
                </button>
                {sheetError ? <p className="sheet__error">{sheetError}</p> : null}
              </div>
            </div>
          ) : null}

          {isAcademy ? (
            <>
              <div className="sheet__row">
                <span className="sheet__label">과정</span>
                <div className="sheet__value">
                  <p>{[item.courseList, item.course].filter(Boolean).join(' · ') || '정보 없음'}</p>
                  {item.capacity > 0 ? (
                    <p className="sheet__muted">
                      정원 {item.capacity.toLocaleString('ko-KR')}명
                      {item.capacityInstant > 0
                        ? ` · 일시수용 ${item.capacityInstant.toLocaleString('ko-KR')}명`
                        : ''}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="sheet__row">
                <span className="sheet__label">수강료</span>
                <div className="sheet__value">
                  {item.tuitionPublic && tuition.length > 0 ? (
                    <ul className="tuition-list">
                      {tuition.map((t, idx) => (
                        <li key={`${t.label}-${idx}`}>
                          <span>{t.label || '수강료'}</span>
                          <strong>{t.amount}</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="sheet__muted">수강료가 공개되지 않은 학원이에요. 전화로 확인해 보세요.</p>
                  )}
                </div>
              </div>

              <div className="sheet__row">
                <span className="sheet__label">기본 정보</span>
                <div className="sheet__value sheet__muted">
                  {item.sidoName ? <p>{item.sidoName}</p> : null}
                  {item.district ? <p>{item.district}</p> : null}
                  {item.openedAt ? <p>개설일 {formatDate(item.openedAt)}</p> : null}
                  {item.status ? <p>등록상태 {item.status}</p> : null}
                  {item.loadDate ? <p>정보 수정일 {formatDate(item.loadDate)}</p> : null}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="sheet__row">
                <span className="sheet__label">분류</span>
                <div className="sheet__value">
                  <p>{item.category || '정보 없음'}</p>
                  {item.jibunAddress && item.jibunAddress !== address ? (
                    <p className="sheet__muted">지번: {item.jibunAddress}</p>
                  ) : null}
                </div>
              </div>
              <p className="sheet__note">
                카카오 로컬 API는 별점과 개별 메뉴·가격을 제공하지 않아요. 실제 평점·메뉴는 카카오맵·네이버 지도에서
                확인해 보세요.
              </p>
            </>
          )}

          <div className="sheet__links">
            <a className="btn btn--primary btn--block" href={kakaoMapUrl(item)} target="_blank" rel="noreferrer">
              카카오맵에서 보기
            </a>
            <a className="btn btn--ghost" href={naverMapUrl(item)} target="_blank" rel="noreferrer">
              네이버 지도
            </a>
            <a className="btn btn--ghost" href={kakaoRouteUrl(item)} target="_blank" rel="noreferrer">
              길찾기(카카오)
            </a>
          </div>

          {isAcademy ? (
            <p className="sheet__source">출처: 나이스 교육정보 개방 포털 학원교습소정보(acaInsTiInfo)</p>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function formatDate(yyyymmdd) {
  const s = String(yyyymmdd || '').trim();
  if (!/^\d{8}$/.test(s)) return s;
  return `${s.slice(0, 4)}.${s.slice(4, 6)}.${s.slice(6, 8)}`;
}
