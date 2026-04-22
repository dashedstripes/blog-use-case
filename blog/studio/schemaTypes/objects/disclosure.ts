import {defineType, defineField} from 'sanity'
import {WarningOutlineIcon} from '@sanity/icons'

/**
 * Inline disclosure block for sponsored content or affiliate links.
 * Separate from `callout` because:
 * - It has specific legal weight (FTC in the US, CMA in the UK) — renderers
 *   often treat it differently (e.g. auto-placed at the top of a post).
 * - It's machine-readable: exporters, RSS feeds, and ad networks can detect it.
 */
export const disclosure = defineType({
  name: 'disclosure',
  title: 'Disclosure',
  type: 'object',
  icon: WarningOutlineIcon,
  fields: [
    defineField({
      name: 'kind',
      title: 'Disclosure kind',
      type: 'string',
      options: {
        list: [
          {title: 'Sponsored content', value: 'sponsored'},
          {title: 'Affiliate links', value: 'affiliate'},
          {title: 'Gifted product', value: 'gifted'},
          {title: 'Paid partnership', value: 'partnership'},
          {title: 'Editorial standards', value: 'editorial'},
          {title: 'AI-assisted content', value: 'ai'},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sponsor',
      type: 'string',
      description: 'Optional. Name of the sponsor / partner.',
      hidden: ({parent}) =>
        !['sponsored', 'gifted', 'partnership'].includes(parent?.kind),
    }),
    defineField({
      name: 'body',
      title: 'Disclosure text',
      type: 'text',
      rows: 3,
      description:
        'Optional override. If empty, the frontend will render a default disclosure based on the kind.',
    }),
  ],
  preview: {
    select: {kind: 'kind', sponsor: 'sponsor'},
    prepare: ({kind, sponsor}) => ({
      title: `${kind?.charAt(0).toUpperCase()}${kind?.slice(1)} disclosure`,
      subtitle: sponsor,
    }),
  },
})
