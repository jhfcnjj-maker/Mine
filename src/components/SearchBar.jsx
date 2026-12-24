import React, { useRef, useState } from 'react';

/**
 * 동네·초성 자동완성 검색창 + GPS 버튼
 * - 초성만 쳐도(ㄱㄴ → 강남역, ㅅㅅ → 성수동) 자동완성된다.
 */
export default function SearchBar({
  value,
  onChange,
  onSubmit,
  suggestions,
  onPickSuggestion,
  placeholder,
  onGps,
  gpsLoading,
  gpsMessage,
}) {
  const [focused, setFocused] = useState(false);
  const blurTimer = useRef(null);

  const showSuggest = focused && suggestions.length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setFocused(false);
    onSubmit(value);
  };

  return (
    <div className="search-wrap">
      <form className="search-row" onSubmit={handleSubmit} role="search">
        <div className="search-box">
          <svg className="search-box__icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            className="search-box__input"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck="false"
            value={value}
            placeholder={placeholder}
            aria-label="동네 또는 검색어"
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => {
              if (blurTimer.current) clearTimeout(blurTimer.current);
              setFocused(true);
            }}
            onBlur={() => {
              blurTimer.current = setTimeout(() => setFocused(false), 160);
            }}
          />
          {value ? (
            <button
              type="button"
              className="search-box__clear"
              aria-label="검색어 지우기"
              onClick={() => onChange('')}
            >
              ✕
            </button>
          ) : null}
        </div>
        <button type="submit" className="btn btn--primary search-row__submit">
          검색
        </button>
      </form>

      <button type="button" className="gps-btn" onClick={onGps} disabled={gpsLoading}>
        <span aria-hidden="true">📍</span>
        {gpsLoading ? '내 위치 확인 중…' : '현재 위치로 찾기'}
      </button>

      {showSuggest ? (
        <ul className="suggest" role="listbox" aria-label="동네 자동완성">
          {suggestions.map((area) => (
            <li key={`${area.region}-${area.name}`}>
              <button
                type="button"
                className="suggest__item"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setFocused(false);
                  onPickSuggestion(area);
                }}
              >
                <span className="suggest__name">{area.name}</span>
                <span className="suggest__tag">{area.region}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {gpsMessage ? (
        <p className="gps-msg" role="status">
          {gpsMessage}
        </p>
      ) : null}
    </div>
  );
}
