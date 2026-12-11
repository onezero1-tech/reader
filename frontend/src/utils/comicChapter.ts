/** 漫画章节识别。
 *
 *  漫画章的排版诉求与小说完全不同：图片必须**块级、顶格、无缝**拼接 —— 行内
 *  `<img>` 的基线空隙会按行高把每张图之间撑出一条白缝，`<p>` 的段距也会在页与
 *  页之间垫出空行，整章看起来断成一片一片。
 *
 *  判据（任一命中即视为漫画）：
 *  1. 书籍 `kind` 含漫画类关键词（legado 书源的分类字段，最可靠）；
 *  2. 内容形态启发式：章节里「纯图片块」≥ 3 且可见文字极少 —— 在线漫画的
 *     ruleContent 就是逐行 `<img>`，正文几乎只有页码/水印。
 *
 *  纯字符串实现（不碰 DOM），可以在 vitest 的 node 环境直接单测。 */

export interface ComicBookMeta {
  kind?: string | null
}

export function isComicKind(kind?: string | null): boolean {
  return /漫画|comic|manga|卡通|cartoon/i.test((kind ?? '').trim())
}

/** 段落块匹配（非贪婪、引号感知由简化版承担：漫画章节的 `<p>` 结构极简单）。 */
const PARAGRAPH_BLOCK = /<p\b[^>]*>([\s\S]*?)<\/p\s*>/gi

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ')
}

/** 内容形态判 comic：≥3 个纯图片段落，且段落可见文字总量极少。 */
export function looksLikeComicHtml(html: string): boolean {
  if (!html || !/<img[\s/>]/i.test(html)) return false
  let imageOnly = 0
  let textLength = 0
  PARAGRAPH_BLOCK.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = PARAGRAPH_BLOCK.exec(html)) !== null) {
    const hasImage = /<img[\s/>]/i.test(match[1])
    const text = stripTags(match[1]).trim()
    if (hasImage && !text) imageOnly++
    else textLength += text.length
  }
  // 内容没有 <p> 结构（整章只有换行分隔的裸 <img>）时按行计数。
  if (imageOnly === 0) {
    const lines = html.split(/\r?\n|<br\s*\/?>/i)
    for (const line of lines) {
      const text = stripTags(line).trim()
      if (/<img[\s/>]/i.test(line) && !text) imageOnly++
      else textLength += text.length
    }
  }
  // 文字预算按图数放宽（每图 ~10 字，页码/水印量级，也容纳少量对话），
  // 避免把「多插图 + 真实正文」的小说章节误判成漫画 —— 那会把正常段距
  // 与缩进全部剥掉。
  return imageOnly >= 3 && textLength <= Math.max(40, imageOnly * 10)
}

/** 漫画章判定：kind 优先（零成本、最可靠），内容启发式兜底。 */
export function detectComicChapter(meta: ComicBookMeta | null | undefined, html: string): boolean {
  if (isComicKind(meta?.kind)) return true
  return looksLikeComicHtml(html)
}
