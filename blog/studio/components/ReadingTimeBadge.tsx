import {Card, Flex, Text, Badge} from '@sanity/ui'
import {ClockIcon} from '@sanity/icons'
import {useFormValue} from 'sanity'
import {readingTimeMinutes, wordCount} from '../lib/portableText'
import type {PortableTextBlock} from 'sanity'

/**
 * Computed read-only field that displays reading time and word count from
 * the body. Editors can't edit the value directly — they edit the body,
 * and this recomputes live.
 *
 * A separate `readingTimeOverride` field on the post lets editors correct
 * the value when the computation is wrong (e.g. a post that's mostly code).
 */
export function ReadingTimeBadge() {
  const body = useFormValue(['body']) as PortableTextBlock[] | undefined
  const override = useFormValue(['readingTimeOverride']) as number | undefined

  const words = wordCount(body)
  const computed = readingTimeMinutes(body)
  const minutes = override ?? computed

  return (
    <Card padding={3} radius={2} tone="transparent" border>
      <Flex align="center" gap={3}>
        <Text>
          <ClockIcon />
        </Text>
        <Text size={1}>
          <strong>{minutes ? `${minutes} min read` : 'No content yet'}</strong>
          {words > 0 && (
            <Text as="span" size={1} muted>
              {' '}
              · {words.toLocaleString()} words
            </Text>
          )}
        </Text>
        {override !== undefined && override !== computed && (
          <Badge tone="caution" fontSize={0}>
            Overridden (computed: {computed} min)
          </Badge>
        )}
      </Flex>
    </Card>
  )
}
