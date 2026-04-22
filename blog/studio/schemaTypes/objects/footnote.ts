import {defineType, defineField, defineArrayMember} from 'sanity'

/**
 * Portable text annotation used for footnotes. Unlike a link (which has a
 * `href`), a footnote has its own inline content. The frontend numbers
 * them automatically in order of appearance and renders a list at the
 * bottom of the article.
 */
export const footnote = defineType({
  name: 'footnote',
  title: 'Footnote',
  type: 'object',
  fields: [
    defineField({
      name: 'content',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'},
              {title: 'Code', value: 'code'},
            ],
            annotations: [{type: 'link'}],
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
})
