// 第19週：タイマー/ストップウォッチアプリ - 設計と基本実装（開始コード）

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
