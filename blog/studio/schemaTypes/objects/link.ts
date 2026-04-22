import {defineType, defineField} from 'sanity'
import {LinkIcon} from '@sanity/icons'

/**
 * Portable text annotation used for both internal and external links.
 *
 * Why one annotation instead of two (internal/external):
 * - Editors don't want to pick a "link type" — they want to type or paste.
 *   The `linkType` field is set automatically by the input (or manually as fallback).
 * - Renderers branch on `linkType` to produce either a `<Link>` component or a
 *   plain `<a>` with rel attributes.
 *
 * The `sponsored`, `nofollow`, and `ugc` fields map directly to the HTML
 * `rel` attribute values and matter for SEO, affiliate disclosures, and
 * user-generated content policies.
 */
export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'linkType',
      title: 'Link type',
      type: 'string',
      options: {
        list: [
          {title: 'External URL', value: 'external'},
          {title: 'Internal post', value: 'post'},
          {title: 'Internal page', value: 'page'},
          {title: 'Author profile', value: 'author'},
          {title: 'Category', value: 'category'},
          {title: 'Email', value: 'email'},
          {title: 'Phone', value: 'phone'},
        ],
        layout: 'radio',
      },
      initialValue: 'external',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      title: 'URL',
      type: 'url',
      hidden: ({parent}) => parent?.linkType !== 'external',
      validation: (rule) =>
        rule.uri({scheme: ['http', 'https'], allowRelative: false}),
    }),
    defineField({
      name: 'email',
      title: 'Email address',
      type: 'string',
      hidden: ({parent}) => parent?.linkType !== 'email',
      validation: (rule) =>
        rule.custom((value, ctx) => {
          const parent = ctx.parent as {linkType?: string} | undefined
          if (parent?.linkType !== 'email') return true
          if (!value) return 'Email address is required.'
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Invalid email.'
        }),
    }),
    defineField({
      name: 'phone',
      title: 'Phone number',
      type: 'string',
      hidden: ({parent}) => parent?.linkType !== 'phone',
    }),
    defineField({
      name: 'post',
      title: 'Post',
      type: 'reference',
      to: [{type: 'post'}],
      hidden: ({parent}) => parent?.linkType !== 'post',
    }),
    defineField({
      name: 'page',
      title: 'Page',
      type: 'reference',
      to: [{type: 'page'}],
      hidden: ({parent}) => parent?.linkType !== 'page',
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: [{type: 'author'}],
      hidden: ({parent}) => parent?.linkType !== 'author',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{type: 'category'}],
      hidden: ({parent}) => parent?.linkType !== 'category',
    }),
    defineField({
      name: 'openInNewTab',
      title: 'Open in new tab',
      type: 'boolean',
      initialValue: false,
      description:
        'Recommended for external links. Triggers target="_blank" and rel="noopener".',
    }),
    defineField({
      name: 'nofollow',
      title: 'Nofollow',
      type: 'boolean',
      initialValue: false,
      hidden: ({parent}) => parent?.linkType !== 'external',
      description: 'Tells search engines not to pass link equity. Use for untrusted content.',
    }),
    defineField({
      name: 'sponsored',
      title: 'Sponsored',
      type: 'boolean',
      initialValue: false,
      hidden: ({parent}) => parent?.linkType !== 'external',
      description:
        'Required by Google for paid/affiliate links. Adds rel="sponsored".',
    }),
    defineField({
      name: 'ugc',
      title: 'User-generated content',
      type: 'boolean',
      initialValue: false,
      hidden: ({parent}) => parent?.linkType !== 'external',
      description: 'Use for links inside reader comments or forum posts.',
    }),
  ],
})
