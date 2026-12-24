import React from 'react';
import { formatDistance, classifyDessert, DESSERT_TYPES } from '../lib/filters.js';

function dessertLabel(item) {
  const key = classifyDessert(item);
  const found = DESSERT_TYPES.find((d) => d.key === key);
  return found && found.key !== 'all' ? `${found.emoji} ${found.label}` : '';
}

export default function PlaceCard({ item, isCafe, bookmarked, onToggleBookmark, onOpen }) {
  const distance = formatDistance(item.distance);
  const sub = isCafe ? dessertLabel(item) : '';

  return (
    <article className="card">
      <button type="button" className="card__body" onClick={() => onOpen(item)} aria-label={`${item.name} 상세 보기`}>
        <div className="card__top">
          <h3 className="card__title">
            {item.name}
            {item.source === 'demo' ? <span className="badge badge--demo">데모</span> : null}
          </h3>
          {distance ? <span className="card__distance">직선 {distance}</span> : null}
        </div>

        <div className="card__tags">
          {sub ? <span className="badge badge--soft">{sub}</span> : null}
          <span className="card__category">{item.category || '장소'}</span>
        </div>

        {item.address ? <p className="card__address">{item.address}</p> : null}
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
