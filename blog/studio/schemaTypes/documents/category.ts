import {defineType, defineField} from 'sanity'
import {TagIcon} from '@sanity/icons'

/**
 * Categories are the editorial spine of the blog — broad, stable, few.
 * Hierarchy is supported (parent → child) but discouraged for small
 * blogs; it adds complexity for marginal benefit and creates URL-
 * structure debates.
 *
 * Each category gets a cover image and an accent color so category index
 * pages and post cards can have distinct identities without needing
 * hardcoded CSS per category.
 */
export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title', maxLength: 64},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 2,
      description:
        'Used on the category index page and as the default meta description for the category route.',
    }),
    defineField({
      name: 'coverImage',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
      ],
      description: 'Optional. Banner image for the category index page.',
    }),
    defineField({
      name: 'accentColor',
      type: 'string',
      description:
        'Optional hex color used to tint category badges and the index hero. e.g. `#ff4d00`.',
      validation: (rule) =>
        rule
          .regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, {name: 'hex color'})
          .warning('Use a CSS-compatible hex color (e.g. #ff4d00).'),
    }),
    defineField({
      name: 'parent',
      type: 'reference',
      to: [{type: 'category'}],
      description:
        'Optional. Makes this a sub-category. Use sparingly — one level of nesting is usually the ceiling.',
      options: {
        filter: ({document}) => {
          if (!document?._id) return {filter: 'true'}
          const id = document._id.replace(/^drafts\./, '')
          return {
            filter: '_id != $id',
            params: {id},
          }
        },
      },
    }),
    defineField({
      name: 'order',
      type: 'number',
      description:
        'Optional display order. Lower numbers come first. Leave blank to sort alphabetically.',
    }),
    defineField({
      name: 'seo',
      type: 'seo',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'description',
      media: 'coverImage',
      parent: 'parent.title',
    },
    prepare: ({title, subtitle, media, parent}) => ({
      title: parent ? `${parent} › ${title}` : title,
      subtitle,
      media,
    }),
  },
  orderings: [
    {title: 'Manual order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}, {field: 'title', direction: 'asc'}]},
    {title: 'Title A–Z', name: 'titleAsc', by: [{field: 'title', direction: 'asc'}]},
  ],
})
