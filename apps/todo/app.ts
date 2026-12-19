// 第18週：Todoアプリ - 仕上げとリファクタリング
// 第17週のコードを、データ操作と画面操作に分けて整理する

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

/**
 * Todo一覧を localStorage に保存する
 */
function saveTodos(): void {
  save(STORAGE_KEY, todos)
}

/**
 * 新しいTodoを作って一覧に追加する（データ操作）
 */
function addTodoToList(text: string): Todo {
  const newTodo: Todo = {
    id: nextId++,
    text,
    completed: false,
    createdAt: new Date().toISOString()
  }

  todos.push(newTodo)
  return newTodo
}

/**
 * 同じ内容のTodoが既にあるか確認する
 */
function isDuplicate(text: string): boolean {
  return todos.some(todo => todo.text.toLowerCase() === text.toLowerCase())
}

/**
 * エラーメッセージを3秒間表示する
 */
function showError(message: string): void {
  const errorEl = document.getElementById("error") as HTMLElement
  errorEl.textContent = message
  errorEl.style.display = "block"

  setTimeout(() => {
    errorEl.style.display = "none"
  }, 3000)
}

/**
 * Todoの入力内容をチェックする
 */
function validateTodoText(text: string): boolean {
  if (text === "") {
    showError("Todoを入力してください")
    return false
  }

  if (text.length > 100) {
    showError("100文字以内で入力してください")
    return false
  }

  if (isDuplicate(text)) {
    showError("同じTodoが既に存在します")
    return false
  }

  return true
}

/**
 * 入力欄の内容をTodoとして追加する（画面操作）
 */
function handleAddTodo(): void {
  const text = todoInput.value.trim()

  if (!validateTodoText(text)) {
    return
  }

  addTodoToList(text)
  saveTodos()
  todoInput.value = ""
  render()
}

/**
 * 指定した id の Todo の完了状態を反転する
 */
function toggleTodo(id: number): void {
  const todo = todos.find(t => t.id === id)

  if (todo) {
    todo.completed = !todo.completed
    saveTodos()
    render()
  }
}

/**
 * 指定した id の Todo を、確認してから削除する
 */
function deleteTodo(id: number): void {
  const todo = todos.find(t => t.id === id)
  if (!todo) {
    return
  }

  const confirmed = confirm(`「${todo.text}」を削除しますか？`)
  if (!confirmed) {
    return
  }

  todos = todos.filter(t => t.id !== id)
  saveTodos()
  render()
}

/**
 * 完了済みの Todo を、確認してからまとめて削除する
 */
function clearCompleted(): void {
  const completedCount = todos.filter(t => t.completed).length

  if (completedCount === 0) {
    showError("削除する完了済みTodoがありません")
    return
  }

  const confirmed = confirm(`${completedCount}件の完了済みTodoを削除しますか？`)
  if (!confirmed) {
    return
  }

  todos = todos.filter(t => !t.completed)
  saveTodos()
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

/**
 * Todoリストの表示を消す
 */
function clearList(): void {
  todoList.innerHTML = ""
}

/**
 * 表示するTodoが無いときのメッセージを表示する
 */
function showEmptyMessage(): void {
  const emptyLi = document.createElement("li")
  emptyLi.className = "empty-message"
  emptyLi.textContent = getEmptyMessage()
  todoList.appendChild(emptyLi)
}

/**
 * Todoのチェックボックスを作る
 */
function createCheckbox(todo: Todo): HTMLInputElement {
  const checkbox = document.createElement("input")
  checkbox.type = "checkbox"
  checkbox.checked = todo.completed
  checkbox.dataset.id = String(todo.id)
  return checkbox
}

/**
 * Todoのテキスト表示を作る
 */
function createTextSpan(todo: Todo): HTMLSpanElement {
  const span = document.createElement("span")
  span.textContent = todo.text
  return span
}

/**
 * Todoの削除ボタンを作る
 */
function createDeleteButton(todo: Todo): HTMLButtonElement {
  const deleteBtn = document.createElement("button")
  deleteBtn.textContent = "削除"
  deleteBtn.className = "delete-btn"
  deleteBtn.dataset.id = String(todo.id)
  return deleteBtn
}

/**
 * Todoを1件表示する
 */
function renderTodoItem(todo: Todo): void {
  const li = document.createElement("li")
  li.className = "todo-item"

  if (todo.completed) {
    li.classList.add("completed")
  }

  li.appendChild(createCheckbox(todo))
  li.appendChild(createTextSpan(todo))
  li.appendChild(createDeleteButton(todo))

  todoList.appendChild(li)
}

/**
 * 現在のフィルタに合わせてTodo一覧を表示する
 */
function render(): void {
  clearList()

  const displayTodos = getFilteredTodos()

  if (displayTodos.length === 0) {
    showEmptyMessage()
    updateRemaining()
    return
  }

  displayTodos.forEach(renderTodoItem)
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
addBtn.addEventListener("click", handleAddTodo)
todoInput.addEventListener("keypress", (e: KeyboardEvent) => {
  if (e.key === "Enter") {
    handleAddTodo()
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