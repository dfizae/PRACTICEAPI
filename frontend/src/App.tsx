// ── 1. 필요한 것 가져오기 (import) ────────────────────────────
// useState: 화면에 보여줄 데이터를 담는 "그릇(state)"을 만드는 훅
// useEffect: "화면이 처음 떴을 때" 같은 특정 시점에 코드를 실행하는 훅
import { useState, useEffect } from 'react'
import './App.css'

// ── 2. 데이터 모양 정의 ───────────────────────────────────────
// 백엔드 main.py의 class Todo(BaseModel)와 짝이 맞는 타입입니다.
// 서버가 보내주는 JSON이 이 모양이라고 TypeScript에게 알려주는 역할.
type Todo = {
  id: number
  title: string
  done: boolean
}

// ── 3. 백엔드 서버 주소 ───────────────────────────────────────
// 프론트(5173)와 백엔드(8000)는 서로 다른 서버이므로,
// fetch 할 때는 반드시 백엔드의 전체 주소를 적어야 합니다.
const API = 'http://localhost:8000'

function App() {
  // ── 4. state: 서버 데이터를 담아두는 그릇 ───────────────────
  // React는 서버 데이터를 직접 그리는 게 아니라,
  // 일단 state에 복사해 두고 그 state를 화면에 그립니다.
  // setTodos(...)가 호출되는 순간 React가 알아서 화면을 다시 그립니다.
  const [todos, setTodos] = useState<Todo[]>([])
  const [title, setTitle] = useState('') // 입력창에 적는 중인 글자
  const [error, setError] = useState('') // 서버 연결 실패 시 보여줄 메시지

  // ── 5. 조회: GET /todos ─────────────────────────────────────
  // useEffect + [] : 화면이 처음 뜰 때 1회 실행 → 서버에서 목록 불러오기
  // fetch는 기본 메서드가 GET이라 주소만 적으면 됩니다.
  // 백엔드의 @app.get("/todos") → list_todos()가 실행됩니다.
  useEffect(() => {
    fetch(`${API}/todos`)
      .then((res) => res.json()) // 응답 본문(JSON 문자열) → JS 객체로 변환
      .then((data: Todo[]) => {
        setTodos(data) // 응답이 도착한 뒤 state에 저장 → 화면 갱신
        setError('')
      })
      .catch(() => {
        // 백엔드가 꺼져 있으면 요청 자체가 실패해서 여기로 옵니다.
        setError('백엔드(localhost:8000)에 연결할 수 없습니다. uvicorn이 켜져 있는지 확인하세요.')
      })
  }, []) // 두 번째 인자 [] 는 "처음 한 번만 실행하라"는 의미입니다.

  // ── 6. 생성: POST /todos ────────────────────────────────────
  // POST는 보낼 데이터를 본문(body)에 JSON 문자열로 실어 보냅니다.
  // 백엔드의 @app.post("/todos") → create_todo(todo)가 실행되고,
  // FastAPI가 본문 JSON을 Todo 객체로 바꿔서 함수에 넣어줍니다.
  const addTodo = async () => {
    if (!title.trim()) return // 빈 입력은 무시

    const newTodo: Todo = {
      id: Date.now(), // 임시 id (실무에서는 보통 DB가 id를 만들어줍니다)
      title: title,
      done: false,
    }

    const res = await fetch(`${API}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }, // "본문이 JSON"이라는 표시
      body: JSON.stringify(newTodo), // JS 객체 → JSON 문자열로 변환
    })
    const created: Todo = await res.json() // 백엔드가 return todo 한 값

    setTodos([...todos, created]) // state에도 추가 → 새 항목이 화면에 나타남
    setTitle('') // 입력창 비우기
  }

  // ── 7. 삭제: DELETE /todos/{id} ─────────────────────────────
  // DELETE는 본문 없이, 지울 대상의 id를 URL 경로에 포함시킵니다.
  // 예) DELETE /todos/3 → 백엔드에서 todo_id = 3 으로 전달됩니다.
  const deleteTodo = async (id: number) => {
    await fetch(`${API}/todos/${id}`, { method: 'DELETE' })
    setTodos(todos.filter((t) => t.id !== id)) // state에서도 제거 → 화면에서 사라짐
  }

  // ── 8. UI: state를 화면에 그리기 ────────────────────────────
  return (
    <main className="todo-app">
      <h1>Todo</h1>
      <p className="subtitle">
        React(5173) ↔ FastAPI(8000) 연동 연습
      </p>

      {/* 서버 연결 실패 시에만 보이는 안내문 */}
      {error && <p className="error">{error}</p>}

      {/* form의 onSubmit을 쓰면 Enter 키로도 추가할 수 있습니다 */}
      <form
        className="todo-form"
        onSubmit={(e) => {
          e.preventDefault() // 폼 제출 시 페이지 새로고침되는 기본 동작 방지
          addTodo()
        }}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="할 일을 입력하세요"
        />
        <button type="submit">추가 (POST)</button>
      </form>

      {/* todos state를 <li> 목록으로 변환해서 그립니다 */}
      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id}>
            <span>{todo.title}</span>
            <button type="button" onClick={() => deleteTodo(todo.id)}>
              삭제 (DELETE)
            </button>
          </li>
        ))}
      </ul>

      {/* 서버는 정상인데 데이터가 없을 때 */}
      {!error && todos.length === 0 && (
        <p className="empty">아직 할 일이 없습니다. 위에서 추가해 보세요.</p>
      )}
    </main>
  )
}

export default App
