/**
 * 阅读页目录的正序/逆序偏好，按书（bookUrl）记在 localStorage。
 *
 * 部分书源的目录按逆序返回（最新章在最前），目录面板提供排序切换只影响
 * 展示顺序；阅读方向、章节索引与进度同步（含手机端 legado）仍用书源
 * 原始顺序，避免保存的进度索引错位。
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
