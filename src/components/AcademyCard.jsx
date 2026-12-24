import React from 'react';
import { parseTuition } from '../lib/filters.js';

export default function AcademyCard({ item, bookmarked, onToggleBookmark, onOpen }) {
  const courses = [item.courseList, item.course].filter(Boolean).join(' · ');
  const tuition = parseTuition(item.tuitionText);

  return (
    <article className="card">
      <button type="button" className="card__body" onClick={() => onOpen(item)} aria-label={`${item.name} 상세 보기`}>
        <div className="card__top">
          <h3 className="card__title">
            {item.name}
            {item.source === 'demo' ? <span className="badge badge--demo">데모</span> : null}
          </h3>
          {item.kind ? <span className="badge badge--soft">{item.kind}</span> : null}
        </div>

        <div className="card__tags">
          {item.realm ? <span className="badge badge--soft">{item.realm}</span> : null}
          {item.series ? <span className="card__category">{item.series}</span> : null}
        </div>

        {courses ? <p className="card__line">과정: {courses}</p> : null}
        {item.district ? (
          <p className="card__address">
            {item.sidoName ? `${item.sidoName} ` : ''}
            {item.district}
          </p>
        ) : null}

        <div className="card__meta">
          {item.capacity > 0 ? <span>정원 {item.capacity.toLocaleString('ko-KR')}명</span> : null}
          {item.tuitionPublic && tuition.length > 0 ? (
            <span className="card__tuition">
              수강료 {tuition[0].label} {tuition[0].amount}
              {tuition.length > 1 ? ` 외 ${tuition.length - 1}개` : ''}
            </span>
          ) : (
            <span className="card__muted">수강료 미공개</span>
          )}
        </div>
      </button>

      <button
        type="button"
        className={`heart${bookmarked ? ' heart--on' : ''}`}
        aria-label={bookmarked ? '찜 해제' : '찜하기'}
        aria-pressed={bookmarked}
        onClick={(e) => {
          e.stopPropagation();
          onToggleBookmark(item);
        }}
      >
        {bookmarked ? '♥' : '♡'}
      </button>
    </article>
  );
}
