import type {PortableTextBlock, PortableTextTextBlock, PortableTextSpan} from 'sanity'

/**
 * Extract plain text from a portable text array. Used by reading time and
 * word count calculations. Drops everything that isn't a `span` inside a
 * text block — images, callouts, code blocks, etc. are ignored.
 *
 * Code blocks are deliberately excluded: a 50-line code listing isn't read
 * at 265 words per minute. If you want to include them, sum their length
 * separately with a different rate (120 wpm is a common approximation).
 */
export function toPlainText(blocks: PortableTextBlock[] | undefined): string {
  if (!blocks || !Array.isArray(blocks)) return ''

  return blocks
    .filter((block): block is PortableTextTextBlock => block._type === 'block')
    .map((block) =>
      (block.children ?? [])
        .filter((child): child is PortableTextSpan => child._type === 'span')
        .map((child) => child.text ?? '')
        .join(''),
    )
    .join('\n\n')
    .trim()
}

export function wordCount(blocks: PortableTextBlock[] | undefined): number {
  const text = toPlainText(blocks)
  if (!text) return 0
  return text.split(/\s+/).filter(Boolean).length
}

const AVERAGE_WORDS_PER_MINUTE = 265

/**
 * Returns reading time in minutes, rounded to the nearest whole minute,
 * with a floor of 1. Based on 265 wpm — the average for adult readers
 * on screen (Medium uses 275, Ghost uses 275, Apple News uses 200).
 */
export function readingTimeMinutes(blocks: PortableTextBlock[] | undefined): number {
  const words = wordCount(blocks)
  if (words === 0) return 0
  return Math.max(1, Math.round(words / AVERAGE_WORDS_PER_MINUTE))
}
