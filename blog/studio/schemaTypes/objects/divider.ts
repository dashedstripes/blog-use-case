import {defineType, defineField} from 'sanity'
import {RemoveIcon} from '@sanity/icons'

export const divider = defineType({
  name: 'divider',
  title: 'Section break',
  type: 'object',
  icon: RemoveIcon,
  fields: [
    defineField({
      name: 'style',
      type: 'string',
      options: {
        list: [
          {title: 'Line', value: 'line'},
          {title: 'Asterism (⁂)', value: 'asterism'},
          {title: 'Dots (• • •)', value: 'dots'},
          {title: 'Whitespace', value: 'space'},
        ],
        layout: 'radio',
      },
      initialValue: 'line',
    }),
    defineField({
      name: 'label',
      type: 'string',
      description:
        'Optional label rendered on the divider. e.g. "Part 2" or "Methodology".',
    }),
  ],
  preview: {
    select: {style: 'style', label: 'label'},
    prepare: ({style, label}) => ({
      title: label || 'Section break',
      subtitle: style,
    }),
  },
})
