import {defineType, defineField} from 'sanity'
import {StackCompactIcon} from '@sanity/icons'

/**
 * A series groups posts that should be read in order — tutorials, long-form
 * investigations, "advent of code" style runs. Critical distinction from
 * `category`:
 *   - Category = taxonomy. Many posts, unordered, overlapping.
 *   - Series = narrative. Ordered, finite, one author (usually).
 *
 * Posts carry a reference to their series AND an `orderInSeries` number.
 * We don't embed the posts on the series document — that would invert the
 * edit flow (you'd edit a post by navigating through its series).
 */
export const series = defineType({
  name: 'series',
  title: 'Series',
  type: 'document',
  icon: StackCompactIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 3,
      description:
        'A paragraph describing what the series covers and who it is for. Rendered on the series index page.',
      validation: (rule) => rule.required(),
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
    }),
    defineField({
      name: 'status',
      title: 'Series status',
      type: 'string',
      options: {
        list: [
          {title: 'In progress', value: 'in_progress'},
          {title: 'Complete', value: 'complete'},
          {title: 'On hold', value: 'on_hold'},
          {title: 'Abandoned', value: 'abandoned'},
        ],
        layout: 'radio',
      },
      initialValue: 'in_progress',
    }),
    defineField({
      name: 'expectedLength',
      type: 'number',
      title: 'Expected number of parts',
      description:
        'Optional. Displayed as "Part X of Y" on posts. Leave blank for open-ended series.',
      validation: (rule) => rule.positive().integer(),
    }),
    defineField({
      name: 'seo',
      type: 'seo',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      status: 'status',
      media: 'coverImage',
    },
    prepare: ({title, status, media}) => ({
      title,
      subtitle: status ? status.replace('_', ' ') : undefined,
      media,
    }),
  },
})
