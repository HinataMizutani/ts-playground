// 第21週：タイマー/ストップウォッチアプリ - ラップタイム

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
const lapBtn = document.getElementById("lapBtn") as HTMLButtonElement
const lapsEl = document.getElementById("laps") as HTMLDivElement
const lapList = document.getElementById("lapList") as HTMLUListElement

// 型
type Mode = "stopwatch" | "timer"

interface Lap {
  id: number
  time: number
  lapTime: number
}

// グローバル変数
let isRunning: boolean = false
let elapsedTime: number = 0
let intervalId: number | null = null
let timerDuration: number = 0
let remainingTime: number = 0
let mode: Mode = "stopwatch"
let laps: Lap[] = []
let lapCounter: number = 1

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
    // 経過時間とラップをリセット
    elapsedTime = 0
    laps = []
    lapCounter = 1
    renderLaps()
    saveLaps()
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
    // ラップはストップウォッチ計測中だけ押せる
    lapBtn.disabled = mode !== "stopwatch"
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
        ? elapsedTime === 0 && laps.length === 0
        : remainingTime === timerDuration
    lapBtn.disabled = true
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
    lapsEl.style.display = "block"
    stopwatchModeBtn.classList.add("active")
    timerModeBtn.classList.remove("active")
  } else {
    timerSettingsEl.style.display = "block"
    lapsEl.style.display = "none"
    stopwatchModeBtn.classList.remove("active")
    timerModeBtn.classList.add("active")
  }

  updateDisplay()
  updateButtons()
}

/**
 * 現在の経過時間をラップとして記録する
 */
function recordLap(): void {
  if (!isRunning || mode !== "stopwatch") return

  const lapTime = laps.length === 0
    ? elapsedTime
    : elapsedTime - laps[laps.length - 1].time

  const lap: Lap = {
    id: lapCounter++,
    time: elapsedTime,
    lapTime,
  }

  laps.push(lap)
  saveLaps()
  renderLaps()
}

/**
 * ラップ一覧を表示する
 */
function renderLaps(): void {
  lapList.innerHTML = ""

  if (laps.length === 0) {
    const li = document.createElement("li")
    li.textContent = "ラップタイムなし"
    li.className = "empty"
    lapList.appendChild(li)
    return
  }

  laps.forEach(lap => {
    const li = document.createElement("li")
    li.innerHTML = `
      <span class="lap-id">Lap ${lap.id}</span>
      <span class="lap-time">${formatTime(lap.lapTime)}</span>
      <span class="total-time">（合計: ${formatTime(lap.time)}）</span>
    `
    lapList.appendChild(li)
  })
}

/**
 * ラップ一覧を localStorage に保存する
 */
function saveLaps(): void {
  localStorage.setItem("laps", JSON.stringify(laps))
}

/**
 * localStorage からラップ一覧を復元する
 */
function loadLaps(): void {
  const saved = localStorage.getItem("laps")

  if (saved) {
    laps = JSON.parse(saved) as Lap[]

    if (laps.length > 0) {
      lapCounter = Math.max(...laps.map(lap => lap.id)) + 1
      // 最後のラップの合計時間から計測を続けられるようにする
      elapsedTime = laps[laps.length - 1].time
    }
  }

  renderLaps()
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
lapBtn.addEventListener("click", recordLap)

loadLaps()
updateUI()