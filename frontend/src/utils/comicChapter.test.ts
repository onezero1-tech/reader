import { describe, expect, it } from 'vitest'
import { detectComicChapter, isComicKind, looksLikeComicHtml } from './comicChapter'

function comicHtml(count: number): string {
  const lines: string[] = []
  for (let i = 1; i <= count; i++) {
    lines.push(`<p class="reader-image-only" style="margin-top: 0; margin-bottom: 0;"><img src="/page/${i}.jpg"></p>`)
  }
  return lines.join('')
}

describe('comicChapter', () => {
  it('recognizes comic kind keywords', () => {
    expect(isComicKind('漫画')).toBe(true)
    expect(isComicKind('Japanese Comic')).toBe(true)
    expect(isComicKind('Manga,热血')).toBe(true)
    expect(isComicKind('玄幻,言情')).toBe(false)
    expect(isComicKind('')).toBe(false)
    expect(isComicKind(null)).toBe(false)
  })

  it('detects image-only chapters by content shape', () => {
    expect(looksLikeComicHtml(comicHtml(5))).toBe(true)
    // 一两张插图不算漫画章：正文插图章的排版语义必须保留（段距/缩进照常）
    expect(looksLikeComicHtml(comicHtml(2))).toBe(false)
    expect(looksLikeComicHtml('<p>纯文字章节</p>')).toBe(false)
    expect(looksLikeComicHtml('')).toBe(false)
  })

  it('does not mistake an illustration chapter with real prose for a comic', () => {
    const chapter = comicHtml(4)
      + '<p>第一段正文有相当多的文字内容，漫画启发式不能把这一章误判成图片章，否则'
      + '正常的段距和缩进就全被剥掉了，读起来反而难受。</p>'
    expect(looksLikeComicHtml(chapter)).toBe(false)
  })

  it('falls back to content heuristics without kind, kind wins when present', () => {
    // 无 kind：靠内容判定
    expect(detectComicChapter({}, comicHtml(6))).toBe(true)
    expect(detectComicChapter({}, '<p>第一章 今天天气不错。</p><p>他出了门。</p>')).toBe(false)
    // 有 kind：零成本直判（即使本章还有正文，比如连载漫画的卷首语）
    expect(detectComicChapter({ kind: '漫画' }, '<p>卷首语</p>')).toBe(true)
    expect(detectComicChapter(null, comicHtml(6))).toBe(true)
  })
})
