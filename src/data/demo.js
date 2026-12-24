/**
 * 데모(샘플) 데이터.
 * API 키가 아직 없을 때 UI를 바로 써 볼 수 있도록 넣어 둔 "가상의 샘플"이다.
 * 실제 가게·학원 정보가 아니며, 이름에도 (데모)가 붙고 화면 상단에 데모 배너가 뜬다.
 * 실제 키를 넣으면 이 데이터는 전혀 쓰이지 않는다.
 */

export const DEMO_DISCLAIMER =
  '지금은 API 키가 없어 데모 샘플 데이터로 보여드려요. 실제 가게·학원 정보가 아닙니다.';

export const DEMO_PLACES = [
  // ── 맛집 (FD6) ──
  {
    id: 'demo-food-1', source: 'demo', type: 'food', area: '성수동',
    name: '성수 국밥집 (데모)', category: '음식점 > 한식 > 국밥', categoryGroup: '음식점',
    phone: '', address: '서울 성동구 성수동 (데모 주소)', roadAddress: '서울 성동구 성수동 (데모 주소)',
    lat: 37.5445, lng: 127.0559, placeUrl: '',
  },
  {
    id: 'demo-food-2', source: 'demo', type: 'food', area: '성수동',
    name: '연무장길 파스타 (데모)', category: '음식점 > 양식 > 이탈리안', categoryGroup: '음식점',
    phone: '', address: '서울 성동구 연무장길 (데모 주소)', roadAddress: '서울 성동구 연무장길 (데모 주소)',
    lat: 37.5428, lng: 127.0581, placeUrl: '',
  },
  {
    id: 'demo-food-3', source: 'demo', type: 'food', area: '강남역',
    name: '강남역 삼겹살 (데모)', category: '음식점 > 한식 > 육류,고기', categoryGroup: '음식점',
    phone: '', address: '서울 강남구 강남대로 (데모 주소)', roadAddress: '서울 강남구 강남대로 (데모 주소)',
    lat: 37.4979, lng: 127.0276, placeUrl: '',
  },
  {
    id: 'demo-food-4', source: 'demo', type: 'food', area: '강남역',
    name: '역삼 초밥 (데모)', category: '음식점 > 일식 > 초밥,롤', categoryGroup: '음식점',
    phone: '', address: '서울 강남구 역삼동 (데모 주소)', roadAddress: '서울 강남구 역삼동 (데모 주소)',
    lat: 37.5006, lng: 127.0364, placeUrl: '',
  },
  {
    id: 'demo-food-5', source: 'demo', type: 'food', area: '홍대입구역',
    name: '홍대 떡볶이 (데모)', category: '음식점 > 한식 > 분식', categoryGroup: '음식점',
    phone: '', address: '서울 마포구 양화로 (데모 주소)', roadAddress: '서울 마포구 양화로 (데모 주소)',
    lat: 37.5572, lng: 126.9245, placeUrl: '',
  },
  {
    id: 'demo-food-6', source: 'demo', type: 'food', area: '홍대입구역',
    name: '합정 라멘 (데모)', category: '음식점 > 일식 > 라멘', categoryGroup: '음식점',
    phone: '', address: '서울 마포구 합정동 (데모 주소)', roadAddress: '서울 마포구 합정동 (데모 주소)',
    lat: 37.5495, lng: 126.9140, placeUrl: '',
  },
  {
    id: 'demo-food-7', source: 'demo', type: 'food', area: '명동',
    name: '명동 칼국수 (데모)', category: '음식점 > 한식 > 국수', categoryGroup: '음식점',
    phone: '', address: '서울 중구 명동길 (데모 주소)', roadAddress: '서울 중구 명동길 (데모 주소)',
    lat: 37.5636, lng: 126.9830, placeUrl: '',
  },
  {
    id: 'demo-food-8', source: 'demo', type: 'food', area: '여의도',
    name: '여의도 한정식 (데모)', category: '음식점 > 한식 > 한정식', categoryGroup: '음식점',
    phone: '', address: '서울 영등포구 여의대로 (데모 주소)', roadAddress: '서울 영등포구 여의대로 (데모 주소)',
    lat: 37.5219, lng: 126.9245, placeUrl: '',
  },
  {
    id: 'demo-food-9', source: 'demo', type: 'food', area: '연남동',
    name: '연남동 태국음식 (데모)', category: '음식점 > 아시아 > 태국음식', categoryGroup: '음식점',
    phone: '', address: '서울 마포구 동교로 (데모 주소)', roadAddress: '서울 마포구 동교로 (데모 주소)',
    lat: 37.5623, lng: 126.9252, placeUrl: '',
  },
  {
    id: 'demo-food-10', source: 'demo', type: 'food', area: '한남동',
    name: '한남동 버거 (데모)', category: '음식점 > 양식 > 햄버거', categoryGroup: '음식점',
    phone: '', address: '서울 용산구 이태원로 (데모 주소)', roadAddress: '서울 용산구 이태원로 (데모 주소)',
    lat: 37.5340, lng: 127.0012, placeUrl: '',
  },
  {
    id: 'demo-food-11', source: 'demo', type: 'food', area: '잠실역',
    name: '잠실 냉면 (데모)', category: '음식점 > 한식 > 냉면', categoryGroup: '음식점',
    phone: '', address: '서울 송파구 올림픽로 (데모 주소)', roadAddress: '서울 송파구 올림픽로 (데모 주소)',
    lat: 37.5133, lng: 127.1001, placeUrl: '',
  },
  {
    id: 'demo-food-12', source: 'demo', type: 'food', area: '분당 정자동',
    name: '정자동 돈까스 (데모)', category: '음식점 > 일식 > 돈까스', categoryGroup: '음식점',
    phone: '', address: '경기 성남시 분당구 정자동 (데모 주소)', roadAddress: '경기 성남시 분당구 정자동 (데모 주소)',
    lat: 37.3660, lng: 127.1080, placeUrl: '',
  },

  // ── 디저트 · 카페 (CE7) — dessertType은 데모용 자동 분류 힌트 ──
  {
    id: 'demo-cafe-1', source: 'demo', type: 'cafe', area: '성수동', dessertType: 'coffee',
    name: '성수 로스터리 (데모)', category: '음식점 > 카페 > 커피전문점', categoryGroup: '카페',
    phone: '', address: '서울 성동구 성수이로 (데모 주소)', roadAddress: '서울 성동구 성수이로 (데모 주소)',
    lat: 37.5432, lng: 127.0561, placeUrl: '',
  },
  {
    id: 'demo-cafe-2', source: 'demo', type: 'cafe', area: '성수동', dessertType: 'bakery',
    name: '성수 베이커리 (데모)', category: '음식점 > 간식 > 제과,베이커리', categoryGroup: '카페',
    phone: '', address: '서울 성동구 성수동 (데모 주소)', roadAddress: '서울 성동구 성수동 (데모 주소)',
    lat: 37.5410, lng: 127.0540, placeUrl: '',
  },
  {
    id: 'demo-cafe-3', source: 'demo', type: 'cafe', area: '성수동', dessertType: 'cake',
    name: '성수 케이크샵 (데모)', category: '음식점 > 간식 > 디저트 > 케이크', categoryGroup: '카페',
    phone: '', address: '서울 성동구 뚝섬로 (데모 주소)', roadAddress: '서울 성동구 뚝섬로 (데모 주소)',
    lat: 37.5450, lng: 127.0512, placeUrl: '',
  },
  {
    id: 'demo-cafe-4', source: 'demo', type: 'cafe', area: '성수동', dessertType: 'cookie',
    name: '성수 구움과자집 (데모)', category: '음식점 > 간식 > 디저트 > 구움과자', categoryGroup: '카페',
    phone: '', address: '서울 성동구 연무장길 (데모 주소)', roadAddress: '서울 성동구 연무장길 (데모 주소)',
    lat: 37.5438, lng: 127.0597, placeUrl: '',
  },
  {
    id: 'demo-cafe-5', source: 'demo', type: 'cafe', area: '연남동', dessertType: 'coffee',
    name: '연남 감성카페 (데모)', category: '음식점 > 카페 > 테마카페', categoryGroup: '카페',
    phone: '', address: '서울 마포구 성미산로 (데모 주소)', roadAddress: '서울 마포구 성미산로 (데모 주소)',
    lat: 37.5600, lng: 126.9270, placeUrl: '',
  },
  {
    id: 'demo-cafe-6', source: 'demo', type: 'cafe', area: '연남동', dessertType: 'bingsu',
    name: '연남 젤라또 (데모)', category: '음식점 > 간식 > 디저트 > 아이스크림', categoryGroup: '카페',
    phone: '', address: '서울 마포구 동교로 (데모 주소)', roadAddress: '서울 마포구 동교로 (데모 주소)',
    lat: 37.5612, lng: 126.9238, placeUrl: '',
  },
  {
    id: 'demo-cafe-7', source: 'demo', type: 'cafe', area: '강남역', dessertType: 'cake',
    name: '강남 디저트카페 (데모)', category: '음식점 > 간식 > 디저트 > 케이크', categoryGroup: '카페',
    phone: '', address: '서울 강남구 테헤란로 (데모 주소)', roadAddress: '서울 강남구 테헤란로 (데모 주소)',
    lat: 37.4985, lng: 127.0285, placeUrl: '',
  },
  {
    id: 'demo-cafe-8', source: 'demo', type: 'cafe', area: '강남역', dessertType: 'bingsu',
    name: '강남 빙수집 (데모)', category: '음식점 > 간식 > 디저트 > 빙수', categoryGroup: '카페',
    phone: '', address: '서울 강남구 강남대로 (데모 주소)', roadAddress: '서울 강남구 강남대로 (데모 주소)',
    lat: 37.4965, lng: 127.0250, placeUrl: '',
  },
  {
    id: 'demo-cafe-9', source: 'demo', type: 'cafe', area: '한남동', dessertType: 'bakery',
    name: '한남 브런치베이커리 (데모)', category: '음식점 > 간식 > 제과,베이커리', categoryGroup: '카페',
    phone: '', address: '서울 용산구 한남대로 (데모 주소)', roadAddress: '서울 용산구 한남대로 (데모 주소)',
    lat: 37.5352, lng: 127.0050, placeUrl: '',
  },
  {
    id: 'demo-cafe-10', source: 'demo', type: 'cafe', area: '한남동', dessertType: 'cookie',
    name: '한남 쿠키공방 (데모)', category: '음식점 > 간식 > 디저트 > 쿠키', categoryGroup: '카페',
    phone: '', address: '서울 용산구 대사관로 (데모 주소)', roadAddress: '서울 용산구 대사관로 (데모 주소)',
    lat: 37.5330, lng: 127.0028, placeUrl: '',
  },
  {
    id: 'demo-cafe-11', source: 'demo', type: 'cafe', area: '홍대입구역', dessertType: 'coffee',
    name: '홍대 커피숍 (데모)', category: '음식점 > 카페 > 커피전문점', categoryGroup: '카페',
    phone: '', address: '서울 마포구 양화로 (데모 주소)', roadAddress: '서울 마포구 양화로 (데모 주소)',
    lat: 37.5555, lng: 126.9230, placeUrl: '',
  },
  {
    id: 'demo-cafe-12', source: 'demo', type: 'cafe', area: '홍대입구역', dessertType: 'bakery',
    name: '홍대 베이글집 (데모)', category: '음식점 > 간식 > 제과,베이커리 > 베이글', categoryGroup: '카페',
    phone: '', address: '서울 마포구 홍익로 (데모 주소)', roadAddress: '서울 마포구 홍익로 (데모 주소)',
    lat: 37.5540, lng: 126.9210, placeUrl: '',
  },
  {
    id: 'demo-cafe-13', source: 'demo', type: 'cafe', area: '명동', dessertType: 'cake',
    name: '명동 디저트카페 (데모)', category: '음식점 > 간식 > 디저트', categoryGroup: '카페',
    phone: '', address: '서울 중구 명동길 (데모 주소)', roadAddress: '서울 중구 명동길 (데모 주소)',
    lat: 37.5625, lng: 126.9845, placeUrl: '',
  },
  {
    id: 'demo-cafe-14', source: 'demo', type: 'cafe', area: '명동', dessertType: 'coffee',
    name: '명동 전통찻집 (데모)', category: '음식점 > 카페 > 전통찻집', categoryGroup: '카페',
    phone: '', address: '서울 중구 을지로 (데모 주소)', roadAddress: '서울 중구 을지로 (데모 주소)',
    lat: 37.5640, lng: 126.9860, placeUrl: '',
  },
];

export const DEMO_ACADEMIES = [
  {
    id: 'demo-aca-1', source: 'demo', area: '대치동',
    name: '대치 수학학원 (데모)', kind: '학원', sidoName: '서울특별시교육청', district: '강남구',
    realm: '입시.검정 및 보습', series: '보통교과', courseList: '초등 수학, 중등 수학', course: '보습',
    tuitionPublic: true, tuitionText: '초등 수학:180000, 중등 수학:250000',
    capacity: 120, capacityInstant: 20, address: '서울 강남구 대치동 (데모 주소)', phone: '02-000-0001',
    openedAt: '20120301', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-2', source: 'demo', area: '대치동',
    name: '대치 영어학원 (데모)', kind: '학원', sidoName: '서울특별시교육청', district: '강남구',
    realm: '입시.검정 및 보습', series: '외국어', courseList: '초등 영어, 중등 영어, 고등 영어', course: '영어',
    tuitionPublic: true, tuitionText: '초등 영어:200000, 중등 영어:280000, 고등 영어:320000',
    capacity: 90, capacityInstant: 15, address: '서울 강남구 대치동 (데모 주소)', phone: '02-000-0002',
    openedAt: '20150601', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-3', source: 'demo', area: '대치동',
    name: '대치 국어논술 (데모)', kind: '교습소', sidoName: '서울특별시교육청', district: '강남구',
    realm: '입시.검정 및 보습', series: '보통교과', courseList: '고등 국어', course: '논술',
    tuitionPublic: true, tuitionText: '고등 국어:300000',
    capacity: 30, capacityInstant: 8, address: '서울 강남구 대치동 (데모 주소)', phone: '02-000-0003',
    openedAt: '20180301', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-4', source: 'demo', area: '대치동',
    name: '대치 과학교습소 (데모)', kind: '교습소', sidoName: '서울특별시교육청', district: '강남구',
    realm: '입시.검정 및 보습', series: '보통교과', courseList: '중등 과학', course: '과학',
    tuitionPublic: false, tuitionText: '',
    capacity: 25, capacityInstant: 6, address: '서울 강남구 대치동 (데모 주소)', phone: '02-000-0004',
    openedAt: '20200102', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-5', source: 'demo', area: '목동',
    name: '목동 수학학원 (데모)', kind: '학원', sidoName: '서울특별시교육청', district: '양천구',
    realm: '입시.검정 및 보습', series: '보통교과', courseList: '중등 수학, 고등 수학', course: '보습',
    tuitionPublic: true, tuitionText: '중등 수학:220000, 고등 수학:300000',
    capacity: 150, capacityInstant: 25, address: '서울 양천구 목동동로 (데모 주소)', phone: '02-000-0005',
    openedAt: '20100401', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-6', source: 'demo', area: '목동',
    name: '목동 영어학원 (데모)', kind: '학원', sidoName: '서울특별시교육청', district: '양천구',
    realm: '입시.검정 및 보습', series: '외국어', courseList: '초등 영어, 중등 영어', course: '영어',
    tuitionPublic: true, tuitionText: '초등 영어:190000, 중등 영어:260000',
    capacity: 100, capacityInstant: 18, address: '서울 양천구 목동중앙로 (데모 주소)', phone: '02-000-0006',
    openedAt: '20160901', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-7', source: 'demo', area: '목동',
    name: '목동 미술학원 (데모)', kind: '학원', sidoName: '서울특별시교육청', district: '양천구',
    realm: '예능(대)', series: '예능(중)', courseList: '드로잉, 수채화', course: '미술',
    tuitionPublic: true, tuitionText: '드로잉:150000, 수채화:160000',
    capacity: 60, capacityInstant: 10, address: '서울 양천구 목동서로 (데모 주소)', phone: '02-000-0007',
    openedAt: '20170301', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-8', source: 'demo', area: '목동',
    name: '목동 태권도 (데모)', kind: '학원', sidoName: '서울특별시교육청', district: '양천구',
    realm: '체육(대)', series: '체육(중)', courseList: '태권도', course: '체육',
    tuitionPublic: false, tuitionText: '',
    capacity: 80, capacityInstant: 20, address: '서울 양천구 목동로 (데모 주소)', phone: '02-000-0008',
    openedAt: '20120501', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-9', source: 'demo', area: '중계동',
    name: '중계 수학학원 (데모)', kind: '학원', sidoName: '서울특별시교육청', district: '노원구',
    realm: '입시.검정 및 보습', series: '보통교과', courseList: '초등 수학, 중등 수학, 고등 수학', course: '보습',
    tuitionPublic: true, tuitionText: '초등 수학:170000, 중등 수학:240000, 고등 수학:290000',
    capacity: 130, capacityInstant: 22, address: '서울 노원구 중계로 (데모 주소)', phone: '02-000-0009',
    openedAt: '20110201', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-10', source: 'demo', area: '중계동',
    name: '중계 코딩학원 (데모)', kind: '학원', sidoName: '서울특별시교육청', district: '노원구',
    realm: '기술(대)', series: '기술(중)', courseList: '초등 코딩, 중등 코딩', course: '코딩',
    tuitionPublic: true, tuitionText: '초등 코딩:160000, 중등 코딩:210000',
    capacity: 45, capacityInstant: 10, address: '서울 노원구 노원로 (데모 주소)', phone: '02-000-0010',
    openedAt: '20190301', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-11', source: 'demo', area: '분당 정자동',
    name: '정자 수학학원 (데모)', kind: '학원', sidoName: '경기도교육청', district: '성남시 분당구',
    realm: '입시.검정 및 보습', series: '보통교과', courseList: '중등 수학, 고등 수학', course: '보습',
    tuitionPublic: true, tuitionText: '중등 수학:230000, 고등 수학:310000',
    capacity: 110, capacityInstant: 20, address: '경기 성남시 분당구 정자동 (데모 주소)', phone: '031-000-0011',
    openedAt: '20140401', status: '개원', loadDate: '20260101',
  },
  {
    id: 'demo-aca-12', source: 'demo', area: '분당 정자동',
    name: '정자 피아노학원 (데모)', kind: '학원', sidoName: '경기도교육청', district: '성남시 분당구',
    realm: '예능(대)', series: '예능(중)', courseList: '피아노', course: '음악',
    tuitionPublic: false, tuitionText: '',
    capacity: 50, capacityInstant: 12, address: '경기 성남시 분당구 정자일로 (데모 주소)', phone: '031-000-0012',
    openedAt: '20180101', status: '개원', loadDate: '20260101',
  },
];

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/** 두 좌표의 직선거리(m) */
export function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

/** 데모 장소 목록 반환 (동네 이름 또는 좌표 기준) */
export function getDemoPlaces({ type = 'food', area = '', kw = '', lat = null, lng = null } = {}) {
  let items = DEMO_PLACES.filter((p) => p.type === type);
  if (area) {
    const byArea = items.filter((p) => p.area === area);
    if (byArea.length) items = byArea;
  }
  const q = String(kw || '').replace(/\s+/g, '').toLowerCase();
  if (q) {
    items = items.filter((p) =>
      [p.name, p.category, p.address].join(' ').replace(/\s+/g, '').toLowerCase().includes(q)
    );
  }
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
  return items.map((p) => ({
    ...p,
    distance: hasCoords ? haversineMeters(lat, lng, p.lat, p.lng) : null,
  }));
}

/** 데모 학원 목록 반환 (동네 이름/시군구 기준, 이름 키워드 필터) */
export function getDemoAcademies({ area = '', district = '', kw = '' } = {}) {
  let items = DEMO_ACADEMIES;
  if (area) {
    const byArea = items.filter((a) => a.area === area);
    if (byArea.length) items = byArea;
  } else if (district) {
    const byDistrict = items.filter((a) => a.district === district);
    if (byDistrict.length) items = byDistrict;
  }
  if (kw) {
    const q = String(kw).replace(/\s+/g, '').toLowerCase();
    items = items.filter((a) =>
      [a.name, a.courseList, a.course, a.realm].join(' ').replace(/\s+/g, '').toLowerCase().includes(q)
    );
  }
  return items;
}
