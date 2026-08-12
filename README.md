# practiceAPI

React(TypeScript) + FastAPI 연동 학습용 Todo 애플리케이션입니다.
프론트엔드와 백엔드를 분리한 구조에서 CORS 설정, 타입 공유, 비동기 데이터 통신을 연습하는 것을 목표로 합니다.

## 기술 스택

| 구분 | 기술 | 버전 |
|------|------|------|
| Frontend | React, TypeScript, Vite | React 18 / TS 5 |
| Backend | FastAPI, Uvicorn | FastAPI 0.141 |
| 데이터 검증 | Pydantic | 2.13 |
| 데이터 저장 | In-memory (List) | - |

## 프로젝트 구조

```
practiceAPI/
├── backend/
│   └── main.py          # FastAPI 서버 (API 엔드포인트 정의)
├── frontend/
│   ├── src/
│   │   ├── App.tsx      # Todo 목록 조회/추가/삭제 UI
│   │   └── main.tsx     # React 진입점
│   └── package.json
└── README.md
```

## 실행 방법

### 1. 백엔드 (포트 8000)

```bash
cd backend
pip install fastapi uvicorn
uvicorn main:app --reload
```

- API 서버: http://127.0.0.1:8000
- API 문서(Swagger UI): http://127.0.0.1:8000/docs

### 2. 프론트엔드 (포트 5173)

```bash
cd frontend
npm install
npm run dev
```

- 개발 서버: http://localhost:5173

> 두 서버를 **동시에** 실행해야 정상 동작합니다. 터미널을 2개 열어 각각 실행해 주세요.

## API 명세

Base URL: `http://127.0.0.1:8000`

| Method | Endpoint | 설명 | Request Body | Response |
|--------|----------|------|--------------|----------|
| GET | `/todos` | 전체 Todo 조회 | - | `Todo[]` |
| POST | `/todos` | Todo 생성 | `Todo` | `Todo` |
| DELETE | `/todos/{todo_id}` | Todo 삭제 | - | `{"ok": true}` |

### 데이터 모델

```json
{
  "id": 1,
  "title": "FastAPI 연습하기",
  "done": false
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| `id` | number | O | 고유 식별자 |
| `title` | string | O | 할 일 내용 |
| `done` | boolean | X | 완료 여부 (기본값: `false`) |

### 오류 응답

| 상태 코드 | 발생 상황 |
|-----------|-----------|
| 404 | 존재하지 않는 `todo_id` 삭제 요청 |
| 422 | 요청 본문의 타입이 모델과 불일치 |

## 학습 포인트

1. **CORS 설정** — 브라우저는 출처(origin)가 다른 서버로의 요청을 기본 차단하므로, FastAPI에 `CORSMiddleware`를 등록하여 `http://localhost:5173`을 허용했습니다.
2. **타입 공유** — 백엔드의 Pydantic `Todo` 모델과 프론트엔드의 TypeScript `Todo` 인터페이스를 동일한 구조로 정의하여 계약(contract)을 맞췄습니다.
3. **자동 API 문서** — FastAPI가 타입 힌트를 기반으로 OpenAPI 스펙을 생성하므로, 별도 문서 작성 없이 `/docs`에서 즉시 테스트가 가능합니다.

## 향후 개선 과제

- [ ] 로딩 / 에러 상태 처리 UI 추가
- [ ] `openapi-typescript`로 백엔드 스키마 기반 TS 타입 자동 생성
- [ ] TanStack Query(React Query) 도입으로 서버 상태 캐싱 관리
- [ ] SQLite + SQLModel 연동하여 데이터 영속화
- [ ] Todo 완료 상태 토글(PATCH) API 추가

## 참고 자료

- [FastAPI 공식 문서](https://fastapi.tiangolo.com/)
- [Vite 공식 문서](https://vitejs.dev/)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
