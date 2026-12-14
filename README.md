# 🎪 2026 마리마당 축제 · 동아리 부스 안내 웹앱

학교 배치도에서 교실을 터치하면 그곳의 동아리 부스 설명이 나오는 축제 안내 웹앱입니다.
빌드 과정 없는 순수 HTML/CSS/JS 정적 사이트이며, GitHub Actions로 GitHub Pages에 자동 배포됩니다.

## 기능
- 층별(1~4층) + 야외·별관 지도, 부스가 있는 교실은 분야별 색과 이모지로 표시
- 교실을 터치하면 부스 상세(부스 제목, 활동 내용, 장소, 지도교사) 시트가 열림
- 전체 부스 목록 · 분야 필터 · 검색, 목록에서 누르면 지도 위치로 이동
- 모바일 우선 디자인 (지도 좌우 스와이프, 시트 아래로 끌어 닫기)
- `#f2-computer` 처럼 주소 뒤에 교실 id를 붙이면 바로 해당 부스가 열림 (QR 코드용)

## 배포 (처음 한 번)
1. 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 선택
2. `main` 브랜치에 push 하면 `.github/workflows/deploy.yml` 이 자동 실행되어 배포
   (Actions 탭에서 **Run workflow** 로 수동 실행도 가능)
3. 주소: `https://<계정>.github.io/ganghwahs_festival/`

## 내용 수정
모든 부스·교실 정보는 `js/data.js` 한 파일에 있습니다.
- 부스 추가/수정: `BOOTHS`, `STAGES` 배열 (`room` 값이 지도 교실 id)
- 교실 배치: `FLOORS` 배열의 좌표 (viewBox 0 0 1000 340 기준)
- 담당 학생 이름 표시: `SHOW_STUDENT_NAMES = true` 로 변경 (기본은 개인정보 보호를 위해 숨김)

## 로컬에서 보기
```bash
python3 -m http.server 8000
```
