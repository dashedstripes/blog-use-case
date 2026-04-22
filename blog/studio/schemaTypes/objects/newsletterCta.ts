import {defineType, defineField} from 'sanity'
import {EnvelopeIcon} from '@sanity/icons'

/**
 * Inline newsletter signup prompt. Keeping this as a structured block (vs
 * an embed or raw HTML) lets the frontend A/B test the copy, swap the form
 * component, or suppress it for paying subscribers — without touching the
 * content model.
 */
export const newsletterCta = defineType({
  name: 'newsletterCta',
  title: 'Newsletter CTA',
  type: 'object',
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: 'headline',
      type: 'string',
      initialValue: 'Subscribe to the newsletter',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'body',
      type: 'text',
      rows: 2,
      description: 'One or two sentences. Keep it concrete about what they get.',
    }),
    defineField({
      name: 'buttonLabel',
      type: 'string',
      initialValue: 'Subscribe',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'variant',
      type: 'string',
      options: {
        list: [
          {title: 'Inline card', value: 'inline'},
          {title: 'Full-width banner', value: 'banner'},
          {title: 'Minimal (text + button)', value: 'minimal'},
        ],
        layout: 'radio',
      },
      initialValue: 'inline',
    }),
  ],
  preview: {
    select: {headline: 'headline', variant: 'variant'},
    prepare: ({headline, variant}) => ({
      title: headline,
      subtitle: `Newsletter CTA — ${variant}`,
    }),
  },
})
