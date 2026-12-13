// 第20週：タイマー/ストップウォッチアプリ - カウントダウンタイマー

// HTML要素の取得
const displayEl = document.getElementById('display') as HTMLDivElement
const startBtn = document.getElementById("startBtn") as HTMLButtonElement
const stopBtn = document.getElementById("stopBtn") as HTMLButtonElement
const resetBtn = document.getElementById("resetBtn") as HTMLButtonElement
const stopwatchModeBtn = document.getElementById("stopwatchMode") as HTMLButtonElement
const timerModeBtn = document.getElementById("timerMode") as HTMLButtonElement
const timerSettingsEl = document.getElementById("timerSettings") as HTMLDivElement
const minutesInput = document.getElementById("minutes") as HTMLInputElement
const secondsInput = document.getElementById("seconds") as HTMLInputElement
const setTimerBtn = document.getElementById("setTimerBtn") as HTMLButtonElement

// 型
type Mode = "stopwatch" | "timer"

// グローバル変数
let isRunning: boolean = false
let elapsedTime: number = 0
let intervalId: number | null = null
let timerDuration: number = 0
let remainingTime: number = 0
let mode: Mode = "stopwatch"

// 関数

function start(): void {
  // 既に動いている場合は何もしない
  if (isRunning) return

  // タイマーモードで残り時間が0の場合は開始しない
  if (mode === "timer" && remainingTime <= 0) return

  isRunning = true

  intervalId = setInterval(() => {
    if (mode === "stopwatch") {
      elapsedTime++
    } else {
      remainingTime--

      if (remainingTime <= 0) {
        remainingTime = 0
        updateDisplay()
        stop()
        setTimeout(playAlarm, 100)
        return
      }
    }

    updateDisplay()
  }, 1000)

  updateButtons()
}

function stop(): void {
  // 動いていない場合は何もしない
  if (!isRunning) return

  isRunning = false

  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null
  }

  updateButtons()
}

function reset(): void {
  // まず停止
  stop()

  if (mode === "stopwatch") {
    // 経過時間をリセット
    elapsedTime = 0
  } else {
    // 残り時間を設定時間に戻す
    remainingTime = timerDuration
  }

  updateDisplay()
  updateButtons()
}

function playAlarm(): void {
  alert("⏰ 時間です！")
}

function setTimer(): void {
  const minutes = Number(minutesInput.value)
  const seconds = Number(secondsInput.value)

  if (
    minutesInput.value.trim() === "" ||
    secondsInput.value.trim() === "" ||
    !Number.isInteger(minutes) ||
    !Number.isInteger(seconds)
  ) {
    alert("数値を入力してください")
    return
  }

  if (minutes < 0 || seconds < 0) {
    alert("0以上の数を入力してください")
    return
  }

  if (minutes > 59 || seconds > 59) {
    alert("分と秒は59以下で入力してください")
    return
  }

  if (minutes === 0 && seconds === 0) {
    alert("0より大きい時間を設定してください")
    return
  }

  timerDuration = minutes * 60 + seconds
  remainingTime = timerDuration
  updateDisplay()
  updateButtons()
}

function updateDisplay(): void {
  const time = mode === "stopwatch" ? elapsedTime : remainingTime
  displayEl.textContent = formatTime(time)

  // タイマーモードで残り10秒以下になったら警告表示にする
  if (mode === "timer" && remainingTime <= 10 && remainingTime > 0) {
    displayEl.classList.add("warning")
  } else {
    displayEl.classList.remove("warning")
  }
}

function updateButtons(): void {
  if (isRunning) {
    // Stopボタンが有効、Startボタン / Resetボタンが無効
    startBtn.disabled = true
    stopBtn.disabled = false
    resetBtn.disabled = true
    // タイマー設定ボタンも無効にする
    setTimerBtn.disabled = true
  } else {
    // Stopボタンが無効
    stopBtn.disabled = true
    // Startボタンは、タイマーモードで残り時間が0のときだけ無効
    startBtn.disabled = mode === "timer" && remainingTime <= 0
    // Resetボタンは、戻す先の時間に既になっているときは無効
    resetBtn.disabled =
      mode === "stopwatch"
        ? elapsedTime === 0
        : remainingTime === timerDuration
    // タイマー設定ボタンは有効にする
    setTimerBtn.disabled = false
  }
}

function switchMode(newMode: Mode): void {
  if (isRunning) {
    alert("停止してからモードを切り替えてください")
    return
  }

  mode = newMode
  reset()
  updateUI()
}

function updateUI(): void {
  if (mode === "stopwatch") {
    timerSettingsEl.style.display = "none"
    stopwatchModeBtn.classList.add("active")
    timerModeBtn.classList.remove("active")
  } else {
    timerSettingsEl.style.display = "block"
    stopwatchModeBtn.classList.remove("active")
    timerModeBtn.classList.add("active")
  }

  updateDisplay()
  updateButtons()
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
stopwatchModeBtn.addEventListener("click", () => switchMode("stopwatch"))
timerModeBtn.addEventListener("click", () => switchMode("timer"))
setTimerBtn.addEventListener("click", setTimer)

updateUI()