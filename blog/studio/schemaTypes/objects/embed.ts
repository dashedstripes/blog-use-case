import {defineType, defineField} from 'sanity'
import {PlayIcon} from '@sanity/icons'

/**
 * Generic URL-based embed. The `provider` is derived from the URL on the
 * frontend (or by a preview component); editors just paste a URL and
 * everything else is done for them. An optional `caption` renders below.
 *
 * Why one `embed` type instead of `youtubeEmbed` / `twitterEmbed` / etc:
 * - Editors don't want to pick the right type — they want to paste.
 * - Frontend libraries (react-embed, @vercel/mdx-embed, oembed) already
 *   dispatch on URL; no need to duplicate that logic in the CMS.
 * - Adding a new provider means no schema migration.
 */
export const embed = defineType({
  name: 'embed',
  title: 'Embed',
  type: 'object',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'url',
      type: 'url',
      description:
        'Paste the URL of a YouTube video, tweet, CodePen, CodeSandbox, Figma file, Spotify track, etc. The frontend dispatches on the host.',
      validation: (rule) =>
        rule.required().uri({scheme: ['http', 'https']}),
    }),
    defineField({
      name: 'caption',
      type: 'string',
    }),
    defineField({
      name: 'aspectRatio',
      type: 'string',
      description:
        'Optional override. Most providers supply their own aspect ratio via oEmbed.',
      options: {
        list: [
          {title: '16:9', value: '16:9'},
          {title: '4:3', value: '4:3'},
          {title: '1:1', value: '1:1'},
          {title: '9:16 (vertical)', value: '9:16'},
        ],
      },
    }),
  ],
  preview: {
    select: {url: 'url', caption: 'caption'},
    prepare: ({url, caption}) => ({
      title: caption || 'Embed',
      subtitle: url,
    }),
  },
})
