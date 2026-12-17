# mindmap 디자인 재구성 — 의도 문서

- 확정일: 2026-12-17 (interview-me 인터뷰로 확정, 사용자 명시적 "응, 이대로")
- 대체하는 것: v6 "밤하늘 지도책" 디자인 (`app/globals.css`, `app/atlas.css`, `components/home/mind-atlas.tsx`, `app/layout.tsx`의 Black Han Sans·IBM Plex Sans KR)

## 목표 (Why)

mindmap을 Vercel에 배포한 다른 앱들처럼 **깔끔하고 군더더기 없는 화면**으로 바꾸려는 것이다. 디자인 구조는 그 앱들에서 빌려 오되, 결과는 공모핑이나 아침 경제의 복제가 아니라 **"내 심리 지도를 파악한다"는 mindmap의 목적에 어울리는 디자인**이어야 한다.
화면에는 꼭 필요한 것만 남긴다. 소개·안내 문구는 빼고, 결과 화면에는 결과 해석만 둔다.

## 확정된 결정

- **범위**: 전면 교체. 지금 디자인에서 남길 것은 없다. 남색 지도책, 형광 4색(분홍·민트·사프란·수레국화), Black Han Sans, 남색 첫 화면, 마음 지도 가지 그림도 모두 새로 정한다.
- **빌려 올 구조** (공모핑·FinData Hub·아침 경제가 함께 쓰는 체계):
  - 흰 바탕, 넉넉한 여백, 큰 글자, 글자 위주
  - 그림자는 떠 있는 시트·메뉴에만 쓰고 카드형 목록은 쓰지 않는다
  - 글꼴은 **Pretendard** → 시스템 폰트 순
  - 참고 파일: `../GongmoPing/src/app/globals.css`, `../GongmoPing/src/app/layout.tsx`, `../FinData_Hub/src/style.css`, `../article_collector/docs/superpowers/specs/2026-12-14-mobile-minimal-design.md`
  - candlebox(`../tradingview`)는 TradingView식 다크 테마라 참고하지 않는다
- **새로 정할 것** (구현 세션의 디자인 판단): 강조색, 검사 넷을 구분하는 방식, 첫 화면의 중심 그림. "심리 지도를 파악한다"는 목적이 드러나야 한다. 다른 앱의 파랑 `#2B6BE6`을 그대로 가져올 필요는 없다.
- **문구**
  - 뺄 것: 소개 문장, 안내 문구, 진행 단계 설명, 그림 읽는 법, 화면마다 반복되는 문구, 푸터 안내, "진단이 아니에요"·"지금의 경향이에요" 같은 별도 안내 문구
  - 남길 것: 결과 해석. 강점과 어려움은 함께 보여준다
  - 해석 문장은 지금처럼 "~한 편이에요" 같은 경향 표현으로 쓴다
- **프로젝트 규칙 수정**: `AGENTS.md` UX 항목의 "Always explain that psychological results are tendencies, not diagnoses."를 "해석 문장 자체를 경향 표현으로 쓰고, 진단이 아니라는 별도 안내 문구는 두지 않는다"는 뜻으로 고친다. Psychology 항목(진단하지 않음, 확률적 서술, 결정적 채점)은 그대로 둔다.
- **진행 순서**
  1. 첫 화면과 결과 화면 하나를 먼저 시안으로 바꾼다
  2. PC·휴대폰 스크린샷을 보여주고 사용자 승인을 받는다
  3. 승인되면 검사 목록·문항·결과 전체·오늘 체크·404 등 나머지 화면에 적용한다
  4. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`를 통과하면 `main`에 푸시해 Vercel에 배포한다

## 성공 기준

- 사용자가 첫 화면·결과 화면 시안을 승인한다.
- 모든 화면이 새 디자인과 Pretendard로 보이고, 소개·안내·"진단 아님" 문구가 없다.
- 결과 화면에는 해석(강점과 어려움 함께)만 남는다.
- lint·typecheck·test·build가 통과하고 `main` 푸시로 Vercel 배포까지 끝난다.

## 하지 않을 것 (Out of scope)

- 채점 로직, 문항, 응답 형식, 척도 변경
- 저장 키(`selfmap` 접두어)와 검사 버전 id 변경
- 새 기능 추가
- 다크 모드
- 보라색, 일반적인 SaaS 카드 격자·그라데이션 배경 (예전에 거절한 방향)
- 공모핑·아침 경제 화면을 그대로 복제하기
- 위기 상담 번호 같은 안내 문구
