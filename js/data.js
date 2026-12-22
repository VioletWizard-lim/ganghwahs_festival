/* =========================================================
 * 2026 마리마당 축제 — 데이터 파일
 * 부스 정보나 교실 배치를 바꾸려면 이 파일만 수정하면 됩니다.
 * ========================================================= */

// 웹앱은 공개 인터넷에 올라가므로 학생·교사 이름은 넣지 않습니다.

const FESTIVAL = {
  name: "2026 마리마당 축제",
  school: "강화고등학교",
  subtitle: "동아리 부스 안내 지도",
  date: { month: 12, day: 24, weekday: "목" }, // 축제 날짜 (첫 화면 · 일정표에 표시)
};

const CATEGORIES = {
  science: { label: "과학", color: "#0ea5a4", soft: "#d5f5f1" },
  it:      { label: "IT·게임", color: "#7c5cff", soft: "#e9e3ff" },
  exp:     { label: "체험", color: "#f97316", soft: "#ffe8d6" },
  art:     { label: "전시·영상", color: "#ec4899", soft: "#fde2f0" },
  human:   { label: "인문·사회", color: "#2f7cf6", soft: "#dde9ff" },
  sports:  { label: "스포츠", color: "#22a35a", soft: "#daf5e4" },
  stage:   { label: "공연", color: "#e0a100", soft: "#fff1c7" },
};

/* ---------- 1부: 동아리 부스 ---------- */
const BOOTHS = [
  // 한 동아리가 두 장소에서 하면, 같은 번호(no)로 장소마다 한 줄씩 적어요. (부스 수는 번호로 세요)
  { no: 1, club: "볼링크루", short: "볼링크루", emoji: "🎳", cat: "exp",
    title: "볼링크루 체험활동 · 음료서비스",
    desc: "거꾸로 볼링 체험 후 음료 교환권 받기",
    place: "학습 도움실1", room: "f1-learn1" },
  { no: 1, club: "볼링크루", short: "볼링크루", emoji: "🎳", cat: "exp",
    title: "볼링크루 체험활동 · 음료서비스",
    desc: "특수교육대상학생의 카페 실습을 통한 음료 제공",
    place: "학습 도움실2", room: "f1-learn2" },
  { no: 2, club: "아키텍", short: "아키텍", emoji: "🏛️", cat: "art",
    title: "건축물 모형 전시 및 친환경 가상 도시 설계 영상 시현",
    desc: "시대별 성당 건축물 및 재해 대응 건축 모형 전시, 친환경 가상 도시 설계 영상 상영",
    place: "진로활동실", room: "f1-career" },
  { no: 3, club: "미술반", short: "미술반", emoji: "🎨", cat: "art",
    title: "예술 작품 전시회",
    desc: "개인 포트폴리오 및 미술 작품 전시, 작품 제작 과정 소개",
    place: "중앙현관", room: "f1-entrance" },
  { no: 4, club: "오비탈", short: "오비탈", emoji: "🧪", cat: "science",
    title: "오비탈라버린 삼대장",
    desc: "과학적 원리를 활용한 변색 손난로, 슈링클스 키링 및 솜사탕 만들기 체험",
    place: "1층 화학생물실험실", room: "f1-chem" },
  { no: 5, club: "알고", short: "알고", emoji: "💻", cat: "it",
    title: "프로그램 시연",
    desc: "학생 자체 개발 프로그램 전시 및 시연·체험",
    place: "컴퓨터실", room: "f2-computer" },
  { no: 6, club: "헬로월드 (코딩동아리)", short: "헬로월드", emoji: "🌐", cat: "it",
    title: "Hello, World! 학생 개발자 작품 시연회",
    desc: "웹앱 및 AI 활용 프로그램 등 자체 개발 작품 전시 및 체험",
    place: "컴퓨터실", room: "f2-computer" },
  { no: 7, club: "피지컬성장 연구회", short: "피지컬성장\n연구회", emoji: "💪", cat: "sports",
    title: "맨몸 운동 챌린지",
    desc: "맨몸 운동 체험 및 종목별 기록 측정, 운동 미션 수행",
    place: "1학년 1반", room: "f2-1-1" },
  { no: 8, club: "연기부, 프레임", short: "연기부\n프레임", emoji: "🎬", cat: "art",
    title: "오즈의 마법사",
    desc: "학생 자체 제작 영상 상영 및 작품 관련 퀴즈, 감상 소감 작성",
    place: "1학년 2반", room: "f2-1-2" },
  { no: 9, club: "에듀링크", short: "에듀링크", emoji: "🎓", cat: "human",
    title: "영화로 보는 교육",
    desc: "교육 관련 영화 주요 장면 감상 및 교육적 쟁점 탐구 활동",
    place: "1학년 3반", room: "f2-1-3" },
  { no: 10, club: "프사이", short: "프사이", emoji: "🌬️", cat: "science",
    title: "터빈 블레이드 발전기 체험",
    desc: "풍력 발전 실험장치를 활용한 전기 생산 및 에너지 활용 체험",
    place: "1학년 4반", room: "f2-1-4" },
  { no: 11, club: "사회커넥션, 인문커넥션", short: "사회커넥션\n인문커넥션", emoji: "🗳️", cat: "human",
    title: "월드 오브 초이스 (인문 사회 전시 및 퀴즈 체험 부스)",
    desc: "미디어 관련 전시 및 퀴즈, 정치·법 관련 찬반 토론, 경제적 가치 판단 체험",
    place: "1학년 5반", room: "f2-1-5" },
  { no: 12, club: "메디컬, 바이언스", short: "메디컬\n바이언스", emoji: "🩸", cat: "science",
    title: "BLOOD&WELLNESS LAB: 혈액 속 과학을 탐구하고, 건강한 한 잔을 경험하다.",
    desc: "ABO 혈액형 판정 및 건강 관련 OX 퀴즈, 건강차 시음, 티코스터 만들기",
    place: "1학년 6반", room: "f2-1-6" },
  { no: 13, club: "스파크", short: "스파크", emoji: "🕹️", cat: "science",
    title: "강고 오락실",
    desc: "관성, 운동량, 충격량, 빛의 굴절 등 물리 법칙을 활용한 게임 체험",
    place: "2층 지능형 과학실", room: "f2-science" },
  { no: 14, club: "코어", short: "코어", emoji: "⚔️", cat: "it",
    title: "게임으로 서열정리하기 오이데",
    desc: "마인크래프트 모딩을 활용한 자체 제작 격투게임 및 미니게임 체험",
    place: "2학년 2반", room: "f3-2-2" },
  { no: 15, club: "큐이디", short: "큐이디", emoji: "🎲", cat: "it",
    title: "수학과 보드게임",
    desc: "다양한 수학과 관련된 보드게임들을 소개하고 시연한다.",
    place: "2학년 3반", room: "f3-2-3" },
  { no: 16, club: "글로벌언어 연구반", short: "글로벌언어\n연구반", emoji: "🗣️", cat: "human",
    title: "말이 되는 게임",
    desc: "다양한 언어의 단어와 표현을 활용한 카드게임 및 외국어 퀴즈 체험",
    place: "2학년 4반", room: "f3-2-4" },
  { no: 17, club: "영어시사 탐구부", short: "영어시사\n탐구부", emoji: "📰", cat: "human",
    title: "세계정치, 범죄인사이트, 영문학: 시대를 읽는 세가지 시선",
    desc: "국제정치, 영어, 범죄분석 분야의 영어 시사 기사 및 탐구 자료 전시",
    place: "2학년 5반", room: "f3-2-5" },
  { no: 18, club: "에고스펙트럼", short: "에고\n스펙트럼", emoji: "🧸", cat: "exp",
    title: "나만의 왁뿌볼 만들기",
    desc: "나만의 왁뿌볼 만들기 체험 및 지역사회 아동복지시설 나눔 활동",
    place: "2학년 6반", room: "f3-2-6" },
  { no: 19, club: "북토피아", short: "북토피아", emoji: "📚", cat: "human",
    title: "전시: 북토피아 1년살이 활동 전시 · 부스: 북토피아의 이상한 도서관",
    desc: "문학 작품 속 음료 체험, 독서 관련 퀴즈 및 게임, 간식 경매 활동",
    place: "도서관", room: "f3-library" },
  { no: 20, club: "온에어", short: "온에어", emoji: "📸", cat: "exp",
    title: "강고 네컷",
    desc: "포토부스를 활용한 네컷 사진 촬영 및 인화 체험",
    place: "열린마루", room: "f1-open" },
  { no: 21, club: "리바운드", short: "리바운드", emoji: "🏀", cat: "sports",
    title: "농구 챌린지",
    desc: "자유투 및 3점슛 챌린지, 3대3 농구 경기, 농구 규칙 OX 퀴즈",
    place: "강당", room: "out-gym" },
  { no: 22, club: "슈팅스타", short: "슈팅스타", emoji: "⚽", cat: "sports",
    title: "슈팅스타 어드벤쳐 (장애물 돌파 챌린지)",
    desc: "축구 드리블, 장애물 돌파 및 슈팅 미션 체험",
    place: "풋살장", room: "out-futsal" },
];

/* ---------- 오후 프로그램: 문예회관 공연 ---------- */
const STAGES = [
  { no: "공연 1", club: "특수학급", short: "특수학급", emoji: "🎵", cat: "stage",
    title: "플롯 앙상블", desc: "특수교육대상학생의 플롯 합주 공연",
    place: "문예회관", room: "out-hall" },
  { no: "공연 2", club: "밴드부", short: "밴드부", emoji: "🎸", cat: "stage",
    title: "공연", desc: "다양한 장르의 대중음악 연주 공연",
    place: "문예회관", room: "out-hall" },
  { no: "공연 3", club: "태권브이", short: "태권브이", emoji: "🥋", cat: "stage",
    title: "태권무", desc: "음악에 맞춘 단체 태권무 공연 및 개인·단체 격파 시범",
    place: "문예회관", room: "out-hall" },
];

/* ---------- 교실 및 특별실 배치도 ----------
 * 좌표계: viewBox 0 0 1000 340
 *  - 본관 동쪽 날개: x 260~990
 *    · 위쪽 부속실(화장실 등): y 45~105
 *    · 복도: y 110~148
 *    · 교실: y 152~282
 *  - 서쪽 날개(왼쪽 별동): x 20~230, 복도 y 172~200, 교실 y 204~314
 * kind: room(일반) | office(행정·부서) | wc | stairs | elev | entrance
 */
const MAIN_CORRIDOR = { x: 256, y: 110, w: 738, h: 38 };
const WEST_CORRIDOR = { x: 16, y: 172, w: 218, h: 28 };
const R = (y1 = 152, y2 = 282) => ({ y: y1, h: y2 - y1 });       // 동쪽 교실 줄
const W = { y: 204, h: 110 };                                      // 서쪽 교실 줄
const T = { y: 45, h: 60 };                                        // 위쪽 부속실 줄

const FLOORS = [
  {
    id: "f1", label: "1층", connector: false,
    rooms: [
      // 서쪽 별동
      { id: "f1-boiler", name: "지하\n보일러실", kind: "office", x: 70, y: 128, w: 80, h: 40 },
      { id: "f1-rest", name: "여직원휴게소", kind: "office", x: 20, y: 172, w: 210, h: 28 },
      { id: "f1-eunium", name: "은이음\n교실", kind: "room", x: 20, ...W, w: 80 },
      { id: "f1-soccer", name: "축구부", kind: "office", x: 100, ...W, w: 75 },
      { id: "f1-wc-w", name: "화장실", kind: "wc", x: 175, ...W, w: 55 },
      // 위쪽 부속실
      { id: "f1-wc", name: "화장실", kind: "wc", x: 471, ...T, w: 97 },
      { id: "f1-wc-m", name: "남직원\n화장실", kind: "wc", x: 568, ...T, w: 44 },
      { id: "f1-wc-f", name: "여직원\n화장실", kind: "wc", x: 612, ...T, w: 47 },
      { id: "f1-elev", name: "승강기", kind: "elev", x: 700, y: 35, w: 34, h: 70 },
      // 교실 줄
      { id: "f1-learn1", name: "학습\n도움실1", kind: "room", x: 260, ...R(), w: 76 },
      { id: "f1-west", name: "서쪽\n입구", kind: "entrance", x: 336, ...R(), w: 39 },
      { id: "f1-learn2", name: "학습\n도움실2", kind: "room", x: 375, ...R(), w: 97 },
      { id: "f1-open", name: "열린마루", kind: "room", x: 472, ...R(), w: 88 },
      { id: "f1-career", name: "진로활동실", kind: "room", x: 560, ...R(), w: 97 },
      { id: "f1-entrance", name: "중앙\n현관", kind: "entrance", x: 657, ...R(152, 312), w: 41 },
      { id: "f1-admin", name: "행정실", kind: "office", x: 698, ...R(), w: 66 },
      { id: "f1-principal", name: "교장실", kind: "office", x: 764, ...R(), w: 53 },
      { id: "f1-health", name: "보건실", kind: "office", x: 817, ...R(), w: 52 },
      { id: "f1-east", name: "동쪽\n입구", kind: "entrance", x: 869, ...R(), w: 39 },
      { id: "f1-chem", name: "화학생물\n실험실", kind: "room", x: 908, ...R(), w: 82 },
    ],
  },
  {
    id: "f2", label: "2층", connector: true,
    rooms: [
      { id: "f2-computer", name: "컴퓨터실", kind: "room", x: 20, ...W, w: 74 },
      { id: "f2-1-1", name: "1-1", kind: "room", x: 94, ...W, w: 60 },
      { id: "f2-safety", name: "안전생활부\n체육예술부", kind: "office", x: 154, ...W, w: 48 },
      { id: "f2-wc-w", name: "화장실", kind: "wc", x: 202, ...W, w: 28 },
      { id: "f2-wc", name: "화장실", kind: "wc", x: 469, ...T, w: 85 },
      { id: "f2-wc-f", name: "여직원\n화장실", kind: "wc", x: 554, ...T, w: 53 },
      { id: "f2-print", name: "인쇄실", kind: "office", x: 607, ...T, w: 44 },
      { id: "f2-1-2", name: "1-2", kind: "room", x: 260, ...R(), w: 108 },
      { id: "f2-1-3", name: "1-3", kind: "room", x: 368, ...R(), w: 91 },
      { id: "f2-1-4", name: "1-4", kind: "room", x: 459, ...R(), w: 85 },
      { id: "f2-office", name: "본교무실\n교무기획부·교육과정부\n교육연구부·인문국제부\n정의융합부", kind: "office", x: 544, ...R(), w: 142 },
      { id: "f2-archive", name: "서고", kind: "office", x: 686, ...R(152, 200), w: 47 },
      { id: "f2-broadcast", name: "방송실", kind: "office", x: 686, ...R(200, 282), w: 47 },
      { id: "f2-1-5", name: "1-5", kind: "room", x: 733, ...R(), w: 76 },
      { id: "f2-1-6", name: "1-6", kind: "room", x: 809, ...R(), w: 76 },
      { id: "f2-stairs", name: "", kind: "stairs", x: 885, ...R(), w: 25 },
      { id: "f2-science", name: "지능형\n과학실", kind: "room", x: 910, ...R(), w: 80 },
    ],
  },
  {
    id: "f3", label: "3층", connector: true,
    rooms: [
      { id: "f3-2-1", name: "2-1", kind: "room", x: 20, ...W, w: 60 },
      { id: "f3-2-2", name: "2-2", kind: "room", x: 80, ...W, w: 64 },
      { id: "f3-grade", name: "1학년부\n2학년부", kind: "office", x: 144, ...W, w: 56 },
      { id: "f3-wc-w", name: "화장실", kind: "wc", x: 200, ...W, w: 30 },
      { id: "f3-wc", name: "화장실", kind: "wc", x: 476, ...T, w: 86 },
      { id: "f3-wc-f", name: "여직원\n화장실", kind: "wc", x: 562, ...T, w: 55 },
      { id: "f3-counsel", name: "학생\n상담실", kind: "office", x: 650, ...T, w: 75 },
      { id: "f3-2-3", name: "2-3", kind: "room", x: 260, ...R(), w: 106 },
      { id: "f3-2-4", name: "2-4", kind: "room", x: 366, ...R(), w: 84 },
      { id: "f3-2-5", name: "2-5", kind: "room", x: 450, ...R(), w: 78 },
      { id: "f3-2-6", name: "2-6", kind: "room", x: 528, ...R(), w: 88 },
      { id: "f3-wee", name: "위클래스", kind: "office", x: 616, ...R(), w: 65 },
      { id: "f3-library", name: "청람제도서관", kind: "room", x: 681, ...R(), w: 200 },
      { id: "f3-stairs", name: "", kind: "stairs", x: 881, ...R(), w: 25 },
      { id: "f3-future", name: "미래\n교실", kind: "room", x: 906, ...R(), w: 84 },
    ],
  },
  {
    id: "f4", label: "4층", connector: true,
    rooms: [
      { id: "f4-3-1", name: "3-1", kind: "room", x: 20, ...W, w: 70 },
      { id: "f4-3-2", name: "3-2", kind: "room", x: 90, ...W, w: 70 },
      { id: "f4-3-3", name: "3-3", kind: "room", x: 160, ...W, w: 70 },
      { id: "f4-wc", name: "화장실", kind: "wc", x: 478, ...T, w: 93 },
      { id: "f4-wc-f", name: "여직원\n화장실", kind: "wc", x: 571, ...T, w: 47 },
      { id: "f4-grades", name: "성적\n처리실", kind: "office", x: 618, ...T, w: 60 },
      { id: "f4-grade3", name: "3학년부", kind: "office", x: 260, ...R(), w: 88 },
      { id: "f4-stairs-w", name: "", kind: "stairs", x: 348, ...R(), w: 18 },
      { id: "f4-3-4", name: "3-4", kind: "room", x: 366, ...R(), w: 84 },
      { id: "f4-3-5", name: "3-5", kind: "room", x: 450, ...R(), w: 74 },
      { id: "f4-ai", name: "AI·디지털부\n기숙사운영부", kind: "office", x: 524, ...R(), w: 93 },
      { id: "f4-learn", name: "협력배움실", kind: "room", x: 617, ...R(), w: 112 },
      { id: "f4-3-6", name: "3-6", kind: "room", x: 729, ...R(), w: 74 },
      { id: "f4-art", name: "미술실", kind: "room", x: 803, ...R(), w: 71 },
      { id: "f4-stairs-e", name: "", kind: "stairs", x: 874, ...R(), w: 22 },
      { id: "f4-music", name: "음악실", kind: "room", x: 896, ...R(), w: 94 },
    ],
  },
];

/* 전체 지도 (첫 화면, 개략도 — 실제 위치와 다를 수 있어요)
 * 본관은 층별 띠로 그려지고, 층을 누르면 그 층 지도로 이동합니다.
 * phone: 휴대폰(세로 화면, viewBox 0 0 360 600)에서 쓰는 위치 */
const OUTDOOR = {
  id: "out", label: "전체 지도",
  places: [
    { id: "out-main", name: "본관", kind: "main", x: 315, y: 18, w: 430, h: 218,
      phone: { x: 18, y: 20, w: 324, h: 270 } },
    { id: "out-gym", name: "강당", kind: "gym", x: 790, y: 80, w: 180, h: 150,
      phone: { x: 190, y: 336, w: 152, h: 144 } },
    { id: "out-hall", name: "문예회관", kind: "hall", ribbon: "🌇 오후 프로그램", x: 35, y: 80, w: 235, h: 150,
      phone: { x: 18, y: 336, w: 152, h: 144 } },
    { id: "out-futsal", name: "풋살장", kind: "field", x: 360, y: 252, w: 340, h: 72,
      phone: { x: 18, y: 486, w: 324, h: 62 } },
  ],
};

/* ---------- 본부 ----------
 * room: 본부가 있는 교실(지도에 🚩 표시), place: 화면에 보여 줄 위치
 * 자세한 안내가 정해지면 items 에 적어 주세요. 비어 있으면 "추후 입력 예정"으로 보여요.
 * 예) { emoji: "📢", title: "분실물 센터", desc: "잃어버린 물건은 본부로 와 주세요" } */
const HQ = {
  id: "hq", label: "본부",
  room: "f1-open", place: "본관 1층 열린마루",
  items: [],
};

/* ---------- 일정표 ----------
 * 표 왼쪽 칸(1부 / 점심시간 및 이동 / 2부)별로 묶여 있어요. 시간이나 내용이 바뀌면 여기만 고치면 돼요.
 * end 를 비우면 "16:00~" 처럼 보이고, SCHEDULE = []; 로 바꾸면 "추후 입력 예정"으로 보여요.
 * place: 부 전체 장소가 같으면 부에, 다르면 일정마다 적어요. star: true → 강조 */
const SCHEDULE = [
  { part: "1부", emoji: "🌞", tone: "am", items: [
    { time: "8:40", end: "9:00", min: 20, emoji: "📋", title: "출결 확인, 안전교육, 행사 안내", place: "강당" },
    { time: "9:00", end: "9:40", min: 40, emoji: "🛠️", title: "동아리 체험 부스 및 전시 준비", place: "교실" },
    { time: "9:40", end: "11:10", min: 90, emoji: "🎪", title: "자율형 공립고 2.0 동아리 체험 부스 및 전시 운영", place: "교실", star: true },
    { time: "11:10", end: "11:40", min: 30, emoji: "🧹", title: "동아리 체험 부스 정리", place: "교실" },
  ] },
  { part: "점심시간\n및 이동", emoji: "🍚", tone: "lunch", items: [
    { time: "11:40", end: "12:40", min: 60, emoji: "🍚", title: "점심시간", place: "급식실" },
    { time: "12:40", end: "13:00", min: 20, emoji: "🚶", title: "문예회관 이동 및 학급별 출결 확인", place: "학교 주변" },
  ] },
  { part: "2부", emoji: "🌇", tone: "pm", place: "문예\n회관", items: [
    { time: "13:20", end: "13:30", min: 10, emoji: "🎸", title: "강화고 밴드부 공연\u00a01" },
    { time: "13:30", end: "13:40", min: 10, emoji: "🎤", title: "개회사" },
    { time: "13:40", end: "13:50", min: 10, emoji: "🎤", title: "교장선생님 인사말" },
    { time: "13:50", end: "14:00", min: 10, emoji: "📽️", title: "개회사 및 장내 안내 동영상 (안전교육)" },
    { time: "14:00", end: "14:10", min: 10, emoji: "🎸", title: "강화고 밴드부 공연\u00a02" },
    { time: "14:10", end: "14:15", min: 5, emoji: "🎵", title: "학습 도움반 플룻 연주" },
    { time: "14:15", end: "14:25", min: 10, emoji: "🎬", title: "강화고 릴스 어워즈" },
    { time: "14:25", end: "15:15", min: 50, emoji: "🎭", title: "강화고 복면가왕", star: true },
    { time: "15:15", end: "15:30", min: 15, emoji: "❓", title: "퀴즈쇼" },
    { time: "15:30", end: "15:40", min: 10, emoji: "🥋", title: "태권도 시범" },
    { time: "15:40", end: "16:00", min: 20, emoji: "🕺", title: "팀별 장기 자랑 (랩,\u00a0댄스\u00a0등)" },
    { time: "16:00", emoji: "👋", title: "행사장 정리 및 귀가" },
  ] },
];

/* ---------- 학생회 특별 이벤트 (본부 탭 + 첫 화면 배너) ----------
 * 이벤트를 내리려면 EVENT = null; 로 바꾸면 돼요. */
const EVENT = {
  label: "2026 마리마당 축제 학생회 특별 이벤트",
  slogan: "도장 찍고, 행운 잡고!",
  title: "마리마당 STAMP TOUR",
  hook: "동아리 부스 체험만 해도 경품을 받을 기회가 생긴다고?!",
  stamps: 6,
  steps: [
    { emoji: "📄", text: "배부받은 스탬프 활동지 챙기기" },
    { emoji: "🎪", text: "다양한 동아리 부스를 방문하여 체험하기" },
    { emoji: "⭐", text: "체험을 완료하고 스탬프 6개 모으기" },
    { emoji: "✏️", text: "활동지에 학번과 이름 작성하기" },
    { emoji: "📮", text: "학생회 부스(1층 열린마루) 응모함에 넣기" },
  ],
  highlight: "스탬프 활동지가 곧 경품 응모권!",
  prize: "응모한 학생들을 대상으로 추첨을 통해 다양한 경품을 지급합니다!",
  notes: [
    "응모권은 1인 1매만 응모할 수 있으며 분실시 학생회 부스에서 재수령 가능합니다.",
    "동일한 부스의 스탬프는 중복으로 인정되지 않습니다.",
  ],
  closing: "즐거운 체험도 하고, 경품도 받고!\n행운의 주인공은 바로 여러분입니다.",
  from: "강화고등학교 학생회",
};
