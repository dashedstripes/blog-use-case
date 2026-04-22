import {defineType, defineField, defineArrayMember} from 'sanity'
import {ImagesIcon} from '@sanity/icons'

export const gallery = defineType({
  name: 'gallery',
  title: 'Image gallery',
  type: 'object',
  icon: ImagesIcon,
  fields: [
    defineField({
      name: 'layout',
      type: 'string',
      options: {
        list: [
          {title: 'Grid', value: 'grid'},
          {title: 'Carousel', value: 'carousel'},
          {title: 'Masonry', value: 'masonry'},
          {title: 'Stacked', value: 'stacked'},
        ],
        layout: 'radio',
      },
      initialValue: 'grid',
    }),
    defineField({
      name: 'images',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              type: 'string',
              title: 'Alt text',
              validation: (rule) => rule.required(),
            }),
            defineField({name: 'caption', type: 'string'}),
          ],
        }),
      ],
      validation: (rule) => rule.required().min(2),
    }),
    defineField({
      name: 'caption',
      title: 'Gallery caption',
      type: 'string',
      description: 'Optional caption for the gallery as a whole.',
    }),
  ],
  preview: {
    select: {
      count: 'images.length',
      layout: 'layout',
      firstImage: 'images.0',
      caption: 'caption',
    },
    prepare: ({count, layout, firstImage, caption}) => ({
      title: caption || `${layout} gallery`,
      subtitle: `${count || 0} images`,
      media: firstImage,
    }),
  },
})
