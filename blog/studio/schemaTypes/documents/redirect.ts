import {defineType, defineField} from 'sanity'
import {TransferIcon} from '@sanity/icons'

/**
 * Editor-managed URL redirects. When you rename a post, retire a category,
 * or migrate from another platform, you need redirects — and you want the
 * editor, not a deploy, to own them.
 *
 * Implementation hint: the frontend reads all redirects at build time (or
 * via a middleware/edge function for instant effect) and emits
 * 301/302/307/308 responses.
 */
export const redirect = defineType({
  name: 'redirect',
  title: 'Redirect',
  type: 'document',
  icon: TransferIcon,
  fields: [
    defineField({
      name: 'from',
      title: 'From path',
      type: 'string',
      description:
        'The old URL path, starting with a `/`. e.g. `/2019/old-post-slug` or `/authors/jane`.',
      validation: (rule) =>
        rule
          .required()
          .regex(/^\/.+/, {name: 'path starting with /'})
          .custom((value) => {
            if (!value) return true
            if (value.includes('://'))
              return 'Enter a path (starts with /), not a full URL.'
            return true
          }),
    }),
    defineField({
      name: 'to',
      title: 'To',
      type: 'string',
      description:
        'The destination path (starts with `/`) or a full URL. If pointing at another document, consider using the `destination` reference instead so the redirect stays valid on rename.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'destination',
      title: 'Destination document (recommended)',
      description:
        'Optional. If set, overrides the `To` field with the document\'s current URL. Safer across slug changes.',
      type: 'reference',
      to: [{type: 'post'}, {type: 'page'}, {type: 'category'}, {type: 'author'}, {type: 'series'}, {type: 'tag'}],
    }),
    defineField({
      name: 'statusCode',
      type: 'number',
      title: 'Status code',
      options: {
        list: [
          {title: '301 — Moved Permanently', value: 301},
          {title: '302 — Found (temporary)', value: 302},
          {title: '307 — Temporary Redirect (preserves method)', value: 307},
          {title: '308 — Permanent Redirect (preserves method)', value: 308},
        ],
      },
      initialValue: 301,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'note',
      type: 'string',
      description: 'Optional editorial note. e.g. "Migrated from WordPress, 2024-03."',
    }),
  ],
  preview: {
    select: {from: 'from', to: 'to', destination: 'destination.slug.current'},
    prepare: ({from, to, destination}) => ({
      title: from,
      subtitle: `→ ${destination ? `/${destination}` : to}`,
    }),
  },
})
