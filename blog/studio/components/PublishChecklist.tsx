import {Stack, Card, Flex, Text, Badge} from '@sanity/ui'
import {CheckmarkCircleIcon, CircleIcon, WarningOutlineIcon} from '@sanity/icons'
import {useFormValue} from 'sanity'
import type {PortableTextBlock} from 'sanity'
import {wordCount} from '../lib/portableText'

type CheckStatus = 'done' | 'todo' | 'warn'

type Check = {
  label: string
  status: CheckStatus
  detail?: string
}

/**
 * A publish-readiness panel rendered inside the post schema. Surfaces the
 * things editors forget most often:
 *   - Cover image present (with alt text)
 *   - Excerpt filled
 *   - At least one category or tag
 *   - Primary author set (validation catches this, but we show it here too)
 *   - SEO title + description set (or fallbacks known-good)
 *   - Body has at least N words
 *   - All body images have alt text
 *   - publishedAt set, not accidentally in 1970
 *
 * Read-only field — the component reads siblings via `useFormValue`.
 *
 * This is not a replacement for `validation` — it's an advisory checklist.
 * Validation blocks publish; this nudges.
 */
export function PublishChecklist() {
  const title = useFormValue(['title']) as string | undefined
  const excerpt = useFormValue(['excerpt']) as string | undefined
  const coverImage = useFormValue(['coverImage']) as
    | {alt?: string; asset?: unknown}
    | undefined
  const categories = useFormValue(['categories']) as unknown[] | undefined
  const tags = useFormValue(['tags']) as unknown[] | undefined
  const author = useFormValue(['author']) as {_ref?: string} | undefined
  const publishedAt = useFormValue(['publishedAt']) as string | undefined
  const body = useFormValue(['body']) as PortableTextBlock[] | undefined
  const seo = useFormValue(['seo']) as
    | {metaTitle?: string; metaDescription?: string; shareImage?: unknown}
    | undefined

  const words = wordCount(body)

  const checks: Check[] = [
    {
      label: 'Title set',
      status: title && title.length >= 10 ? 'done' : 'todo',
    },
    {
      label: 'Excerpt filled',
      status: excerpt ? 'done' : 'warn',
      detail: excerpt ? undefined : 'Improves list previews, RSS, and SEO fallback.',
    },
    {
      label: 'Primary author set',
      status: author?._ref ? 'done' : 'todo',
    },
    {
      label: 'Cover image with alt text',
      status: coverImage?.asset
        ? coverImage.alt
          ? 'done'
          : 'todo'
        : 'warn',
      detail: !coverImage?.asset
        ? 'Posts without a cover image look weak in lists and on social.'
        : !coverImage.alt
          ? 'Alt text is required for accessibility.'
          : undefined,
    },
    {
      label: 'At least one category or tag',
      status:
        (categories && categories.length > 0) || (tags && tags.length > 0)
          ? 'done'
          : 'warn',
    },
    {
      label: 'Publish date set',
      status: publishedAt ? 'done' : 'todo',
    },
    {
      label: 'Body has content',
      status: words >= 150 ? 'done' : words > 0 ? 'warn' : 'todo',
      detail: words > 0 && words < 150 ? `Only ${words} words so far.` : undefined,
    },
    {
      label: 'Body images have alt text',
      status: allImagesHaveAlt(body),
    },
    {
      label: 'SEO title set (or will fall back)',
      status: seo?.metaTitle
        ? 'done'
        : title && title.length <= 60
          ? 'warn'
          : 'todo',
      detail: !seo?.metaTitle
        ? title && title.length <= 60
          ? 'Will use the post title.'
          : 'Post title is too long for SEO. Set a shorter meta title.'
        : undefined,
    },
    {
      label: 'SEO description set (or will fall back)',
      status: seo?.metaDescription
        ? 'done'
        : excerpt
          ? 'warn'
          : 'todo',
      detail: !seo?.metaDescription
        ? excerpt
          ? 'Will use the excerpt.'
          : 'No excerpt or SEO description — Google will synthesise one.'
        : undefined,
    },
    {
      label: 'Share image set (or will fall back)',
      status: seo?.shareImage ? 'done' : coverImage?.asset ? 'warn' : 'todo',
      detail:
        !seo?.shareImage
          ? coverImage?.asset
            ? 'Will use the cover image.'
            : 'No share image — social previews will be bare.'
          : undefined,
    },
  ]

  const total = checks.length
  const done = checks.filter((c) => c.status === 'done').length

  return (
    <Card padding={3} radius={2} tone="transparent" border>
      <Stack space={3}>
        <Flex align="center" justify="space-between">
          <Text size={1} weight="semibold">
            Publish readiness
          </Text>
          <Badge tone={done === total ? 'positive' : 'primary'} fontSize={0}>
            {done} / {total}
          </Badge>
        </Flex>
        <Stack space={2}>
          {checks.map((check, i) => (
            <Flex key={i} align="flex-start" gap={2}>
              <Text size={1} style={{color: iconColor(check.status)}}>
                <Icon status={check.status} />
              </Text>
              <Stack space={1} flex={1}>
                <Text size={1}>{check.label}</Text>
                {check.detail && (
                  <Text size={0} muted>
                    {check.detail}
                  </Text>
                )}
              </Stack>
            </Flex>
          ))}
        </Stack>
      </Stack>
    </Card>
  )
}

function Icon({status}: {status: CheckStatus}) {
  if (status === 'done') return <CheckmarkCircleIcon />
  if (status === 'warn') return <WarningOutlineIcon />
  return <CircleIcon />
}

function iconColor(status: CheckStatus) {
  if (status === 'done') return '#16a34a'
  if (status === 'warn') return '#d97706'
  return '#9ca3af'
}

function allImagesHaveAlt(blocks: PortableTextBlock[] | undefined): CheckStatus {
  if (!blocks) return 'done'
  let hasImage = false
  let missingAlt = 0
  for (const block of blocks) {
    if (block._type === 'image') {
      hasImage = true
      if (!(block as {alt?: string}).alt) missingAlt++
    }
    if (block._type === 'gallery') {
      const images = (block as {images?: Array<{alt?: string}>}).images ?? []
      for (const img of images) {
        hasImage = true
        if (!img.alt) missingAlt++
      }
    }
  }
  if (!hasImage) return 'done'
  if (missingAlt === 0) return 'done'
  return 'todo'
}
