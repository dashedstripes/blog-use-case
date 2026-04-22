import {Stack, Text, Card, Flex, Box} from '@sanity/ui'
import {useFormValue} from 'sanity'

/**
 * Google-SERP-style preview of the meta title + description. Falls back to
 * the parent document's title and excerpt when the SEO fields are empty,
 * matching the fallback resolution on a sensible frontend.
 *
 * Shows truncation inline (55/155 char targets) so editors can see when
 * they're over the limit without switching fields.
 */
export function SeoPreview() {
  const metaTitle = useFormValue(['seo', 'metaTitle']) as string | undefined
  const metaDescription = useFormValue(['seo', 'metaDescription']) as string | undefined

  const fallbackTitle =
    (useFormValue(['title']) as string | undefined) ||
    (useFormValue(['name']) as string | undefined)
  const fallbackDescription =
    (useFormValue(['excerpt']) as string | undefined) ||
    (useFormValue(['summary']) as string | undefined) ||
    (useFormValue(['description']) as string | undefined)

  const slug = useFormValue(['slug']) as {current?: string} | undefined

  const title = metaTitle || fallbackTitle || 'Your post title'
  const description =
    metaDescription ||
    fallbackDescription ||
    'A preview of how this page will look in Google search results. Fill in the SEO fields to override this default.'

  const usingFallbackTitle = !metaTitle
  const usingFallbackDescription = !metaDescription

  return (
    <Card padding={4} radius={2} shadow={1} tone="transparent">
      <Stack space={3}>
        <Flex align="center" gap={2}>
          <Box
            style={{
              width: 16,
              height: 16,
              borderRadius: 4,
              background: '#e5e7eb',
              display: 'inline-block',
            }}
          />
          <Text size={1} muted>
            example.com
            {slug?.current ? ` › ${slug.current}` : ''}
          </Text>
        </Flex>
        <Text
          size={3}
          weight="medium"
          style={{color: '#1a0dab', lineHeight: 1.3}}
        >
          {truncate(title, 60)}
        </Text>
        <Text size={1} muted style={{lineHeight: 1.5}}>
          {truncate(description, 160)}
        </Text>
        {(usingFallbackTitle || usingFallbackDescription) && (
          <Text size={0} muted style={{fontStyle: 'italic'}}>
            Using fallback{' '}
            {[
              usingFallbackTitle && 'title',
              usingFallbackDescription && 'description',
            ]
              .filter(Boolean)
              .join(' and ')}
            .
          </Text>
        )}
      </Stack>
    </Card>
  )
}

function truncate(value: string, max: number): string {
  if (value.length <= max) return value
  return `${value.slice(0, max - 1).trimEnd()}…`
}
