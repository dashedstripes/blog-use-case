import {Stack, Text, Card} from '@sanity/ui'
import {useFormValue, type SlugInputProps} from 'sanity'

/**
 * Renders the default slug input and adds a live preview of the full URL
 * beneath it. Pulls the site URL from `siteSettings.url` via a form value
 * — but that only works on the `siteSettings` doc itself. On other docs
 * the preview uses a generic placeholder; the frontend can resolve the
 * actual URL at publish time.
 *
 * The `pathPrefix` is heuristic: `/blog/…` for posts, `/series/…` for
 * series, etc. The component reads the document's `_type` to pick the
 * right prefix.
 */
const PREFIX_BY_TYPE: Record<string, string> = {
  post: '/blog',
  page: '',
  category: '/category',
  author: '/authors',
  series: '/series',
  tag: '/tag',
}

export function SlugWithPreview(props: SlugInputProps) {
  const {renderDefault, value} = props
  const docType = useFormValue(['_type']) as string | undefined
  const prefix = docType && docType in PREFIX_BY_TYPE ? PREFIX_BY_TYPE[docType] : ''
  const slug = value?.current

  return (
    <Stack space={2}>
      {renderDefault(props)}
      {slug && (
        <Card padding={3} radius={2} tone="transparent" border>
          <Text size={1} muted>
            Preview URL: <span style={{color: '#1a0dab'}}>{`https://your-site.com${prefix}/${slug}`}</span>
          </Text>
        </Card>
      )}
    </Stack>
  )
}
