import {defineType, defineField} from 'sanity'
import {TagsIcon} from '@sanity/icons'

/**
 * Tags are complementary to categories, not a replacement:
 *   - Category: ~5–15 broad, editorially-curated, mutually exclusive-ish.
 *   - Tag: many (dozens to hundreds), free-form, cross-cutting.
 *
 * Tags are documents (not strings) so they can be renamed without migration,
 * redirected when merged, and described on a per-tag index page. If the
 * user explicitly wants ad-hoc string tags, the SKILL.md covers that
 * variation.
 */
export const tag = defineType({
  name: 'tag',
  title: 'Tag',
  type: 'document',
  icon: TagsIcon,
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
        'Optional. Shown on the tag index page and used as the default meta description.',
    }),
  ],
  preview: {
    select: {title: 'title', subtitle: 'description'},
  },
})
