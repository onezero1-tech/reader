import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadCatalogOrder, saveCatalogOrder } from './catalogOrder'

function installBrowserGlobals() {
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, value)
    }),
  })
  return values
}

describe('catalogOrder（目录正序/逆序偏好，按书记忆）', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('默认正序：没有保存过偏好时返回 asc', () => {
    installBrowserGlobals()
    expect(loadCatalogOrder('https://site.example/book/1')).toBe('asc')
  })

  it('无书地址（bookUrl 为空）时默认正序', () => {
    installBrowserGlobals()
    expect(loadCatalogOrder(undefined)).toBe('asc')
    expect(loadCatalogOrder(null)).toBe('asc')
    expect(loadCatalogOrder('')).toBe('asc')
  })

  it('按书记住逆序偏好：同一本书读取 desc，其他书不受影响', () => {
    const values = installBrowserGlobals()
    const bookUrl = 'https://site.example/book/reversed'
    saveCatalogOrder(bookUrl, 'desc')

    expect(values.get(`reader-catalog-order:${bookUrl}`)).toBe('desc')
    expect(loadCatalogOrder(bookUrl)).toBe('desc')
    // 其他书仍是默认正序
    expect(loadCatalogOrder('https://site.example/book/other')).toBe('asc')
  })

  it('切换回正序：保存 asc 后读取返回 asc', () => {
    const values = installBrowserGlobals()
    const bookUrl = 'https://site.example/book/1'
    saveCatalogOrder(bookUrl, 'desc')
    saveCatalogOrder(bookUrl, 'asc')

    expect(loadCatalogOrder(bookUrl)).toBe('asc')
    expect(values.get(`reader-catalog-order:${bookUrl}`)).toBe('asc')
  })

  it('非法存储值按正序处理', () => {
    const values = installBrowserGlobals()
    values.set('reader-catalog-order:https://site.example/book/2', 'weird')
    expect(loadCatalogOrder('https://site.example/book/2')).toBe('asc')
  })

  it('localStorage 抛异常时不影响默认值', () => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => {
        throw new Error('unavailable')
      }),
      setItem: vi.fn(() => {
        throw new Error('unavailable')
      }),
    })
    expect(loadCatalogOrder('https://site.example/book/3')).toBe('asc')
    // 保存失败也不抛错
    expect(() => saveCatalogOrder('https://site.example/book/3', 'desc')).not.toThrow()
  })

  it('无书地址时保存是空操作', () => {
    const localStorageMock = installBrowserGlobals()
    saveCatalogOrder(undefined, 'desc')
    saveCatalogOrder(null, 'desc')
    expect(localStorageMock.size).toBe(0)
  })
})
