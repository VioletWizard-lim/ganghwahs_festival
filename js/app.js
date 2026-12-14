(() => {
  "use strict";

  const SVGNS = "http://www.w3.org/2000/svg";
  const $ = (s) => document.querySelector(s);

  /* ---------- 인덱스 만들기 ---------- */
  const ALL = [...BOOTHS, ...STAGES];
  const byRoom = {};
  ALL.forEach((b) => (byRoom[b.room] ||= []).push(b));

  const VIEWS = [...FLOORS, OUTDOOR];
  const roomIndex = {}; // id -> { room, view }
  FLOORS.forEach((f) => f.rooms.forEach((r) => (roomIndex[r.id] = { room: r, view: f })));
  OUTDOOR.places.forEach((p) => (roomIndex[p.id] = { room: p, view: OUTDOOR }));

  const countIn = (view) =>
    (view.rooms || view.places).reduce((n, r) => n + (byRoom[r.id]?.length || 0), 0);

  let currentView = null;
  let selectedId = null;

  /* ---------- SVG 도우미 ---------- */
  function el(tag, attrs = {}, parent) {
    const node = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  }
  const textWidth = (s) => [...s].reduce((w, ch) => w + (/[가-힣ㄱ-ㅎ]/.test(ch) ? 1 : 0.6), 0);

  // 여러 줄 텍스트를 (cx, cy) 중심에 배치하고, 너비에 맞게 글자 크기를 줄입니다.
  function multiText(parent, str, cx, cy, maxW, base, attrs = {}) {
    const lines = String(str).split("\n");
    const longest = Math.max(...lines.map(textWidth));
    const fs = Math.max(7, Math.min(base, (maxW - 6) / Math.max(longest, 1)));
    const lh = fs * 1.18;
    const t = el("text", { x: cx, "text-anchor": "middle", "font-size": fs.toFixed(1), ...attrs }, parent);
    const startY = cy - ((lines.length - 1) * lh) / 2 + fs * 0.36;
    lines.forEach((line, i) => {
      const span = el("tspan", { x: cx, y: (startY + i * lh).toFixed(1) }, t);
      span.textContent = line;
    });
    return t;
  }

  function defs(svg) {
    const d = el("defs", {}, svg);
    const f = el("filter", { id: "plateShadow", x: "-10%", y: "-10%", width: "120%", height: "140%" }, d);
    el("feDropShadow", { dx: 0, dy: 6, stdDeviation: 7, "flood-color": "#8a5a33", "flood-opacity": 0.16 }, f);
    const f2 = el("filter", { id: "boothShadow", x: "-20%", y: "-20%", width: "140%", height: "150%" }, d);
    el("feDropShadow", { dx: 0, dy: 3, stdDeviation: 3, "flood-color": "#3a2440", "flood-opacity": 0.18 }, f2);

    const st = el("pattern", { id: "stairs", width: 8, height: 8, patternUnits: "userSpaceOnUse" }, d);
    el("rect", { width: 8, height: 8, fill: "#f3ebe2" }, st);
    el("line", { x1: 0, y1: 4, x2: 8, y2: 4, stroke: "#dccbb8", "stroke-width": 1.6 }, st);

    const grass = el("pattern", { id: "grass", width: 22, height: 22, patternUnits: "userSpaceOnUse" }, d);
    el("rect", { width: 22, height: 22, fill: "#dff3d8" }, grass);
    el("circle", { cx: 5, cy: 6, r: 1.4, fill: "#c3e6b8" }, grass);
    el("circle", { cx: 16, cy: 15, r: 1.2, fill: "#c3e6b8" }, grass);

    const win = el("pattern", { id: "windows", width: 26, height: 22, patternUnits: "userSpaceOnUse" }, d);
    el("rect", { width: 26, height: 22, fill: "#fff6ea" }, win);
    el("rect", { x: 6, y: 5, width: 14, height: 11, rx: 2, fill: "#ffe2c2" }, win);
  }

  /* ---------- 교실 하나 그리기 ---------- */
  function drawRoom(parent, r) {
    const booths = byRoom[r.id] || [];
    const isBooth = booths.length > 0;
    const plainName = r.name.replace(/\n/g, " ");
    const g = el("g", {
      class: "room" + (isBooth ? " booth" : ""),
      "data-id": r.id,
      tabindex: isBooth ? 0 : -1,
      role: "button",
      "aria-label": isBooth ? `${plainName}: ${booths.map((b) => b.club).join(", ")}` : plainName,
    }, parent);

    const gap = 2;
    const x = r.x + gap, y = r.y + gap, w = r.w - gap * 2, h = r.h - gap * 2;
    const cx = x + w / 2, cy = y + h / 2;

    if (isBooth) {
      const cat = CATEGORIES[booths[0].cat];
      el("rect", { class: "halo", x, y, width: w, height: h, rx: 10, fill: "none", stroke: cat.color, "stroke-width": 4 }, g);
      el("rect", {
        class: "shape", x, y, width: w, height: h, rx: 10,
        fill: cat.soft, stroke: cat.color, "stroke-width": 2.5, filter: "url(#boothShadow)",
      }, g);
      // 윗부분 컬러 띠
      el("rect", { x: x + 1.5, y: y + 1.5, width: w - 3, height: 7, rx: 4, fill: cat.color, opacity: 0.85 }, g);

      const emojis = booths.map((b) => b.emoji).join("");
      const labels = booths.map((b) => b.short).join("\n");
      const compact = h < 120;
      const emojiSize = Math.min(28, (w - 8) / (booths.length * 1.15));
      el("text", {
        x: cx, y: cy - (compact ? 16 : 22), "text-anchor": "middle", "font-size": emojiSize.toFixed(1),
      }, g).textContent = emojis;
      multiText(g, labels, cx, cy + (compact ? 14 : 16), w, 14, { "font-weight": 800, fill: "#2b2236" });
      multiText(g, plainName, cx, y + h - 9, w, 10, { "font-weight": 600, fill: cat.color });

      // 번호 배지
      const badge = el("g", { class: "badge" }, g);
      const bx = x + w - 3, by = y + 3;
      el("circle", { cx: bx, cy: by, r: 11, fill: cat.color, stroke: "#fff", "stroke-width": 2.5 }, badge);
      el("text", {
        x: bx, y: by + 3.8, "text-anchor": "middle", "font-size": 10.5, "font-weight": 800, fill: "#fff",
      }, badge).textContent = booths.length > 1 ? `+${booths.length}` : booths[0].no;
      return g;
    }

    const style = {
      room: { fill: "#ffffff", stroke: "#e8dacb", text: "#9d91aa" },
      office: { fill: "#f8f2eb", stroke: "#ebdfd2", text: "#ab9f97" },
      wc: { fill: "#eef4fa", stroke: "#d8e4ef", text: "#8aa0b8" },
      elev: { fill: "#eef4fa", stroke: "#d8e4ef", text: "#8aa0b8" },
      stairs: { fill: "url(#stairs)", stroke: "#e2d4c4", text: "#b9ab9c" },
      entrance: { fill: "#fff1dc", stroke: "#f2cf9f", text: "#c49559" },
    }[r.kind] || { fill: "#fff", stroke: "#e8dacb", text: "#9d91aa" };

    el("rect", {
      class: "shape", x, y, width: w, height: h, rx: 8,
      fill: style.fill, stroke: style.stroke, "stroke-width": 1.5,
      "stroke-dasharray": r.kind === "entrance" ? "5 4" : null,
    }, g);

    if (r.kind === "wc" || r.kind === "elev") {
      const icon = r.kind === "wc" ? "🚻" : "🛗";
      el("text", { x: cx, y: cy - 4, "text-anchor": "middle", "font-size": Math.min(16, w / 2.6), opacity: 0.75 }, g).textContent = icon;
      multiText(g, r.name, cx, cy + 14, w, 10, { fill: style.text, "font-weight": 600 });
    } else if (r.name) {
      const isClass = /^\d-\d$/.test(r.name);
      multiText(g, r.name, cx, cy, w, isClass ? 17 : 12, { fill: style.text, "font-weight": isClass ? 800 : 600 });
    }
    return g;
  }

  /* ---------- 층 그리기 ---------- */
  function drawFloor(svg, floor) {
    const root = el("g", { class: "fade-in" }, svg);
    const plates = el("g", {}, root);

    // 위쪽 부속실 묶음 바닥판
    const top = floor.rooms.filter((r) => r.y < 110 && r.x > 240);
    if (top.length) {
      const minX = Math.min(...top.map((r) => r.x)) - 6;
      const maxX = Math.max(...top.map((r) => r.x + r.w)) + 6;
      const minY = Math.min(...top.map((r) => r.y)) - 6;
      el("rect", { x: minX, y: minY, width: maxX - minX, height: 120 - minY, rx: 14, fill: "#fffdf9", stroke: "#eadfd2", filter: "url(#plateShadow)" }, plates);
    }
    // 동쪽 본관 바닥판
    const eastBottom = Math.max(...floor.rooms.filter((r) => r.x > 240).map((r) => r.y + r.h)) + 6;
    el("rect", { x: 250, y: 104, width: 746, height: eastBottom - 104, rx: 16, fill: "#fffdf9", stroke: "#eadfd2", filter: "url(#plateShadow)" }, plates);
    // 서쪽 별동 바닥판
    el("rect", { x: 12, y: 166, width: 226, height: 154, rx: 16, fill: "#fffdf9", stroke: "#eadfd2", filter: "url(#plateShadow)" }, plates);
    if (floor.id === "f1") {
      el("rect", { x: 64, y: 122, width: 92, height: 52, rx: 12, fill: "#fffdf9", stroke: "#eadfd2", filter: "url(#plateShadow)" }, plates);
    }

    // 연결 통로
    if (floor.connector) {
      el("polygon", { points: "232,172 256,110 256,148 232,200", fill: "#f6ecdf", stroke: "#eadfd2" }, root);
    }
    // 복도
    const corridor = (c) => {
      el("rect", { x: c.x, y: c.y, width: c.w, height: c.h, rx: 8, fill: "#f6ecdf" }, root);
      el("line", {
        x1: c.x + 14, x2: c.x + c.w - 14, y1: c.y + c.h / 2, y2: c.y + c.h / 2,
        stroke: "#e7d6c2", "stroke-width": 2, "stroke-dasharray": "2 10", "stroke-linecap": "round",
      }, root);
    };
    corridor(MAIN_CORRIDOR);
    if (floor.id !== "f1") corridor(WEST_CORRIDOR);

    // 1층 출입구 계단
    if (floor.id === "f1") {
      [[336, 39], [869, 39]].forEach(([sx, sw]) => {
        for (let i = 0; i < 3; i++) {
          el("line", { x1: sx + 4, x2: sx + sw - 4, y1: 292 + i * 6, y2: 292 + i * 6, stroke: "#d9c6b0", "stroke-width": 2, "stroke-linecap": "round" }, root);
        }
      });
      el("text", { x: 677.5, y: 332, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#c49559" }, root).textContent = "▲ 정문 방향";
    }

    // 층 표시
    const tag = el("g", {}, root);
    el("rect", { x: 20, y: 22, width: 70, height: 34, rx: 17, fill: "#2b2236" }, tag);
    el("text", { x: 55, y: 44.5, "text-anchor": "middle", "font-size": 16, "font-weight": 900, fill: "#fff" }, tag).textContent = floor.label;

    const rooms = el("g", {}, root);
    floor.rooms.forEach((r) => drawRoom(rooms, r));
  }

  /* ---------- 야외·별관 그리기 ---------- */
  function drawOutdoor(svg) {
    const root = el("g", { class: "fade-in" }, svg);
    el("rect", { x: 8, y: 8, width: 984, height: 324, rx: 22, fill: "url(#grass)" }, root);
    // 길
    el("path", {
      d: "M 155 220 C 155 250, 200 200, 290 200 L 790 200 C 860 200, 880 230, 880 222 M 540 180 L 540 220",
      fill: "none", stroke: "#f4e3c8", "stroke-width": 22, "stroke-linecap": "round",
    }, root);
    // 나무
    [[30, 300], [70, 310], [300, 300], [760, 300], [800, 290], [950, 260], [960, 300], [290, 40], [760, 40], [960, 40]].forEach(([tx, ty], i) => {
      el("circle", { cx: tx, cy: ty, r: 12 + (i % 3) * 3, fill: i % 2 ? "#9fd88f" : "#8bcf7a" }, root);
    });

    const places = el("g", {}, root);
    OUTDOOR.places.forEach((p) => {
      const booths = byRoom[p.id] || [];
      const g = el("g", {
        class: "room" + (booths.length ? " booth" : ""), "data-id": p.id, tabindex: 0, role: "button",
        "aria-label": p.kind === "main" ? "본관 층별 지도 보기" : `${p.name}: ${booths.map((b) => b.club).join(", ")}`,
      }, places);
      const { x, y, w, h } = p;
      const cx = x + w / 2, cy = y + h / 2;

      if (p.kind === "main") {
        el("rect", { class: "shape", x, y, width: w, height: h, rx: 14, fill: "url(#windows)", stroke: "#e9cfae", "stroke-width": 2, filter: "url(#plateShadow)" }, g);
        el("rect", { x: x + w / 2 - 70, y: cy - 26, width: 140, height: 52, rx: 14, fill: "#2b2236" }, g);
        el("text", { x: cx, y: cy - 3, "text-anchor": "middle", "font-size": 18, "font-weight": 900, fill: "#fff" }, g).textContent = "🏫 본관";
        el("text", { x: cx, y: cy + 16, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#ffc23d" }, g).textContent = "층별 지도 보기 →";
        return;
      }

      const cat = CATEGORIES[booths[0]?.cat || "sports"];
      el("rect", { class: "halo", x, y, width: w, height: h, rx: 16, fill: "none", stroke: cat.color, "stroke-width": 4 }, g);
      if (p.kind === "field") {
        el("rect", { class: "shape", x, y, width: w, height: h, rx: 12, fill: "#5cc06a", stroke: cat.color, "stroke-width": 3, filter: "url(#boothShadow)" }, g);
        el("rect", { x: x + 10, y: y + 10, width: w - 20, height: h - 20, rx: 4, fill: "none", stroke: "#fff", "stroke-width": 2, opacity: 0.8 }, g);
        el("line", { x1: cx, x2: cx, y1: y + 10, y2: y + h - 10, stroke: "#fff", "stroke-width": 2, opacity: 0.8 }, g);
        el("circle", { cx, cy, r: 18, fill: "none", stroke: "#fff", "stroke-width": 2, opacity: 0.8 }, g);
        el("rect", { x: cx - 92, y: cy - 20, width: 184, height: 40, rx: 20, fill: "#fff" }, g);
        el("text", { x: cx, y: cy + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 900, fill: "#2b2236" }, g)
          .textContent = `${booths.map((b) => b.emoji).join("")} ${p.name} · ${booths.map((b) => b.short).join(", ")}`;
      } else {
        el("rect", { class: "shape", x, y, width: w, height: h, rx: 16, fill: cat.soft, stroke: cat.color, "stroke-width": 3, filter: "url(#boothShadow)" }, g);
        // 지붕
        el("path", { d: `M ${x + 10} ${y + 2} L ${cx} ${y - 22} L ${x + w - 10} ${y + 2} Z`, fill: cat.color, opacity: 0.9 }, g);
        el("text", { x: cx, y: cy - 12, "text-anchor": "middle", "font-size": 32 }, g).textContent = booths.map((b) => b.emoji).join("");
        el("text", { x: cx, y: cy + 22, "text-anchor": "middle", "font-size": 20, "font-weight": 900, fill: "#2b2236" }, g).textContent = p.name;
        el("text", { x: cx, y: cy + 44, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: cat.color }, g)
          .textContent = booths.map((b) => b.short).join(" · ");
      }
      const badge = el("g", { class: "badge" }, g);
      el("circle", { cx: x + w - 6, cy: y + 6, r: 13, fill: cat.color, stroke: "#fff", "stroke-width": 3 }, badge);
      el("text", { x: x + w - 6, y: y + 10.5, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: "#fff" }, badge)
        .textContent = booths.length > 1 ? `+${booths.length}` : booths[0].no;
    });

    el("text", { x: 980, y: 322, "text-anchor": "end", "font-size": 11, fill: "#5f8f55", "font-weight": 600 }, root).textContent = "※ 개략도로, 실제 위치와 다를 수 있어요";
  }

  /* ---------- 화면 전환 ---------- */
  function setView(id, { keepSelection = false } = {}) {
    const view = VIEWS.find((v) => v.id === id) || VIEWS[0];
    currentView = view;
    if (!keepSelection) selectedId = null;

    document.querySelectorAll(".floor-tab").forEach((t) => t.setAttribute("aria-selected", t.dataset.id === view.id));
    $("#floorTitle").textContent = view.id === "out" ? "야외 · 별관" : `본관 ${view.label}`;
    $("#floorCount").textContent = countIn(view);

    const svg = $("#map");
    svg.innerHTML = "";
    defs(svg);
    view.id === "out" ? drawOutdoor(svg) : drawFloor(svg, view);
    applySelection();
  }

  function applySelection() {
    document.querySelectorAll("#map .room").forEach((g) => g.classList.toggle("selected", g.dataset.id === selectedId));
  }

  function scrollRoomIntoView(id) {
    const info = roomIndex[id];
    const box = $("#mapScroll");
    if (!info || box.scrollWidth <= box.clientWidth) return;
    const ratio = box.scrollWidth / 1000;
    const center = (info.room.x + info.room.w / 2) * ratio;
    box.scrollTo({ left: center - box.clientWidth / 2, behavior: "smooth" });
  }

  /* ---------- 상세 시트 ---------- */
  function detailHTML(b) {
    const cat = CATEGORIES[b.cat];
    const people = [
      SHOW_STUDENT_NAMES && b.student ? `<dt>담당학생</dt><dd>${b.student}</dd>` : "",
      b.teacher ? `<dt>지도교사</dt><dd>${b.teacher}</dd>` : "",
    ].join("");
    const no = typeof b.no === "number" ? `부스 ${b.no}` : b.no;
    return `
      <article class="detail" style="--c:${cat.color};--soft:${cat.soft}" data-emoji="${b.emoji}">
        <div class="detail-tags">
          <span class="tag solid">${no}</span>
          <span class="tag">${cat.label}</span>
          ${b.cat === "stage" ? '<span class="tag">2부 공연</span>' : ""}
        </div>
        <h4><span>${b.emoji}</span>${b.club}</h4>
        <p class="title">${b.title}</p>
        <p class="desc">${b.desc}</p>
        <dl>
          <dt>장소</dt><dd>${b.place}</dd>
          ${people}
        </dl>
      </article>`;
  }

  function openSheet(roomId) {
    const booths = byRoom[roomId];
    const info = roomIndex[roomId];
    if (!booths || !info) return;
    $("#sheetFloor").textContent = info.view.id === "out" ? "야외 · 별관" : `본관 ${info.view.label}`;
    $("#sheetPlace").textContent = booths[0].place;
    $("#sheetBody").innerHTML =
      (booths.length > 1 ? `<p class="sheet-floor" style="margin:0 4px">이곳에는 ${booths.length}개의 ${booths[0].cat === "stage" ? "공연" : "부스"}가 있어요</p>` : "") +
      booths.map(detailHTML).join("");
    $("#sheetBody").scrollTop = 0;
    $("#backdrop").hidden = false;
    const sheet = $("#sheet");
    sheet.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => sheet.classList.add("open"));
    $("#sheetClose").focus({ preventScroll: true });
    history.replaceState(null, "", `#${roomId}`);
  }

  function closeSheet() {
    const sheet = $("#sheet");
    sheet.classList.remove("open");
    sheet.setAttribute("aria-hidden", "true");
    $("#backdrop").hidden = true;
    history.replaceState(null, "", location.pathname + location.search);
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }

  function selectRoom(id, { scroll = false } = {}) {
    const info = roomIndex[id];
    if (!info) return;
    if (currentView !== info.view) setView(info.view.id);
    selectedId = id;
    applySelection();
    if (scroll) {
      $(".map-card").scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => scrollRoomIntoView(id), 250);
    }
    setTimeout(() => openSheet(id), scroll ? 450 : 0);
  }

  /* ---------- 지도 이벤트 ---------- */
  function handleMapActivate(target) {
    const g = target.closest(".room");
    if (!g) return;
    const id = g.dataset.id;
    if (id === "out-main") { setView("f1"); toast("🏫 본관 1층으로 이동했어요"); return; }
    if (byRoom[id]) { selectRoom(id); return; }
    const name = roomIndex[id]?.room.name.replace(/\n/g, " ");
    if (name) toast(`${name} · 이곳엔 부스가 없어요`);
  }
  $("#map").addEventListener("click", (e) => handleMapActivate(e.target));
  $("#map").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleMapActivate(e.target); }
  });
  $("#sheetClose").addEventListener("click", closeSheet);
  $("#backdrop").addEventListener("click", closeSheet);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  // 시트를 아래로 끌어서 닫기 (모바일)
  (() => {
    const sheet = $("#sheet");
    let startY = null, dy = 0;
    sheet.addEventListener("touchstart", (e) => {
      if ($("#sheetBody").scrollTop > 0 && !e.target.closest(".sheet-top, .sheet-grip")) return;
      startY = e.touches[0].clientY; dy = 0;
    }, { passive: true });
    sheet.addEventListener("touchmove", (e) => {
      if (startY === null) return;
      dy = Math.max(0, e.touches[0].clientY - startY);
      if (dy > 0) { sheet.style.transition = "none"; sheet.style.transform = `translateY(${dy}px)`; }
    }, { passive: true });
    sheet.addEventListener("touchend", () => {
      if (startY === null) return;
      sheet.style.transition = ""; sheet.style.transform = "";
      if (dy > 90) closeSheet();
      startY = null;
    });
  })();

  /* ---------- 탭 · 범례 ---------- */
  function buildTabs() {
    const nav = $("#floorTabs");
    VIEWS.forEach((v) => {
      const b = document.createElement("button");
      b.className = "floor-tab";
      b.dataset.id = v.id;
      b.setAttribute("role", "tab");
      const n = countIn(v);
      b.innerHTML = `${v.label}${n ? `<span class="cnt">${n}</span>` : ""}`;
      b.addEventListener("click", () => setView(v.id));
      nav.appendChild(b);
    });
  }

  function buildLegend() {
    $("#legend").innerHTML =
      Object.values(CATEGORIES).map((c) => `<span><i style="background:${c.soft};border:2px solid ${c.color}"></i>${c.label}</span>`).join("") +
      `<span><i style="background:#fff;border:1.5px solid #e8dacb"></i>부스 없음</span>`;
  }

  /* ---------- 부스 목록 ---------- */
  let activeCat = "all";
  function buildChips() {
    const chips = $("#chips");
    const all = [["all", { label: "전체", color: "#2b2236" }], ...Object.entries(CATEGORIES)];
    all.forEach(([key, c]) => {
      const b = document.createElement("button");
      b.className = "chip";
      b.style.setProperty("--c", c.color);
      b.textContent = c.label;
      b.setAttribute("aria-pressed", key === activeCat);
      b.addEventListener("click", () => {
        activeCat = key;
        chips.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", x === b));
        renderList();
      });
      chips.appendChild(b);
    });
  }

  function renderList() {
    const q = $("#search").value.trim().toLowerCase();
    const items = ALL.filter((b) => {
      if (activeCat !== "all" && b.cat !== activeCat) return false;
      if (!q) return true;
      return [b.club, b.title, b.desc, b.place].join(" ").toLowerCase().includes(q);
    });
    const grid = $("#boothGrid");
    grid.innerHTML = "";
    items.forEach((b) => {
      const cat = CATEGORIES[b.cat];
      const info = roomIndex[b.room];
      const floor = info.view.id === "out" ? "" : `${info.view.label} · `;
      const btn = document.createElement("button");
      btn.className = "booth-card";
      btn.style.setProperty("--c", cat.color);
      btn.style.setProperty("--soft", cat.soft);
      btn.innerHTML = `
        <span class="booth-emoji">${b.emoji}</span>
        <span class="booth-meta">
          <span class="no">${typeof b.no === "number" ? `#${b.no}` : b.no} · ${cat.label}</span>
          <h4>${b.club}</h4>
          <p>${b.title}</p>
          <span class="where">📍 ${floor}${b.place}</span>
        </span>`;
      btn.addEventListener("click", () => selectRoom(b.room, { scroll: true }));
      grid.appendChild(btn);
    });
    $("#emptyMsg").hidden = items.length > 0;
  }
  $("#search").addEventListener("input", renderList);

  /* ---------- 시작 ---------- */
  $("#heroSchool").textContent = `${FESTIVAL.school} · ${FESTIVAL.subtitle}`;
  $("#statBooths").textContent = BOOTHS.length;
  $("#statStages").textContent = STAGES.length;
  buildTabs();
  buildLegend();
  buildChips();
  renderList();

  const hashRoom = decodeURIComponent(location.hash.slice(1));
  if (roomIndex[hashRoom]) {
    setView(roomIndex[hashRoom].view.id);
    if (byRoom[hashRoom]) selectRoom(hashRoom, { scroll: true });
  } else {
    setView("f1");
  }
})();
