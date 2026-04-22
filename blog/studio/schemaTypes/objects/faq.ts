import {defineType, defineField, defineArrayMember} from 'sanity'
import {HelpCircleIcon} from '@sanity/icons'

/**
 * A Q&A pair. Used both inline in post bodies and as a top-level `faq`
 * array on posts. A list of these on a post enables schema.org FAQPage
 * structured data, which can surface as rich results in Google.
 */
export const faq = defineType({
  name: 'faq',
  title: 'FAQ item',
  type: 'object',
  icon: HelpCircleIcon,
  fields: [
    defineField({
      name: 'question',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'answer',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [
            {title: 'Bullet', value: 'bullet'},
            {title: 'Numbered', value: 'number'},
          ],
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
  preview: {
    select: {question: 'question', answer: 'answer'},
    prepare: ({question, answer}) => {
      const firstBlock = answer?.[0]
      const text = firstBlock?.children
        ?.map((c: {text?: string}) => c.text)
        .filter(Boolean)
        .join(' ')
      return {
        title: question,
        subtitle: text?.slice(0, 80),
      }
    },
  },
})
