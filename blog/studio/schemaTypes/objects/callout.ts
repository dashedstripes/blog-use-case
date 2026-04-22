import {defineType, defineField, defineArrayMember} from 'sanity'
import {InfoOutlineIcon} from '@sanity/icons'

/**
 * An inline callout box. Common on technical blogs for "Note", "Tip",
 * "Warning", etc. The `variant` drives the visual treatment on the frontend;
 * the content is portable text so authors can include links, code, emphasis.
 */
export const callout = defineType({
  name: 'callout',
  title: 'Callout',
  type: 'object',
  icon: InfoOutlineIcon,
  fields: [
    defineField({
      name: 'variant',
      title: 'Variant',
      type: 'string',
      options: {
        list: [
          {title: 'Note', value: 'note'},
          {title: 'Tip', value: 'tip'},
          {title: 'Info', value: 'info'},
          {title: 'Success', value: 'success'},
          {title: 'Warning', value: 'warning'},
          {title: 'Danger', value: 'danger'},
        ],
        layout: 'radio',
      },
      initialValue: 'note',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      type: 'string',
      description:
        'Optional heading. Leave blank to use the variant name (e.g. "Warning").',
    }),
    defineField({
      name: 'body',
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
  preview: {
    select: {variant: 'variant', title: 'title', body: 'body'},
    prepare: ({variant, title, body}) => {
      const firstBlock = body?.[0]
      const text = firstBlock?.children
        ?.map((c: {text?: string}) => c.text)
        .filter(Boolean)
        .join(' ')
      return {
        title: title || variant?.charAt(0).toUpperCase() + variant?.slice(1),
        subtitle: text?.slice(0, 80),
      }
    },
  },
})
