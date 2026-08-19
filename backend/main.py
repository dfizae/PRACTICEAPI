# ── 1. 필요한 모듈 가져오기 (import) ──────────────────────────
# FastAPI: 웹 서버 본체 / HTTPException: 404 같은 오류 응답을 보낼 때 사용
from fastapi import FastAPI, HTTPException
# CORSMiddleware: 다른 주소(React 5173포트)에서의 요청을 허용해주는 장치
from fastapi.middleware.cors import CORSMiddleware
# BaseModel: 데이터의 "형태(설계도)"를 정의하는 클래스
from pydantic import BaseModel


# ── 2. 앱 생성 ────────────────────────────────────────────────
# app 이라는 변수에 FastAPI 서버 객체를 담습니다.
# 터미널에서 쓴 'uvicorn main:app' 의 뒤쪽 app 이 바로 이것입니다.
app = FastAPI()


# ── 3. CORS 설정 ──────────────────────────────────────────────
# 브라우저는 보안상 "다른 주소로의 요청"을 기본 차단합니다.
# React(5173)에서 FastAPI(8000)를 부르려면 아래 허용 설정이 필요합니다.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # 이 주소에서 오는 요청만 허용
    allow_methods=["*"],                      # GET, POST, DELETE 등 모든 방식 허용
    allow_headers=["*"],                      # 모든 헤더 허용
)


# ── 4. 데이터 모양 정의 ───────────────────────────────────────
# BaseModel을 상속받으면 FastAPI가 자동으로 타입 검사 + JSON 변환을 해줍니다.
class Todo(BaseModel):
    id: int          # 숫자만 허용
    title: str       # 문자열만 허용
    done: bool = False   # True/False. '= False'는 값을 안 주면 기본값 False


# ── 5. 데이터 저장 공간 ───────────────────────────────────────
# DB 대신 임시로 쓰는 리스트입니다. (서버를 끄면 사라집니다)
# 'list[Todo]'는 "Todo들이 담긴 리스트"라는 뜻의 타입 힌트입니다.
todos: list[Todo] = []


# ── 6. 조회 API (GET /todos) ──────────────────────────────────
# @app.get(...) 는 '데코레이터'입니다.
# "바로 아래 함수를 /todos 주소의 GET 요청 담당자로 등록하라"는 의미입니다.
@app.get("/todos")
def list_todos() -> list[Todo]:   # '-> list[Todo]' 는 반환값의 타입 표시
    return todos                  # 리스트를 그대로 반환하면 FastAPI가 JSON으로 변환


# ── 7. 생성 API (POST /todos) ─────────────────────────────────
# 매개변수에 'todo: Todo' 라고 적으면,
# FastAPI가 요청 본문(JSON)을 자동으로 Todo 객체로 바꿔서 넣어줍니다.
# 형식이 틀리면 자동으로 422 오류를 반환합니다.
@app.post("/todos")
def create_todo(todo: Todo) -> Todo:
    todos.append(todo)   # 리스트 맨 뒤에 추가
    return todo          # 방금 추가한 항목을 응답으로 돌려줌


# ── 8. 삭제 API (DELETE /todos/{todo_id}) ─────────────────────
# 주소의 {todo_id} 부분이 함수의 todo_id 매개변수로 전달됩니다.
# 예) /todos/3 을 호출하면 todo_id = 3 이 됩니다.
@app.delete("/todos/{todo_id}")
def delete_todo(todo_id: int):
    global todos   # 함수 밖의 todos 변수를 '재할당'하기 위해 필요한 선언

    # any(...) : 조건을 만족하는 항목이 하나라도 있으면 True
    # 즉, "해당 id가 하나도 없으면" 아래 오류를 발생시킵니다.
    if not any(t.id == todo_id for t in todos):
        raise HTTPException(404, "Not found")   # 404 오류 응답 반환

    # 리스트 컴프리헨션: todos 중에서 id가 다른 것만 골라 새 리스트를 만듭니다.
    # = 지정한 id를 제외(삭제)하는 효과
    todos = [t for t in todos if t.id != todo_id]

    return {"ok": True}   # 딕셔너리를 반환하면 JSON {"ok": true} 가 됩니다