# 우진큐앤텍 홍보관

거래처 홍보 메일 · 쇼룸용 사이트입니다. React · TypeScript · Vite · Three.js(react-three-fiber) 기반이며, `main` 브랜치에 올리면 GitHub Actions가 빌드해 GitHub Pages에 자동 배포합니다.

- 주소: https://lifetime-ctrl.github.io/woojin-qtech-site/

## 메뉴

| 경로 | 내용 |
| --- | --- |
| `/` | 메인 — 제품이 들어 있는 3D 유리 볼. → 버튼 · 키보드 화살표 · 스와이프로 다음 제품 |
| `/company` | 회사소개 — 사업 분야, 제작 과정, 비전, 오시는 길 |
| `/products` | 제품소개 — 6개 제품, 회전 3D 모델 · 사진 · 사양 |
| `/simulation` | 시뮬레이션 — 알루미늄 장비 + 가상 작업자 (`?m=index` 또는 `?m=conveyor`, `&v=operator` 또는 `&v=machine`) |
| `/contact` | 문의사항 — 입력한 내용으로 메일 프로그램을 열어 wj0115@daum.net 으로 보냄 |

## 내용 고치기

- 회사 연락처: `src/data/company.ts`
- 제품 이름 · 설명 · 사양 · 사진: `src/data/products.ts` (사진은 `public/images/products/`)
- 회사소개 문구: `src/data/business.ts`
- 3D 모델: `src/three/` (IndexMachine · ConveyorMachine · Models)

사양은 납품 장비 사용 설명서에서 확인된 값만 적었습니다. 확인되지 않은 수치는 임의로 넣지 마세요.

## 실행

```bash
npm install
npm run dev
```

3D 화면은 이해를 돕기 위한 웹 시각화이며 실제 장비의 정밀 형상 · 치수를 보증하지 않습니다.
