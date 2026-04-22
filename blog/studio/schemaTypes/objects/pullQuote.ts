import {defineType, defineField} from 'sanity'
import {BlockquoteIcon} from '@sanity/icons'

/**
 * A pull quote is distinct from a blockquote:
 * - A blockquote cites external material (usually styled with a left border).
 * - A pull quote highlights a memorable phrase from the article itself,
 *   typically rendered at a larger size, centered, with decorative marks.
 *
 * Making it a separate object type lets the frontend style them differently
 * without fighting over CSS, and lets editors pick the right tool.
 */
export const pullQuote = defineType({
  name: 'pullQuote',
  title: 'Pull quote',
  type: 'object',
  icon: BlockquoteIcon,
  fields: [
    defineField({
      name: 'quote',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'attribution',
      type: 'string',
      description: 'Optional. Who is being quoted?',
    }),
    defineField({
      name: 'alignment',
      type: 'string',
      options: {
        list: [
          {title: 'Left', value: 'left'},
          {title: 'Center', value: 'center'},
          {title: 'Right', value: 'right'},
        ],
        layout: 'radio',
      },
      initialValue: 'center',
    }),
  ],
  preview: {
    select: {quote: 'quote', attribution: 'attribution'},
    prepare: ({quote, attribution}) => ({
      title: (quote as string | undefined)?.slice(0, 80) || 'Pull quote',
      subtitle: attribution ? `— ${attribution}` : undefined,
    }),
  },
})
