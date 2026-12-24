import React, { useCallback, useEffect, useMemo, useState } from 'react';
import SearchBar from './components/SearchBar.jsx';
import Chips from './components/Chips.jsx';
import PlaceCard from './components/PlaceCard.jsx';
import AcademyCard from './components/AcademyCard.jsx';
import DetailSheet from './components/DetailSheet.jsx';
import {
  DEFAULT_AREA,
  DEFAULT_AREA_CHIPS,
  getAreaByName,
  searchAreas,
  isChoseongOnly,
} from './data/areas.js';
import { fetchPlaces, fetchAcademies } from './lib/api.js';
import {
  DESSERT_TYPES,
  ACADEMY_SUBJECTS,
  ACADEMY_LEVELS,
  classifyDessert,
  matchesAcademySubject,
  matchesAcademyLevel,
  matchesAcademyKeyword,
  sortPlaces,
  sortAcademies,
} from './lib/filters.js';

const TABS = [
  { key: 'food', label: '맛집', emoji: '🍽️' },
  { key: 'cafe', label: '디저트 · 카페', emoji: '☕' },
  { key: 'academy', label: '학원', emoji: '🎓' },
];

const PLACE_SORTS = [
  { key: 'distance', label: '가까운순' },
  { key: 'name', label: '이름순' },
];

const ACADEMY_SORTS = [
  { key: 'name', label: '이름순' },
  { key: 'capacity', label: '정원 많은순' },
  { key: 'tuition', label: '수강료 공개 우선' },
];

const PLACEHOLDERS = {
  food: '동네·역 또는 초성 (예: ㅅㅅ, 성수동)',
  cafe: '동네·역 또는 초성 (예: ㄱㄴ, 강남역)',
  academy: '동네(구) 또는 학원명 (예: ㄷㅊ, 대치동)',
};

const EMPTY_RESULTS = { items: [], demo: false, notice: '', fallbackReason: '', meta: null };
const BOOKMARK_KEY = 'local-finder-bookmarks-v1';

function loadBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function initialQueries() {
  return {
    food: { area: DEFAULT_AREA.food, text: '', coords: null },
    cafe: { area: DEFAULT_AREA.cafe, text: '', coords: null },
    academy: { area: DEFAULT_AREA.academy, text: '', coords: null },
  };
}

export default function App() {
  const [tab, setTab] = useState('food');
  const [queries, setQueries] = useState(initialQueries);
  const [inputs, setInputs] = useState({ ...DEFAULT_AREA });
  const [results, setResults] = useState(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [guideMsg, setGuideMsg] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const [dessertFilter, setDessertFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [sorts, setSorts] = useState({ food: 'distance', cafe: 'distance', academy: 'name' });
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const [bookmarks, setBookmarks] = useState(loadBookmarks);
  const [selected, setSelected] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState('');

  const isAcademy = tab === 'academy';
  const q = queries[tab];
  const input = inputs[tab];
  const placeKind = isAcademy ? 'academy' : 'place';

  // ── 초성 자동완성 ──
  const suggestions = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return [];
    if (q.area && trimmed === q.area) return [];
    return searchAreas(trimmed, { academyOnly: isAcademy, limit: 8 });
  }, [input, q.area, isAcademy]);

  // ── 데이터 불러오기 ──
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      setGuideMsg('');
      try {
        if (tab === 'academy') {
          const areaObj = q.area ? getAreaByName(q.area) : null;
          if (!areaObj || !areaObj.hasAcademy) {
            if (!cancelled) {
              setResults(EMPTY_RESULTS);
              setGuideMsg('학원은 구/시 단위 동네로 찾아요. 위 동네 칩(대치동 · 목동 · 중계동 등)이나 자동완성에서 골라 주세요.');
            }
            return;
          }
          const payload = await fetchAcademies({
            area: areaObj.name,
            sido: areaObj.sido,
            district: areaObj.district,
            kw: q.text,
            signal: controller.signal,
          });
          if (!cancelled) setResults({ ...EMPTY_RESULTS, ...payload });
        } else {
          const qParam = q.area || q.text;
          if (!qParam && !q.coords) {
            if (!cancelled) {
              setResults(EMPTY_RESULTS);
              setGuideMsg('동네 이름을 검색하거나 현재 위치 버튼을 눌러 주세요.');
            }
            return;
          }
          const payload = await fetchPlaces({
            type: tab,
            q: qParam,
            kw: q.area ? q.text : '',
            lat: q.coords?.lat ?? null,
            lng: q.coords?.lng ?? null,
            signal: controller.signal,
          });
          if (!cancelled) setResults({ ...EMPTY_RESULTS, ...payload });
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        if (!cancelled) {
          setResults(EMPTY_RESULTS);
          setError(err?.message || '정보를 불러오지 못했어요.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [tab, q.area, q.text, q.coords?.lat, q.coords?.lng, reloadTick]);

  // ── 필터·정렬 적용 ──
  const visible = useMemo(() => {
    let items = Array.isArray(results.items) ? results.items : [];
    if (tab === 'cafe' && dessertFilter !== 'all') {
      items = items.filter((item) => classifyDessert(item) === dessertFilter);
    }
    if (isAcademy) {
      items = items.filter(
        (item) =>
          matchesAcademySubject(item, subjectFilter) &&
          matchesAcademyLevel(item, levelFilter) &&
          matchesAcademyKeyword(item, q.text)
      );
    }
    if (onlyBookmarked) {
      items = items.filter((item) => bookmarks[item.id] && bookmarks[item.id].kind === placeKind);
    }
    return isAcademy ? sortAcademies(items, sorts.academy) : sortPlaces(items, sorts[tab]);
  }, [results.items, tab, dessertFilter, isAcademy, subjectFilter, levelFilter, q.text, onlyBookmarked, bookmarks, placeKind, sorts]);

  const setTabQuery = useCallback(
    (targetTab, updater) => {
      setQueries((prev) => ({
        ...prev,
        [targetTab]: typeof updater === 'function' ? updater(prev[targetTab]) : updater,
      }));
    },
    []
  );

  const setTabInput = useCallback((targetTab, value) => {
    setInputs((prev) => ({ ...prev, [targetTab]: value }));
  }, []);

  const pickArea = useCallback(
    (area) => {
      setTabQuery(tab, { area: area.name, text: '', coords: null });
      setTabInput(tab, area.name);
      setGpsMessage('');
      setOnlyBookmarked(false);
    },
    [tab, setTabQuery, setTabInput]
  );

  const handleChangeInput = useCallback(
    (value) => {
      setTabInput(tab, value);
    },
    [tab, setTabInput]
  );

  const handleSubmit = useCallback(
    (rawValue) => {
      const raw = String(rawValue || '').trim();
      setGpsMessage('');
      if (!raw) {
        pickArea(getAreaByName(DEFAULT_AREA[tab]) || { name: DEFAULT_AREA[tab] });
        return;
      }
      const matches = searchAreas(raw, { academyOnly: isAcademy, limit: 6 });
      const exact = matches.find((a) => a.name === raw || a.label === raw || a.name.replace(/\s+/g, '') === raw.replace(/\s+/g, ''));
      if (exact) {
        pickArea(exact);
        return;
      }
      if (isChoseongOnly(raw) && matches.length > 0) {
        pickArea(matches[0]);
        return;
      }
      if (isAcademy) {
        // 학원 탭: 지금 고른 동네(구) 안에서 학원명·과정 검색어로 필터
        setTabQuery(tab, (prev) => ({ ...prev, text: raw, coords: null }));
        setTabInput(tab, raw);
        return;
      }
      // 맛집·카페: 동네가 아닌 자유 검색어는 카카오 키워드 검색으로
      setTabQuery(tab, { area: '', text: raw, coords: null });
      setTabInput(tab, raw);
    },
    [tab, isAcademy, pickArea, setTabQuery, setTabInput]
  );

  const handleGps = useCallback(() => {
    setGpsMessage('');
    if (isAcademy) {
      setGpsMessage('학원 탭은 현재 위치 대신 동네(구) 기준으로 찾아요. 위 동네 칩에서 골라 주세요.');
      return;
    }
    if (!navigator.geolocation) {
      setGpsMessage('이 브라우저에서는 위치 기능을 사용할 수 없어요. 동네를 검색해 주세요.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setTabQuery(tab, { area: '', text: '', coords });
        setTabInput(tab, '내 위치');
        setOnlyBookmarked(false);
      },
      (err) => {
        setGpsLoading(false);
        const messages = {
          1: '위치 권한이 거부됐어요. 브라우저 설정에서 위치를 허용해 주세요.',
          2: '위치 신호를 잡지 못했어요. 잠시 후 다시 시도하거나 동네를 검색해 주세요.',
          3: '위치 확인 시간이 초과됐어요. 다시 시도해 주세요.',
        };
        setGpsMessage(messages[err.code] || '현재 위치를 확인하지 못했어요.');
      },
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 15000 }
    );
  }, [isAcademy, tab, setTabQuery, setTabInput]);

  const toggleBookmark = useCallback(
    (item, kind) => {
      setBookmarks((prev) => {
        const next = { ...prev };
        if (next[item.id]) {
          delete next[item.id];
        } else {
          next[item.id] = { kind: kind || placeKind, item, savedAt: Date.now() };
        }
        try {
          localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
        } catch {
          // 저장 공간이 막혀 있어도 이번 세션 동안은 유지
        }
        return next;
      });
    },
    [placeKind]
  );

  const handleTabChange = (key) => {
    setTab(key);
    setOnlyBookmarked(false);
    setGpsMessage('');
    setSelected(null);
  };

  const areaChips = DEFAULT_AREA_CHIPS[tab] || [];
  const activeAreaObj = q.area ? getAreaByName(q.area) : null;
  const currentLabel = q.coords
    ? '📍 내 위치 (GPS)'
    : activeAreaObj
      ? `📍 ${activeAreaObj.label}${isAcademy && activeAreaObj.district ? ` · ${activeAreaObj.district}` : ''}`
      : q.text
        ? `🔎 ${q.text}`
        : '기준 없음';

  const tabNotice = isAcademy
    ? '교육청 공시(나이스) 기준 학원·교습소 정보예요. 수강료는 공개한 곳만 표시돼요.'
    : tab === 'cafe'
      ? '세부 유형은 카테고리·이름으로 자동 분류한 참고값이에요. 별점·개별 메뉴 가격은 카카오 로컬 API가 제공하지 않아요.'
      : '별점·개별 메뉴 가격은 카카오 로컬 API가 제공하지 않아요. 카카오맵·네이버 지도에서 실제 정보를 확인해 보세요.';

  const sortOptions = isAcademy ? ACADEMY_SORTS : PLACE_SORTS;
  const currentSort = sorts[tab];

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true">
              🧭
            </span>
            <div>
              <h1 className="brand__title">내 주변 통합 찾기</h1>
              <p className="brand__sub">맛집 · 디저트/카페 · 학원을 한 번에</p>
            </div>
          </div>
        </div>
      </header>

      <nav className="tabs" role="tablist" aria-label="찾기 분류">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`tab${tab === t.key ? ' tab--active' : ''}`}
            onClick={() => handleTabChange(t.key)}
          >
            <span className="tab__emoji" aria-hidden="true">
              {t.emoji}
            </span>
            {t.label}
          </button>
        ))}
      </nav>

      <main className="main">
        <section className="panel">
          <SearchBar
            value={input}
            onChange={handleChangeInput}
            onSubmit={handleSubmit}
            suggestions={suggestions}
            onPickSuggestion={(area) => {
              pickArea(area);
            }}
            placeholder={PLACEHOLDERS[tab]}
            onGps={handleGps}
            gpsLoading={gpsLoading}
            gpsMessage={gpsMessage}
          />

          <div className="area-chips">
            {areaChips.map((name) => {
              const areaObj = getAreaByName(name);
              const active = q.area === name && !q.text && !q.coords;
              return (
                <button
                  key={name}
                  type="button"
                  className={`pose-chip${active ? ' pose-chip--active' : ''}`}
                  onClick={() => pickArea(areaObj || { name })}
                >
                  {name}
                </button>
              );
            })}
          </div>

          <p className="current-area" aria-live="polite">
            <span>{currentLabel}</span>
            {q.text && q.area ? <span className="current-area__kw">검색어: {q.text}</span> : null}
          </p>
        </section>

        {results.demo ? (
          <div className="banner banner--demo" role="status">
            <strong>데모 데이터</strong>
            <span>{results.notice || '지금은 데모 샘플 데이터로 보여드려요. 실제 정보가 아니에요.'}</span>
            {results.fallbackReason ? (
              <span className="banner__detail">API 안내: {results.fallbackReason}</span>
            ) : null}
          </div>
        ) : null}

        <section className="filters" aria-label="필터와 정렬">
          {tab === 'cafe' ? (
            <div className="filter-group">
              <span className="filter-group__label">종류</span>
              <Chips options={DESSERT_TYPES} value={dessertFilter} onChange={setDessertFilter} ariaLabel="디저트 종류" />
            </div>
          ) : null}

          {isAcademy ? (
            <>
              <div className="filter-group">
                <span className="filter-group__label">과목</span>
                <Chips options={ACADEMY_SUBJECTS} value={subjectFilter} onChange={setSubjectFilter} ariaLabel="학원 과목" />
              </div>
              <div className="filter-group">
                <span className="filter-group__label">대상</span>
                <Chips options={ACADEMY_LEVELS} value={levelFilter} onChange={setLevelFilter} ariaLabel="학원 대상" />
              </div>
            </>
          ) : null}

          <div className="filter-group filter-group--row">
            <span className="filter-group__label">정렬</span>
            <div className="sort-row">
              <Chips
                options={sortOptions}
                value={currentSort}
                onChange={(key) => setSorts((prev) => ({ ...prev, [tab]: key }))}
                ariaLabel="정렬"
              />
              <button
                type="button"
                className={`chip chip--heart${onlyBookmarked ? ' chip--active' : ''}`}
                aria-pressed={onlyBookmarked}
                onClick={() => setOnlyBookmarked((v) => !v)}
              >
                ♥ 찜만
              </button>
            </div>
          </div>
        </section>

        <section className="results" aria-live="polite" aria-busy={loading}>
          <div className="results__head">
            <p className="results__count">
              {loading ? '찾는 중…' : guideMsg ? '안내' : `${visible.length}곳`}
              {!loading && !guideMsg && results.meta?.totalCount > visible.length ? (
                <span className="results__total"> / 전체 {results.meta.totalCount.toLocaleString('ko-KR')}곳 중</span>
              ) : null}
            </p>
            {results.demo && !loading ? <span className="pill pill--demo">데모</span> : null}
          </div>

          {!loading && !guideMsg && !error ? <p className="results__notice">{tabNotice}</p> : null}

          {loading ? (
            <ul className="skeleton-list" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="skeleton-card">
                  <div className="skeleton skeleton--title" />
                  <div className="skeleton skeleton--line" />
                  <div className="skeleton skeleton--short" />
                </li>
              ))}
            </ul>
          ) : null}

          {!loading && guideMsg ? (
            <div className="state-box">
              <p>{guideMsg}</p>
            </div>
          ) : null}

          {!loading && error ? (
            <div className="state-box state-box--error">
              <p>{error}</p>
              <button type="button" className="btn btn--primary" onClick={() => setReloadTick((v) => v + 1)}>
                다시 시도
              </button>
            </div>
          ) : null}

          {!loading && !error && !guideMsg && visible.length === 0 ? (
            <div className="state-box">
              <p>
                {onlyBookmarked
                  ? '아직 찜한 곳이 없어요. 카드의 ♡를 눌러 저장해 보세요.'
                  : tab === 'cafe' && dessertFilter !== 'all'
                    ? '이 종류로 분류된 곳이 없어요. 다른 종류 칩이나 "전체"를 눌러 보세요.'
                    : isAcademy && (subjectFilter !== 'all' || levelFilter !== 'all' || q.text)
                      ? '조건에 맞는 학원이 없어요. 필터를 "전체"로 바꾸거나 검색어를 지워 보세요.'
                      : '검색 결과가 없어요. 다른 동네나 검색어로 찾아보세요.'}
              </p>
            </div>
          ) : null}

          {!loading && !error && !guideMsg && visible.length > 0 ? (
            <ul className="card-list">
              {visible.map((item) =>
                isAcademy ? (
                  <li key={item.id}>
                    <AcademyCard
                      item={item}
                      bookmarked={Boolean(bookmarks[item.id])}
                      onToggleBookmark={(it) => toggleBookmark(it, 'academy')}
                      onOpen={(it) => setSelected({ item: it, kind: 'academy' })}
                    />
                  </li>
                ) : (
                  <li key={item.id}>
                    <PlaceCard
                      item={item}
                      isCafe={tab === 'cafe'}
                      bookmarked={Boolean(bookmarks[item.id])}
                      onToggleBookmark={(it) => toggleBookmark(it, 'place')}
                      onOpen={(it) => setSelected({ item: it, kind: 'place' })}
                    />
                  </li>
                )
              )}
            </ul>
          ) : null}
        </section>
      </main>

      <footer className="footer">
        <p>내 주변 통합 찾기 · v0.1 MVP</p>
      </footer>

      {selected ? (
        <DetailSheet
          item={selected.item}
          kind={selected.kind}
          bookmarked={Boolean(bookmarks[selected.item.id])}
          onToggleBookmark={(it, kind) => toggleBookmark(it, kind || selected.kind)}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  );
}
