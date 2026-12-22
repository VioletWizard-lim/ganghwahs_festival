(() => {
  "use strict";

  const SVGNS = "http://www.w3.org/2000/svg";
  const $ = (s) => document.querySelector(s);

  /* ---------- 인덱스 만들기 ---------- */
  const ALL = [...BOOTHS, ...STAGES];
  const byRoom = {};
  ALL.forEach((b) => (byRoom[b.room] ||= []).push(b));

  const TAB_FLOORS = FLOORS.filter((f) => f.id !== "f4"); // 4층은 쓰지 않아서 탭에서 뺌
  const SCHEDULE_VIEW = { id: "schedule", label: "일정표" };
  const VIEWS = [OUTDOOR, ...TAB_FLOORS, HQ, SCHEDULE_VIEW];
  const roomIndex = {}; // id -> { room, view }
  FLOORS.forEach((f) => f.rooms.forEach((r) => (roomIndex[r.id] = { room: r, view: f })));
  OUTDOOR.places.forEach((p) => (roomIndex[p.id] = { room: p, view: OUTDOOR }));

  // 같은 번호(no)의 부스가 여러 장소에 있어도 한 곳으로 셈
  const uniqueByNo = (list) => list.filter((b, i) => list.findIndex((x) => x.no === b.no) === i);
  // 여러 장소에서 하는 동아리는 카드에 장소별 활동을, 아니면 부스 제목을 보여 줌
  const subtitle = (b) => (ALL.some((x) => x.no === b.no && x !== b) ? b.desc : b.title);
  const countIn = (view) =>
    uniqueByNo((view.rooms || view.places || []).flatMap((r) => byRoom[r.id] || [])).length;

  // 휴대폰(세로 화면)에서는 지도를 세로로 돌려서 그립니다.
  const phoneQuery = matchMedia("(max-width: 700px)");
  const isPhone = () => phoneQuery.matches;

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
  function drawRoom(parent, r, compact = false) {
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

    if (isBooth && compact) {
      // 간단 모드: 큰 이모지 + 부스 번호
      const cat = CATEGORIES[booths[0].cat];
      el("rect", { class: "halo", x, y, width: w, height: h, rx: 8, fill: "none", stroke: cat.color, "stroke-width": 10 }, g);
      el("rect", { class: "shape", x, y, width: w, height: h, rx: 8, fill: cat.soft, stroke: cat.color, "stroke-width": 5 }, g);
      const emojiSize = Math.min(44, (w - 4) / (booths.length * 1.1), h * 0.4);
      el("text", { x: cx, y: cy - 4, "text-anchor": "middle", "font-size": emojiSize.toFixed(1) }, g)
        .textContent = booths.map((b) => b.emoji).join("");
      const num = booths.map((b) => b.no).join("·");
      const numFs = Math.min(30, (w - 6) / (num.length * 0.62));
      el("text", { x: cx, y: cy + 34, "text-anchor": "middle", "font-size": numFs.toFixed(1), "font-weight": 900, fill: cat.color }, g)
        .textContent = num;
      return g;
    }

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
      {
        const short = h < 120;
        const emojiSize = Math.min(28, (w - 8) / (booths.length * 1.15));
        el("text", {
          x: cx, y: cy - (short ? 16 : 22), "text-anchor": "middle", "font-size": emojiSize.toFixed(1),
        }, g).textContent = emojis;
        multiText(g, labels, cx, cy + (short ? 14 : 16), w, 14, { "font-weight": 800, fill: "#2b2236" });
        multiText(g, plainName, cx, y + h - 9, w, 10, { "font-weight": 600, fill: cat.color });
      }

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

    if (compact) return g;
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

  /* ---------- 층 그리기 ----------
   * 휴대폰에서는 한 층 전체가 화면에 들어오도록 작게(간단 모드) 그립니다:
   * 글자 대신 큰 이모지와 부스 번호만 보여 주고, 자세한 내용은 지도 아래 카드 목록에 있어요. */
  function drawFloor(svg, floor) {
    const C = isPhone();
    const rect = (parent, r, attrs) => el("rect", { x: r.x, y: r.y, width: r.w, height: r.h, ...attrs }, parent);
    const line = (parent, x1, y1, x2, y2, attrs) => el("line", { x1, y1, x2, y2, ...attrs }, parent);
    const plate = { rx: 16, fill: "#fffdf9", stroke: "#eadfd2", filter: "url(#plateShadow)" };

    const root = el("g", { class: "fade-in" }, svg);
    const plates = el("g", {}, root);

    // 위쪽 부속실 묶음 바닥판
    const top = floor.rooms.filter((r) => r.y < 110 && r.x > 240);
    if (top.length) {
      const minX = Math.min(...top.map((r) => r.x)) - 6;
      const maxX = Math.max(...top.map((r) => r.x + r.w)) + 6;
      const minY = Math.min(...top.map((r) => r.y)) - 6;
      rect(plates, { x: minX, y: minY, w: maxX - minX, h: 120 - minY }, { ...plate, rx: 14 });
    }
    // 동쪽 본관 바닥판
    const eastBottom = Math.max(...floor.rooms.filter((r) => r.x > 240).map((r) => r.y + r.h)) + 6;
    rect(plates, { x: 250, y: 104, w: 746, h: eastBottom - 104 }, plate);
    // 서쪽 별동 바닥판
    rect(plates, { x: 12, y: 166, w: 226, h: 154 }, plate);
    if (floor.id === "f1") rect(plates, { x: 64, y: 122, w: 92, h: 52 }, { ...plate, rx: 12 });

    // 연결 통로
    if (floor.connector) {
      el("polygon", { points: "232,172 256,110 256,148 232,200", fill: "#f6ecdf", stroke: "#eadfd2" }, root);
    }
    // 복도
    const corridor = (c) => {
      rect(root, c, { rx: 8, fill: "#f6ecdf" });
      line(root, c.x + 14, c.y + c.h / 2, c.x + c.w - 14, c.y + c.h / 2, {
        stroke: "#e7d6c2", "stroke-width": 2, "stroke-dasharray": "2 10", "stroke-linecap": "round",
      });
    };
    corridor(MAIN_CORRIDOR);
    if (floor.id !== "f1") corridor(WEST_CORRIDOR);

    // 1층 출입구 계단 · 정문 방향
    if (floor.id === "f1") {
      [[336, 39], [869, 39]].forEach(([sx, sw]) => {
        for (let i = 0; i < 3; i++) {
          line(root, sx + 4, 292 + i * 6, sx + sw - 4, 292 + i * 6, { stroke: "#d9c6b0", "stroke-width": 2, "stroke-linecap": "round" });
        }
      });
      el("text", { x: 677.5, y: C ? 338 : 332, "text-anchor": "middle", "font-size": C ? 24 : 11, "font-weight": 800, fill: "#c49559" }, root)
        .textContent = C ? "▲ 정문" : "▲ 정문 방향";
    }

    // 층 표시 (간단 모드에서는 제목에 층이 나오므로 생략)
    if (!C) {
      const tag = el("g", {}, root);
      el("rect", { x: 20, y: 22, width: 70, height: 34, rx: 17, fill: "#2b2236" }, tag);
      el("text", { x: 55, y: 44.5, "text-anchor": "middle", "font-size": 16, "font-weight": 900, fill: "#fff" }, tag).textContent = floor.label;
    }

    const rooms = el("g", {}, root);
    floor.rooms.forEach((r) => drawRoom(rooms, r, C));

    // 🚩 본부 표시
    const hqRoom = floor.rooms.find((r) => r.id === HQ.room);
    if (hqRoom) {
      const pw = C ? 186 : 104, ph = C ? 44 : 34, fs = C ? 31 : 17;
      const px = Math.min(hqRoom.x + hqRoom.w / 2 - pw / 2, 996 - pw), py = hqRoom.y - ph - 4;
      const g = el("g", { class: "hq-pin" }, root);
      el("rect", { x: px, y: py, width: pw, height: ph, rx: ph / 2, fill: "#7c5cff", stroke: "#fff", "stroke-width": 3 }, g);
      el("text", { x: px + pw / 2, y: py + ph / 2 + fs * 0.36, "text-anchor": "middle", "font-size": fs, "font-weight": 900, fill: "#fff" }, g).textContent = "🚩 본부";
    }
  }

  /* ---------- 전체 지도의 본관 (층별 띠) ---------- */
  function drawMainBuilding(parent, p) {
    const { x, y, w, h } = p;
    const roofH = 26;
    el("path", { d: `M ${x - 10} ${y + roofH} L ${x + 24} ${y} L ${x + w - 24} ${y} L ${x + w + 10} ${y + roofH} Z`, fill: "#2b2236" }, parent);
    el("text", { x: x + w / 2, y: y + 18, "text-anchor": "middle", "font-size": 14, "font-weight": 900, fill: "#fff" }, parent)
      .textContent = w < 360 ? "🏫 본관 · 층을 눌러 보세요" : "🏫 본관  ·  층을 눌러 보세요";
    el("rect", { x, y: y + roofH, width: w, height: h - roofH, rx: 8, fill: "#fff1e0", stroke: "#e9cfae", "stroke-width": 2, filter: "url(#plateShadow)" }, parent);

    const floors = [...FLOORS].reverse(); // 4층이 위
    const bandH = (h - roofH - 8) / floors.length;
    floors.forEach((f, i) => {
      const by = y + roofH + 5 + i * bandH;
      const booths = uniqueByNo(f.rooms.flatMap((r) => byRoom[r.id] || []));
      const linked = VIEWS.includes(f);
      const g = el("g", linked ? {
        class: "floor-link", "data-floor": f.id, tabindex: 0, role: "button",
        "aria-label": `본관 ${f.label} 지도 보기, 부스 ${booths.length}곳`,
      } : { class: "floor-off" }, parent);
      el("rect", { class: "shape", x: x + 6, y: by, width: w - 12, height: bandH - 5, rx: 10, fill: "#ffffff", stroke: "#f0dcc4", "stroke-width": 1.5 }, g);
      const mid = by + (bandH - 5) / 2;
      el("rect", { x: x + 14, y: mid - 13, width: 50, height: 26, rx: 13, fill: booths.length ? "#ff6b5b" : "#c9bcb0" }, g);
      el("text", { x: x + 39, y: mid + 5, "text-anchor": "middle", "font-size": 14, "font-weight": 900, fill: "#fff" }, g).textContent = f.label;
      const hasHQ = f.rooms.some((r) => r.id === HQ.room);
      const left = x + 76;
      if (hasHQ) {
        // 본부는 같은 교실에 있는 부스 그림과 한 묶음으로 보여 줌 (예: 📸 🚩 본부)
        const inHQ = (b) => (byRoom[HQ.room] || []).includes(b);
        const pillW = 60;
        const slot = Math.min(23, (w - 76 - 64 - pillW - 10) / Math.max(booths.length, 1));
        const put = (b, ex) => el("text", { x: ex + slot / 2, y: mid + 6.5, "text-anchor": "middle", "font-size": (slot / 1.28).toFixed(1) }, g).textContent = b.emoji;
        const at = booths.findIndex(inHQ);
        const before = at < 0 ? booths : booths.slice(0, at);
        const same = booths.filter(inHQ);
        const after = booths.filter((b) => !before.includes(b) && !same.includes(b));
        let cx = left;
        before.forEach((b) => { put(b, cx); cx += slot; });
        cx += 3;
        const groupW = same.length * slot + pillW + 7;
        el("rect", { x: cx, y: mid - 14, width: groupW, height: 28, rx: 14, fill: "#ece6ff", stroke: "#7c5cff", "stroke-width": 1.5 }, g);
        same.forEach((b, k) => put(b, cx + 5 + k * slot));
        const px = cx + groupW - pillW;
        el("rect", { x: px, y: mid - 14, width: pillW, height: 28, rx: 14, fill: "#7c5cff" }, g);
        el("text", { x: px + pillW / 2, y: mid + 4.5, "text-anchor": "middle", "font-size": 12.5, "font-weight": 900, fill: "#fff" }, g).textContent = "🚩 본부";
        cx += groupW + 3;
        after.forEach((b) => { put(b, cx); cx += slot; });
      } else {
        const emojiFs = Math.min(18, (w - 76 - 64) / (Math.max(booths.length, 1) * 1.2));
        el("text", { x: left, y: mid + 6.5, "font-size": emojiFs.toFixed(1) }, g).textContent = booths.map((b) => b.emoji).join("");
      }
      if (!booths.length) {
        el("text", { x: x + 76, y: mid + 5, "font-size": 13, "font-weight": 600, fill: "#b3a79b" }, g).textContent = "부스 없음";
      }
      el("text", { x: x + w - 18, y: mid + 5, "text-anchor": "end", "font-size": 13, "font-weight": 800, fill: booths.length ? "#ff6b5b" : "#b3a79b" }, g)
        .textContent = booths.length ? `${booths.length}곳 ›` : linked ? "›" : "";
    });
  }

  /* ---------- 전체 지도 그리기 ---------- */
  function drawOutdoor(svg) {
    const V = isPhone();
    const root = el("g", { class: "fade-in" }, svg);
    el("rect", V ? { x: 6, y: 6, width: 348, height: 588, rx: 20, fill: "url(#grass)" } : { x: 8, y: 8, width: 984, height: 324, rx: 22, fill: "url(#grass)" }, root);
    // 길
    el("path", {
      d: V ? "M 97 300 L 97 312 L 263 312 L 263 300 M 180 290 L 180 480"
           : "M 150 236 Q 150 244 175 244 L 860 244 Q 880 244 880 236 M 530 236 L 530 252",
      fill: "none", stroke: "#f4e3c8", "stroke-width": 14, "stroke-linecap": "round",
    }, root);
    // 나무
    const trees = V
      ? [[22, 300], [338, 300], [24, 585], [336, 585], [180, 585]]
      : [[40, 290], [85, 305], [300, 300], [760, 300], [805, 290], [950, 280], [965, 310], [285, 40], [775, 40], [960, 40], [40, 40]];
    trees.forEach(([tx, ty], i) => {
      el("circle", { cx: tx, cy: ty, r: 12 + (i % 3) * 3, fill: i % 2 ? "#9fd88f" : "#8bcf7a" }, root);
    });

    const places = el("g", {}, root);
    OUTDOOR.places.forEach((p) => {
      if (V) p = { ...p, ...p.phone };
      if (p.kind === "main") { drawMainBuilding(places, p); return; }
      const booths = byRoom[p.id] || [];
      const g = el("g", {
        class: "room booth", "data-id": p.id, tabindex: 0, role: "button",
        "aria-label": `${p.name}: ${booths.map((b) => b.club).join(", ")}`,
      }, places);
      const { x, y, w, h } = p;
      const cx = x + w / 2, cy = y + h / 2;

      const cat = CATEGORIES[booths[0]?.cat || "sports"];
      el("rect", { class: "halo", x, y, width: w, height: h, rx: 16, fill: "none", stroke: cat.color, "stroke-width": 4 }, g);
      if (p.kind === "field") {
        el("rect", { class: "shape", x, y, width: w, height: h, rx: 12, fill: "#5cc06a", stroke: cat.color, "stroke-width": 3, filter: "url(#boothShadow)" }, g);
        el("rect", { x: x + 10, y: y + 10, width: w - 20, height: h - 20, rx: 4, fill: "none", stroke: "#fff", "stroke-width": 2, opacity: 0.8 }, g);
        el("line", { x1: cx, x2: cx, y1: y + 10, y2: y + h - 10, stroke: "#fff", "stroke-width": 2, opacity: 0.8 }, g);
        el("circle", { cx, cy, r: 14, fill: "none", stroke: "#fff", "stroke-width": 2, opacity: 0.8 }, g);
        el("rect", { x: cx - 92, y: cy - 17, width: 184, height: 34, rx: 17, fill: "#fff" }, g);
        el("text", { x: cx, y: cy + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 900, fill: "#2b2236" }, g)
          .textContent = `${booths.map((b) => b.emoji).join("")} ${p.name} · ${booths.map((b) => b.short).join(", ")}`;
      } else {
        el("rect", { class: "shape", x, y, width: w, height: h, rx: 16, fill: cat.soft, stroke: cat.color, "stroke-width": 3, filter: "url(#boothShadow)" }, g);
        // 지붕
        el("path", { d: `M ${x + 10} ${y + 2} L ${cx} ${y - 22} L ${x + w - 10} ${y + 2} Z`, fill: cat.color, opacity: 0.9 }, g);
        // 리본(예: 오후 프로그램)이 있으면 이름과 동아리 목록 사이에 넣음
        const R = p.ribbon ? 16 : 0;
        el("text", { x: cx, y: cy - 12 - R, "text-anchor": "middle", "font-size": Math.min(32, (w - 16) / (booths.length * 1.15)) }, g).textContent = booths.map((b) => b.emoji).join("");
        el("text", { x: cx, y: cy + 22 - R, "text-anchor": "middle", "font-size": 20, "font-weight": 900, fill: "#2b2236" }, g).textContent = p.name;
        if (p.ribbon) {
          const rw = Math.min(w - 14, 150), ry = cy + 14;
          const rib = el("g", { class: "ribbon" }, g);
          el("rect", { x: cx - rw / 2, y: ry, width: rw, height: 28, rx: 14, fill: "#ff3d6e", stroke: "#fff", "stroke-width": 2.5 }, rib);
          el("text", { x: cx, y: ry + 19, "text-anchor": "middle", "font-size": Math.min(14, (rw - 12) / 8), "font-weight": 900, fill: "#fff" }, rib).textContent = p.ribbon;
        }
        multiText(g, booths.map((b) => b.short).join(" · "), cx, cy + 44 + R, w - 8, 12, { "font-weight": 700, fill: cat.color });
      }
      const badge = el("g", { class: "badge" }, g);
      el("circle", { cx: x + w - 6, cy: y + 6, r: 13, fill: cat.color, stroke: "#fff", "stroke-width": 3 }, badge);
      el("text", { x: x + w - 6, y: y + 10.5, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: "#fff" }, badge)
        .textContent = booths.length > 1 ? `+${booths.length}` : booths[0].no;
    });

    el("text", V ? { x: 180, y: 560, "text-anchor": "middle", "font-size": 11, fill: "#5f8f55", "font-weight": 600 }
                 : { x: 980, y: 322, "text-anchor": "end", "font-size": 11, fill: "#5f8f55", "font-weight": 600 }, root)
      .textContent = "※ 개략도로, 실제 위치와 다를 수 있어요";
  }

  /* ---------- 화면 전환 ---------- */
  function setView(id, { keepSelection = false } = {}) {
    const view = VIEWS.find((v) => v.id === id) || VIEWS[0];
    currentView = view;
    if (!keepSelection) selectedId = null;

    document.querySelectorAll(".floor-tab").forEach((t) => t.setAttribute("aria-selected", t.dataset.id === view.id));
    const isOverview = view.id === "out";
    const isHQ = view.id === "hq";
    const isSchedule = view.id === "schedule";
    const isPage = isHQ || isSchedule; // 지도 없이 내용만 보여 주는 탭
    $("#mapScroll").hidden = isPage;
    $("#legend").hidden = isPage;
    $("#placeholder").hidden = !isPage;
    if (isHQ) renderHQ();
    if (isSchedule) renderSchedule();
    $("#floorTitle").textContent = isOverview ? "학교 전체 지도" : isHQ ? "축제 본부" : isSchedule ? "축제 일정표" : `본관 ${view.label}`;
    $("#mapHint").innerHTML = isOverview
      ? `부스·공연 <b>${ALL.length}</b>곳`
      : isPage ? "" : `부스 <b>${countIn(view)}</b>곳`;
    $("#backBtn").hidden = isOverview;
    $(".swipe-hint").classList.toggle("off", isOverview);

    const svg = $("#map");
    svg.innerHTML = "";
    const V = isPhone();
    svg.setAttribute("viewBox", isOverview ? (V ? "0 0 360 600" : "0 0 1000 340") : (V ? "6 26 994 316" : "0 0 1000 340"));
    svg.classList.toggle("phone", V);
    renderFloorBooths(view);
    defs(svg);
    if (isOverview) drawOutdoor(svg);
    else if (view.rooms) drawFloor(svg, view);
    applySelection();
  }

  /* ---------- 본부 · 일정표 ---------- */
  const comingSoon = (emoji, title, text) =>
    `<div class="soon"><span class="soon-emoji">${emoji}</span><b>${title}</b><span class="soon-tag">추후 입력 예정</span><p>${text}</p></div>`;

  function eventHTML() {
    const e = EVENT;
    const stamps = Array.from({ length: e.stamps }, (_, i) => `<span class="stamp ${i < 3 ? "on" : ""}" style="--r:${(i * 37) % 24 - 12}deg">${i < 3 ? "★" : i + 1}</span>`).join("");
    return `
      <article class="event" id="event">
        <p class="ev-label">${e.label}</p>
        <p class="ev-slogan">${e.slogan}</p>
        <h3 class="ev-title">${e.title}</h3>
        <p class="ev-hook">${e.hook}</p>
        <div class="ev-stamps" aria-hidden="true">${stamps}</div>
        <h4 class="ev-h">참여 방법</h4>
        <ol class="ev-steps">${e.steps.map((s, i) => `<li><span class="ev-n">${"①②③④⑤⑥⑦⑧⑨"[i]}</span><span class="ev-e">${s.emoji}</span><span>${s.text}</span></li>`).join("")}</ol>
        <p class="ev-hl">🎟️ ${e.highlight}</p>
        <p class="ev-prize">🎁 ${e.prize}</p>
        <ul class="ev-notes">${e.notes.map((n) => `<li>※ ${n}</li>`).join("")}</ul>
        <p class="ev-closing">${e.closing.replace(/\n/g, "<br>")}</p>
        <p class="ev-from">${e.from}</p>
      </article>`;
  }

  function renderHQ() {
    const box = $("#placeholder");
    box.innerHTML = `
      <div class="hq-main">
        <span class="hq-flag">🚩</span>
        <b>축제 본부</b>
        <span class="hq-loc">📍 ${HQ.place}</span>
        <button class="hq-go" id="hqGo">지도에서 보기 →</button>
      </div>` +
      (HQ.items.length
        ? HQ.items.map((it) => `
          <div class="hq-item"><span class="soon-emoji">${it.emoji || "🚩"}</span>
            <div><b>${it.title}</b>${it.place ? `<span class="hq-place">📍 ${it.place}</span>` : ""}<p>${it.desc || ""}</p></div>
          </div>`).join("")
        : EVENT ? "" : `<p class="hq-soon"><span class="soon-tag">추후 입력 예정</span> 본부 안내는 곧 올라올 예정이에요.</p>`) +
      (EVENT ? eventHTML() : "");
    $("#hqGo").addEventListener("click", () => {
      const info = roomIndex[HQ.room];
      setView(info.view.id);
      selectedId = HQ.room;
      applySelection();
      scrollRoomIntoView(HQ.room);
    });
  }

  function renderSchedule() {
    const box = $("#placeholder");
    if (!SCHEDULE.length) {
      const d = FESTIVAL.date;
      const cal = `<span class="cal"><i>${d.month}월</i><b>${d.day}</b><small>${d.weekday}요일</small></span>`;
      box.innerHTML = comingSoon(cal, "축제 일정표", `축제는 <b>${d.month}월 ${d.day}일 (${d.weekday})</b>이에요.<br>시간별 일정은 곧 올라올 예정이에요.`);
      return;
    }
    const d = FESTIVAL.date;
    const br = (t) => t.replace(/\n/g, "<br>");
    const row = (p, it, i) => `
      <tr class="${it.star ? "star" : ""}">
        ${i ? "" : `<th class="part" scope="rowgroup" rowspan="${p.items.length}"><i aria-hidden="true">${p.emoji}</i>${br(p.part)}</th>`}
        <td class="w"><i aria-hidden="true">${it.emoji}</i> ${it.title}</td>
        ${p.place ? (i ? "" : `<td class="p" rowspan="${p.items.length}">${br(p.place)}</td>`) : `<td class="p">${it.place || ""}</td>`}
        <td class="t"><b>${it.time}~${it.end || ""}</b>${it.min ? `<small>${it.min}분</small>` : ""}</td>
      </tr>`;
    box.innerHTML = `<p class="sch-date">🎄 ${d.month}월 ${d.day}일 (${d.weekday})</p>
      <table class="sch">
        <thead><tr><th></th><th>일정</th><th>장소</th><th>시간</th></tr></thead>
        ${SCHEDULE.map((p) => `<tbody class="${p.tone}">${p.items.map((it, i) => row(p, it, i)).join("")}</tbody>`).join("")}
      </table>`;
  }

  /* ---------- 지도 아래: 이 층의 부스 카드 ---------- */
  function renderFloorBooths(view) {
    const box = $("#floorBooths");
    if (!view.rooms) { box.hidden = true; box.innerHTML = ""; return; }
    const booths = view.rooms.flatMap((r) => byRoom[r.id] || []).sort((a, b) => a.no - b.no);
    box.hidden = booths.length === 0;
    box.innerHTML = `<p class="fb-head">${view.label} 부스 ${uniqueByNo(booths).length}곳 · 누르면 위치와 설명이 나와요</p>` +
      booths.map((b) => {
        const cat = CATEGORIES[b.cat];
        return `<button class="fb-card" data-room="${b.room}" style="--c:${cat.color};--soft:${cat.soft}">
          <span class="fb-no">${b.no}</span>
          <span class="fb-emoji">${b.emoji}</span>
          <span class="fb-text"><b>${b.club}</b><small>${subtitle(b)}</small></span>
          <span class="fb-place">${b.place}</span>
        </button>`;
      }).join("") +
      (view.rooms.some((r) => r.id === HQ.room)
        ? `<button class="fb-card" data-room="${HQ.room}" style="--c:#7c5cff;--soft:#ece6ff">
            <span class="fb-no">🚩</span><span class="fb-text"><b>축제 본부</b><small>${HQ.place}</small></span>
            <span class="fb-place">${roomIndex[HQ.room].room.name.replace(/\n/g, "")}</span></button>`
        : "");
  }
  $("#floorBooths").addEventListener("click", (e) => {
    const card = e.target.closest(".fb-card");
    if (!card) return;
    const id = card.dataset.room;
    selectedId = id;
    applySelection();
    $("#mapScroll").scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => openSheet(id), 450);
  });

  function applySelection() {
    document.querySelectorAll("#map .room").forEach((g) => g.classList.toggle("selected", g.dataset.id === selectedId));
  }

  function scrollRoomIntoView(id) {
    const g = document.querySelector(`#map [data-id="${id}"]`);
    if (g) g.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  }

  /* ---------- 상세 시트 ---------- */
  function detailHTML(b) {
    const cat = CATEGORIES[b.cat];
    const no = typeof b.no === "number" ? `부스 ${b.no}` : b.no;
    return `
      <article class="detail" style="--c:${cat.color};--soft:${cat.soft}" data-emoji="${b.emoji}">
        <div class="detail-tags">
          <span class="tag solid">${no}</span>
          <span class="tag">${cat.label}</span>
          ${b.cat === "stage" ? '<span class="tag pm">🌇 오후 프로그램</span>' : ""}
        </div>
        <h4><span>${b.emoji}</span>${b.club}</h4>
        <p class="title">${b.title}</p>
        <p class="desc">${b.desc}</p>
        <dl>
          <dt>장소</dt><dd>${b.place}</dd>
        </dl>
      </article>`;
  }

  function openSheet(roomId) {
    const booths = byRoom[roomId];
    const info = roomIndex[roomId];
    if (!booths || !info) return;
    $("#sheetFloor").textContent = info.view.id === "out" ? "야외 · 별관" : `본관 ${info.view.label}`;
    $("#sheetPlace").textContent = booths[0].place;
    const ribbon = OUTDOOR.places.find((p) => p.id === roomId)?.ribbon;
    $("#sheetBody").innerHTML =
      (roomId === HQ.room ? `<div class="hq-banner">🚩 축제 본부(학생회 부스)도 이곳에 있어요${EVENT ? `<small>📮 ${EVENT.title} 응모함이 여기 있어요</small>` : ""}</div>` : "") +
      (ribbon ? `<div class="pm-banner">${ribbon}<small>문예회관 무대 공연</small></div>` : "") +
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
    if (scroll) scrollRoomIntoView(id);
    setTimeout(() => openSheet(id), scroll ? 600 : 0);
  }

  /* ---------- 지도 이벤트 ---------- */
  function handleMapActivate(target) {
    const fl = target.closest("[data-floor]");
    if (fl) {
      setView(fl.dataset.floor);
      $(".map-card").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const g = target.closest(".room");
    if (!g) return;
    const id = g.dataset.id;
    if (byRoom[id]) { selectRoom(id); return; }
    const name = roomIndex[id]?.room.name.replace(/\n/g, " ");
    if (name) toast(`${name} · 이곳엔 부스가 없어요`);
  }
  $("#map").addEventListener("click", (e) => handleMapActivate(e.target));
  $("#map").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleMapActivate(e.target); }
  });
  $("#backBtn").addEventListener("click", () => setView("out"));
  phoneQuery.addEventListener("change", () => currentView && setView(currentView.id, { keepSelection: true }));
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
      const n = v.id === "out" ? 0 : countIn(v);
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
          <h4>${b.club}${b.cat === "stage" ? ' <em class="pm-chip">🌇 오후</em>' : ""}</h4>
          <p>${subtitle(b)}</p>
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
  $("#heroDate").textContent = `📆 ${FESTIVAL.date.month}월 ${FESTIVAL.date.day}일 (${FESTIVAL.date.weekday})`;
  $("#statBooths").textContent = uniqueByNo(BOOTHS).length;
  $("#statStages").textContent = STAGES.length;
  $("#statPlaces").textContent = new Set(ALL.map((b) => b.room)).size;
  if (EVENT) {
    const banner = $("#eventBanner");
    banner.hidden = false;
    banner.innerHTML = `<span class="eb-emoji">🎟️</span>
      <span class="eb-text"><small>학생회 특별 이벤트</small><b>${EVENT.title}</b><em>스탬프 ${EVENT.stamps}개 모으고 경품 응모!</em></span>
      <span class="eb-go">자세히 ›</span>`;
    banner.addEventListener("click", () => {
      setView("hq");
      setTimeout(() => $("#event").scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    });
  }
  buildTabs();
  buildLegend();
  buildChips();
  renderList();

  const hashRoom = decodeURIComponent(location.hash.slice(1));
  if (roomIndex[hashRoom]) {
    setView(roomIndex[hashRoom].view.id);
    if (byRoom[hashRoom]) selectRoom(hashRoom, { scroll: true });
  } else {
    setView("out");
  }
})();
