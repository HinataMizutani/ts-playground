// 第17週：Todoアプリ - 更新と削除
// 第16週のコードの続き。完了切り替え・削除・フィルタリング・完了済みの一括削除を追加

import { save, load } from "./storage.ts";

// Todoの型定義
interface Todo {
  id: number
  text: string
  completed: boolean
  createdAt: string
}

// フィルタの種類（リテラル型で選択肢を3つに制限する）
type FilterType = "all" | "active" | "completed"

// localStorage に保存するときのキー
const STORAGE_KEY = "todos"

// 状態 + 初期値
let todos: Todo[] = []
let nextId = 1
let currentFilter: FilterType = "all"

// DOM要素
const todoInput = document.getElementById("todoInput") as HTMLInputElement
const addBtn = document.getElementById("addBtn") as HTMLButtonElement
const todoList = document.getElementById("todoList") as HTMLUListElement
const remainingEl = document.getElementById("remaining") as HTMLParagraphElement
const filterAll = document.getElementById("filterAll") as HTMLButtonElement
const filterActive = document.getElementById("filterActive") as HTMLButtonElement
const filterCompleted = document.getElementById("filterCompleted") as HTMLButtonElement
const clearCompletedBtn = document.getElementById("clearCompletedBtn") as HTMLButtonElement

// 関数
function addTodo(): void {
  // 入力値を取得
  const text = todoInput.value.trim()
  // もしも空文字であれば、処理を終了させる（内容のないTodoを追加する必要がないから）
  if (text === "") {
    return
  }

  // 新しいTodoを作成する
  const newTodo: Todo = {
    id: nextId++,
    text,
    completed: false,
    createdAt: new Date().toISOString()
  }

  // Todo をローカルの状態に追加
  todos.push(newTodo)
  // ローカルの状態を localStorage（永続層）に保存
  save(STORAGE_KEY, todos)
  // 入力欄をリセット
  todoInput.value = ""
  // 再描画
  render()
}

/**
 * 指定した id の Todo の完了状態を反転する
 */
function toggleTodo(id: number): void {
  const todo = todos.find(t => t.id === id)

  if (todo) {
    todo.completed = !todo.completed
    save(STORAGE_KEY, todos)
    render()
  }
}

/**
 * 指定した id の Todo を削除する
 */
function deleteTodo(id: number): void {
  todos = todos.filter(t => t.id !== id)
  save(STORAGE_KEY, todos)
  render()
}

/**
 * 完了済みの Todo をまとめて削除する
 */
function clearCompleted(): void {
  todos = todos.filter(t => !t.completed)
  save(STORAGE_KEY, todos)
  render()
}

/**
 * 現在のフィルタに合う Todo だけを返す
 */
function getFilteredTodos(): Todo[] {
  switch (currentFilter) {
    case "all":
      return todos
    case "active":
      return todos.filter(t => !t.completed)
    case "completed":
      return todos.filter(t => t.completed)
  }
}

/**
 * 表示する Todo が無いときのメッセージを、現在のフィルタに合わせて返す
 */
function getEmptyMessage(): string {
  switch (currentFilter) {
    case "all":
      return "Todoがありません"
    case "active":
      return "未完了のTodoがありません"
    case "completed":
      return "完了済みのTodoがありません"
  }
}

/**
 * フィルタを切り替え、ボタンの active 表示を更新して再描画する
 */
function setFilter(filter: FilterType): void {
  currentFilter = filter

  filterAll.classList.remove("active")
  filterActive.classList.remove("active")
  filterCompleted.classList.remove("active")

  if (filter === "all") {
    filterAll.classList.add("active")
  }
  if (filter === "active") {
    filterActive.classList.add("active")
  }
  if (filter === "completed") {
    filterCompleted.classList.add("active")
  }

  render()
}

function render(): void {
  // Todoリストをクリア
  todoList.innerHTML = ""

  const displayTodos = getFilteredTodos()

  if (displayTodos.length === 0) {
    const emptyLi = document.createElement("li")
    emptyLi.className = "empty-message"
    emptyLi.textContent = getEmptyMessage()
    todoList.appendChild(emptyLi)

    // 「残り: x件」の表示を更新する
    updateRemaining()

    return
  }

  // 各Todoを表示
  displayTodos.forEach(todo => {
    // li 要素を作成（最終的に todoList に追加したいもの）
    const li = document.createElement("li")
    li.className = "todo-item"
    // もしも、既に Todo が完了済であれば、 "completed" クラスを追加する
    if (todo.completed) {
      li.classList.add("completed")
    }

    // TodoList に追加するアイテム要素を構成する - チェックボックス
    const checkbox = document.createElement("input")
    checkbox.type = "checkbox"
    checkbox.checked = todo.completed
    checkbox.dataset.id = String(todo.id)

    // TodoList に追加するアイテム要素を構成する - テキスト
    const span = document.createElement("span")
    span.textContent = todo.text

    // TodoList に追加するアイテム要素を構成する - 削除ボタン
    const deleteBtn = document.createElement("button")
    deleteBtn.textContent = "削除"
    deleteBtn.className = "delete-btn"
    deleteBtn.dataset.id = String(todo.id)

    // li 要素に、作成したチェックボックス、テキスト、削除ボタンを追加してから、todoList に追加する
    li.appendChild(checkbox)
    li.appendChild(span)
    li.appendChild(deleteBtn)

    todoList.appendChild(li)
  })

  updateRemaining()
}

/**
 * 残りの未完了Todo件数を更新する
 */
function updateRemaining(): void {
  const remaining = todos.filter(t => !t.completed).length
  remainingEl.textContent = `残り: ${remaining}件`
}

// イベント登録 - 追加
addBtn.addEventListener("click", addTodo)
todoInput.addEventListener("keypress", (e: KeyboardEvent) => {
  if (e.key === "Enter") {
    addTodo()
  }
})

// イベント登録 - リスト内のチェックボックス・削除ボタン（イベント委譲）
todoList.addEventListener("click", (event: MouseEvent) => {
  const target = event.target as HTMLElement

  // チェックボックス
  if (target.tagName === "INPUT" && target.getAttribute("type") === "checkbox") {
    const id = Number((target as HTMLInputElement).dataset.id)
    toggleTodo(id)
    return
  }

  // 削除ボタン
  if (target.classList.contains("delete-btn")) {
    const id = Number(target.dataset.id)
    deleteTodo(id)
    return
  }
})

// イベント登録 - フィルタ
filterAll.addEventListener("click", () => setFilter("all"))
filterActive.addEventListener("click", () => setFilter("active"))
filterCompleted.addEventListener("click", () => setFilter("completed"))

// イベント登録 - 完了済みを一括削除
clearCompletedBtn.addEventListener("click", clearCompleted)

function init(): void {
  const saved = load<Todo[]>(STORAGE_KEY)

  if (saved !== null) {
    todos = saved

    if (todos.length > 0) {
      nextId = Math.max(...todos.map(t => t.id)) + 1
    }
  }

  render()
}

init()
