// 第19週：タイマー/ストップウォッチアプリ - 設計と基本実装（開始コード）
// ここから一緒に実装していきます

// HTML要素の取得
const displayEl = document.getElementById('display') as HTMLDivElement
const startBtn = document.getElementById("startBtn") as HTMLButtonElement
const stopBtn = document.getElementById("stopBtn") as HTMLButtonElement
const resetBtn = document.getElementById("resetBtn") as HTMLButtonElement

// グローバル変数
let isRunning: boolean = false
let elapsedTime: number = 0
let intervalId: number | null = null

// 関数

function start(): void {
  console.log("start called, isRunning: ", isRunning)

  // 既に動いている場合は何もしない
  if (isRunning) return

  isRunning = true
  console.log("timer started")

  intervalId = setInterval(() => {
    elapsedTime++
    console.log("elapsedTime: ", elapsedTime)
    updateDisplay()
  }, 1000)

  updateButtons()
}

function stop(): void {
  console.log("stop called, isRunning: ", isRunning)

  // 動いていない場合は何もしない
  if (!isRunning) return

  isRunning = false

  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null
    console.log("timer stopped")
  }

  updateButtons()
}

function reset(): void {
  console.log("reset called")

  // まず停止
  stop()

  // 経過時間をリセット
  elapsedTime = 0
  updateDisplay()
  updateButtons()
}

function updateDisplay(): void {
  displayEl.textContent = formatTime(elapsedTime)
}

function updateButtons(): void {
  if (isRunning) {
    // Stopボタンが有効、Startボタン / Resetボタンが無効
    startBtn.disabled = true
    stopBtn.disabled = false
    resetBtn.disabled = true
  } else {
    // Stopボタンが無効、Startボタンが有効、Resetボタンは経過時間が0でなければ有効
    startBtn.disabled = false
    stopBtn.disabled = true
    resetBtn.disabled = elapsedTime === 0
  }
}

/**
 * 秒数を "HH:MM:SS" 形式の文字列に変換する関数
 *
 * @param seconds
 * @returns "HH:MM:SS" 形式の文字列
 */
function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  // padStart(2, "0"): 2桁になるまで、左を "0" で埋める
  return [hours, minutes, secs]
    .map(n => String(n).padStart(2, "0"))
    .join(":")
}

// イベントリスナーの登録
startBtn.addEventListener("click", start)
stopBtn.addEventListener("click", stop)
resetBtn.addEventListener("click", reset)

updateDisplay()
updateButtons()