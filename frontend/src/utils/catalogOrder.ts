/**
 * 阅读页目录的正序/逆序偏好，按书（bookUrl）记在 localStorage。
 *
 * 部分书源的目录按逆序返回（最新章在最前），阅读体验颠倒。标记为 'desc' 的书：
 * 1. 目录面板按第 1 章在前显示（相对书源原始顺序做反转展示）；
 * 2. 「下一章/上一章」方向随之对调（reader store 的 nextChapter/prevChapter
 *    按 catalogOrder 决定步长），TTS 连播、自动翻页、热键经由同一入口一并纠正。
 *
 * 章节数组本身永远保持书源原始顺序，真实索引不变，本地与 legado 的
 * 进度同步（按索引对章）不受影响。偏好由 reader store 在 loadBook 时恢复。
 */

export type CatalogOrder = 'asc' | 'desc'

const CATALOG_ORDER_PREFIX = 'reader-catalog-order:'

export function loadCatalogOrder(bookUrl: string | undefined | null): CatalogOrder {
  if (!bookUrl) return 'asc'
  try {
    return localStorage.getItem(CATALOG_ORDER_PREFIX + bookUrl) === 'desc' ? 'desc' : 'asc'
  } catch {
    return 'asc'
  }
}

export function saveCatalogOrder(bookUrl: string | undefined | null, order: CatalogOrder): void {
  if (!bookUrl) return
  try {
    localStorage.setItem(CATALOG_ORDER_PREFIX + bookUrl, order)
  } catch {
    // 存储不可用（隐私模式等）时静默降级：仅本次会话内生效。
  }
}
