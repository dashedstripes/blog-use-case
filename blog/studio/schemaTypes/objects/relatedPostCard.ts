import {defineType, defineField} from 'sanity'
import {BookIcon} from '@sanity/icons'

/**
 * Inline "read also" card that links to another post. The frontend
 * resolves the reference and renders a full preview card (cover, title,
 * excerpt). Keeping it as a reference (rather than duplicated text) means
 * the card stays accurate if the target post is renamed or updated.
 */
export const relatedPostCard = defineType({
  name: 'relatedPostCard',
  title: 'Related post card',
  type: 'object',
  icon: BookIcon,
  fields: [
    defineField({
      name: 'post',
      type: 'reference',
      to: [{type: 'post'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'label',
      type: 'string',
      description:
        'Optional label shown above the card. e.g. "Read also", "Related", "If you liked this".',
      initialValue: 'Read also',
    }),
  ],
  preview: {
    select: {title: 'post.title', label: 'label', media: 'post.coverImage'},
    prepare: ({title, label, media}) => ({
      title: title || 'Related post',
      subtitle: label,
      media,
    }),
  },
})
