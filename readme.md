# 웹페이지 PNG 캡처 Chrome 확장 프로그램

현재 활성 탭의 보이는 영역 또는 전체 페이지를 PNG 파일로 저장하는 Chrome Extension입니다.

## 주요 기능

- **현재 화면 캡처**: 보이는 영역을 즉시 PNG로 저장 (Ctrl+Shift+S)
- **전체 페이지 캡처**: 스크롤 포함 전체 페이지를 단일 PNG로 합성 (Ctrl+Shift+F)
- **영역 캡처**: CSS 셀렉터로 지정한 DOM 영역만 캡처
- **고정 요소 처리**: fixed/sticky 헤더 자동 숨김으로 중복 방지
- **로컬 전용**: 모든 처리는 클라이언트 측에서 수행, 네트워크 통신 없음
- **외부 의존성 없음**: runtime dependency 0개

## 기술 스택

- TypeScript 5.x (strict mode)
- Vite (번들러)
- Vitest + jsdom (테스트)
- Chrome Manifest V3
- Zero runtime dependencies

## 설치

### 개발 모드 (unpacked)

```bash
git clone https://github.com/chobocho/capture_page.git
cd capture_page
npm install
npm run build
```

1. Chrome에서 `chrome://extensions` 열기
2. "개발자 모드" 활성화
3. "압축해제된 확장 프로그램을 로드합니다" 클릭
4. `dist` 폴더 선택

## 개발

```bash
# 개발 모드 (파일 변경 시 자동 빌드)
npm run dev

# 프로덕션 빌드
npm run build

# 테스트 실행
npm test

# 테스트 감시 모드
npm run test:watch

# 커버리지 리포트
npm run test:coverage

# 린트
npm run lint

# 코드 포맷
npm run format
```

## 프로젝트 구조

```
capture_page/
├── public/
│   ├── manifest.json          # Chrome Extension 매니페스트 (MV3)
│   ├── icons/                 # 확장 프로그램 아이콘
│   └── _locales/              # i18n (한국어, 영어)
├── src/
│   ├── background/            # Service Worker (메시지 허브, 캡처 오케스트레이션)
│   ├── content/               # Content Script (DOM 측정, 스크롤, fixed 요소 토글)
│   ├── offscreen/             # Offscreen Document (OffscreenCanvas 이미지 합성)
│   ├── popup/                 # Popup UI (모드 선택, 옵션)
│   ├── shared/                # 공유 타입, 메시지, 에러, 로거
│   └── types/                 # TypeScript 타입 선언
├── tests/                     # Vitest 단위 테스트
└── dist/                      # 빌드 산출물
```

## 권한

- `activeTab`: 사용자 제스처 시 현재 탭에 한해 접근
- `scripting`: Content Script 동적 주입
- `downloads`: PNG 파일 저장
- `offscreen`: OffscreenCanvas 사용
- `storage`: 사용자 옵션 저장

## 라이선스

MIT
