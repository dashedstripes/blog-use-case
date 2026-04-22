import {defineType, defineField} from 'sanity'
import {DocumentIcon} from '@sanity/icons'

/**
 * Static pages — About, Contact, Privacy, Terms, Colophon. A blog almost
 * always needs these; without this schema, users end up hardcoding them in
 * the frontend, which defeats the whole "editors own the content" premise.
 *
 * Intentionally minimal: title, slug, portable text body, SEO. If a page
 * grows legs (landing page, pricing page, feature page), users should
 * consider a page builder — out of scope for a blog kit.
 */
export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 2,
      group: 'content',
      description: 'Used as the default meta description.',
    }),
    defineField({
      name: 'body',
      type: 'blockContent',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'showInFooter',
      type: 'boolean',
      group: 'content',
      description:
        'Convenience flag. If true, the page will appear in the footer nav automatically. You can still hand-curate the footer via the Navigation document.',
      initialValue: false,
    }),
    defineField({
      name: 'updatedAt',
      type: 'datetime',
      group: 'content',
      description:
        'When the page was last substantively updated. Legal pages should show this to readers.',
    }),
    defineField({
      name: 'seo',
      type: 'seo',
      group: 'seo',
    }),
  ],
  preview: {
    select: {title: 'title', slug: 'slug.current'},
    prepare: ({title, slug}) => ({
      title,
      subtitle: slug ? `/${slug}` : undefined,
    }),
  },
})
