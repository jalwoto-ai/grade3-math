# 초3 수학 진단형 문제 생성기

초등학교 3학년 수학 문제를 생성하고, 풀고, 채점하고, 해설과 출력까지 지원하는 Next.js 웹앱입니다.

## 주요 기능

- 초3 수학 문제 자동 생성
- 객관식 풀이 및 자동 채점
- 해설 보기
- 유사문제 다시 만들기
- 문제 추가 / 삭제 / 복제 / 순서 이동
- 문제 / 보기 / 정답 / 해설 / 배점 편집
- 시험지 / 정답지 / 해설지 출력
- 브라우저 저장 / 불러오기
- JSON 내보내기 / 가져오기

## 포함된 문제 유형

- 큰 수 읽기
- 자리값
- 곱셈의 뜻
- 나눗셈 기초
- 길이 비교
- 시각 읽기
- 규칙 찾기
- 표 읽기
- 비교 문장제
- 빈칸 수 찾기
- 블록 쌓기
- 말풍선 관계형
- 조사표/그래프
- 도형 개념
- 표 빈칸 완성
- 수직선

## 로컬 실행

```bash
npm install
npm run dev:webpack
```

기본 주소: <http://localhost:3002>

## 프로덕션 실행

```bash
npm run build
npm run start:prod
```

## Render 배포

이 프로젝트에는 `render.yaml`이 포함되어 있어 Render의 Blueprint 배포 방식으로 연결할 수 있습니다.

### 권장 설정

- Runtime: Node
- Build Command: `npm install && npm run build`
- Start Command: `npm run start`
- Node version: 22

## 기술 스택

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
