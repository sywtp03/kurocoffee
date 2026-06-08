/* ───────────────────────────────────────────
   KURO COFFEE — Store Finder  |  app.js
   Vanilla JS + Naver Maps API v3
─────────────────────────────────────────── */

/* ── 가상 매장 데이터 ────────────────────── */
const STORES = [
  {
    id: 1,
    name: 'KURO COFFEE 강남점',
    type: '플래그십',
    address: '서울특별시 강남구 테헤란로 152',
    lat: 37.5001,
    lng: 127.0366,
    hours: '08:00 – 22:00',
    tel: '02-555-1001',
  },
  {
    id: 2,
    name: 'KURO COFFEE 홍대점',
    type: '일반',
    address: '서울특별시 마포구 어울마당로 65',
    lat: 37.5566,
    lng: 126.9236,
    hours: '09:00 – 23:00',
    tel: '02-333-2002',
  },
  {
    id: 3,
    name: 'KURO COFFEE 성수점',
    type: '로스터리',
    address: '서울특별시 성동구 성수일로 77',
    lat: 37.5446,
    lng: 127.0558,
    hours: '09:00 – 21:00',
    tel: '02-464-3003',
  },
  {
    id: 4,
    name: 'KURO COFFEE 이태원점',
    type: '일반',
    address: '서울특별시 용산구 이태원로 177',
    lat: 37.5345,
    lng: 126.9943,
    hours: '10:00 – 23:00',
    tel: '02-749-4004',
  },
  {
    id: 5,
    name: 'KURO COFFEE 여의도점',
    type: '일반',
    address: '서울특별시 영등포구 여의대로 24',
    lat: 37.5219,
    lng: 126.9245,
    hours: '07:30 – 21:00',
    tel: '02-782-5005',
  },
];

/* ── 상태 ────────────────────────────────── */
let map;
let markers         = [];
let activeInfoWin   = null;
let activeItemEl    = null;
let searchMarker    = null;
let searchCircle    = null;
let currentRadius   = 500;
let currentStoreIdx = -1;

/* ── 지도 초기화 ─────────────────────────── */
function initMap() {
  map = new naver.maps.Map('map', {
    center: new naver.maps.LatLng(37.5326, 126.9905), // 서울 중심
    zoom: 12,
    mapTypeId: naver.maps.MapTypeId.NORMAL,
    scaleControl: false,
    logoControl: false,
    mapDataControl: false,
    zoomControl: true,
    zoomControlOptions: {
      position: naver.maps.Position.TOP_RIGHT,
      style: naver.maps.ZoomControlStyle.SMALL,
    },
  });

  renderStoreList();
  renderMarkers();
  bindEvents();
}

/* ── 매장 목록 렌더링 ────────────────────── */
function renderStoreList() {
  const ul = document.getElementById('storeList');
  ul.innerHTML = '';

  STORES.forEach((store, idx) => {
    const li = document.createElement('li');
    li.className = 'store-item';
    li.dataset.idx = idx;
    li.innerHTML = `
      <div class="store-item-top">
        <span class="store-name">${store.name}</span>
        <span class="store-badge">${store.type}</span>
      </div>
      <p class="store-addr">${store.address}</p>
      <div class="store-info">
        <span class="store-info-item">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          ${store.hours}
        </span>
        <span class="store-info-item">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12 19.79 19.79 0 0 1 1.08 3.4 2 2 0 0 1 3.04 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 5.99 5.99l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
          ${store.tel}
        </span>
      </div>
    `;
    li.addEventListener('click', () => selectStore(idx));
    ul.appendChild(li);
  });
}

/* ── 커스텀 마커 아이콘 ──────────────────── */
function makeMarkerIcon(active) {
  if (active) {
    // 활성: 브라운 외곽 + 퍼플 채움
    return {
      content: `
        <div style="
          width:22px; height:22px;
          background:linear-gradient(135deg,#5b3fa6,#7b5ec4);
          border:2.5px solid #c8a882;
          border-radius:50%;
          box-shadow:0 2px 8px rgba(91,63,166,0.45);
          cursor:pointer;
        "></div>`,
      anchor: new naver.maps.Point(11, 11),
    };
  } else {
    // 기본: 화이트 + 퍼플 테두리
    return {
      content: `
        <div style="
          width:18px; height:18px;
          background:#ffffff;
          border:2px solid #5b3fa6;
          border-radius:50%;
          box-shadow:0 1px 5px rgba(91,63,166,0.25);
          cursor:pointer;
        "></div>`,
      anchor: new naver.maps.Point(9, 9),
    };
  }
}

/* ── 마커 렌더링 ─────────────────────────── */
function renderMarkers() {
  markers.forEach(m => m.setMap(null));
  markers = [];

  STORES.forEach((store, idx) => {
    const marker = new naver.maps.Marker({
      position: new naver.maps.LatLng(store.lat, store.lng),
      map,
      icon: makeMarkerIcon(false),
      title: store.name,
    });

    naver.maps.Event.addListener(marker, 'click', () => selectStore(idx));
    markers.push(marker);
  });
}

/* ── 인포윈도우 ──────────────────────────── */
function buildInfoWindow(store) {
  return new naver.maps.InfoWindow({
    content: `
      <div class="info-window">
        <div class="info-name">${store.name}</div>
        <div class="info-addr">${store.address}</div>
        <div class="info-hours">${store.hours}</div>
      </div>`,
    borderWidth: 0,
    backgroundColor: 'transparent',
    anchorSize: { width: 0, height: 0 },
    pixelOffset: new naver.maps.Point(0, -18),
    disableAnchor: true,
  });
}

/* ── 매장 선택 ───────────────────────────── */
function selectStore(idx) {
  if (activeInfoWin) {
    activeInfoWin.close();
    activeInfoWin = null;
  }

  // marker icon reset
  if (currentStoreIdx >= 0) {
    markers[currentStoreIdx].setIcon(makeMarkerIcon(false));
  }

  // active list item
  if (activeItemEl) activeItemEl.classList.remove('active');
  const el = document.querySelector(`.store-item[data-idx="${idx}"]`);
  if (el) {
    el.classList.add('active');
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    activeItemEl = el;
  }

  // marker highlight
  markers[idx].setIcon(makeMarkerIcon(true));
  currentStoreIdx = idx;

  const store = STORES[idx];
  const pos   = new naver.maps.LatLng(store.lat, store.lng);

  map.panTo(pos, { duration: 400, easing: 'easeOutCubic' });

  const infoWin = buildInfoWindow(store);
  infoWin.open(map, pos);
  activeInfoWin = infoWin;
}

/* ── 주소 검색 (Geocoding) ───────────────── */
function searchAddress() {
  const query = document.getElementById('searchInput').value.trim();
  if (!query) return;

  naver.maps.Service.geocode({ query }, (status, res) => {
    if (status !== naver.maps.Service.Status.OK || !res.v2.addresses.length) {
      alert('검색 결과가 없습니다.');
      return;
    }

    const item = res.v2.addresses[0];
    const lat  = parseFloat(item.y);
    const lng  = parseFloat(item.x);
    const pos  = new naver.maps.LatLng(lat, lng);

    // remove old search marker & circle
    if (searchMarker) searchMarker.setMap(null);
    if (searchCircle) searchCircle.setMap(null);

    // search position marker
    searchMarker = new naver.maps.Marker({
      position: pos,
      map,
      icon: {
        content: '<div class="search-marker-dot"></div>',
        anchor: new naver.maps.Point(7, 7),
      },
      zIndex: 100,
    });

    // radius circle
    searchCircle = new naver.maps.Circle({
      map,
      center: pos,
      radius: currentRadius,
      strokeColor: '#5b3fa6',
      strokeOpacity: 0.5,
      strokeWeight: 1.5,
      strokeStyle: 'solid',
      fillColor: '#5b3fa6',
      fillOpacity: 0.08,
    });

    map.panTo(pos, { duration: 400 });
    map.setZoom(currentRadius <= 500 ? 15 : currentRadius <= 1000 ? 14 : 13);
  });
}

/* ── 이벤트 바인딩 ───────────────────────── */
function bindEvents() {
  // search
  document.getElementById('searchBtn').addEventListener('click', searchAddress);
  document.getElementById('searchInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') searchAddress();
  });

  // radius buttons
  document.querySelectorAll('.radius-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.radius-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentRadius = parseInt(btn.dataset.radius);
      if (searchCircle) searchCircle.setRadius(currentRadius);
    });
  });

  // map type toggle
  document.getElementById('typeNormal').addEventListener('click', () => {
    map.setMapTypeId(naver.maps.MapTypeId.NORMAL);
    document.getElementById('typeNormal').classList.add('active');
    document.getElementById('typeSatellite').classList.remove('active');
  });

  document.getElementById('typeSatellite').addEventListener('click', () => {
    map.setMapTypeId(naver.maps.MapTypeId.HYBRID);
    document.getElementById('typeSatellite').classList.add('active');
    document.getElementById('typeNormal').classList.remove('active');
  });

  // close infowindow on map click
  naver.maps.Event.addListener(map, 'click', () => {
    if (activeInfoWin) {
      activeInfoWin.close();
      activeInfoWin = null;
    }
    if (currentStoreIdx >= 0) {
      markers[currentStoreIdx].setIcon(makeMarkerIcon(false));
      currentStoreIdx = -1;
    }
    if (activeItemEl) {
      activeItemEl.classList.remove('active');
      activeItemEl = null;
    }
  });
}

/* ── 실행 ────────────────────────────────── */
window.addEventListener('load', initMap);
