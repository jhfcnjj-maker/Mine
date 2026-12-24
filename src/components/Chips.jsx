import React from 'react';

/** 가로 스크롤 필터/정렬 칩 묶음 */
export default function Chips({ options, value, onChange, ariaLabel }) {
  return (
    <div className="chips" role="tablist" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <button
            key={opt.key}
            type="button"
            role="tab"
            aria-selected={active}
            className={`chip${active ? ' chip--active' : ''}`}
            onClick={() => onChange(opt.key)}
          >
            {opt.emoji ? <span className="chip__emoji">{opt.emoji}</span> : null}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
