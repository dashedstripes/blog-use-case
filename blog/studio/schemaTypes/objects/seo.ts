import {defineType, defineField} from 'sanity'
import {SearchIcon} from '@sanity/icons'
import {SeoPreview} from '../../components/SeoPreview'
import {CharacterMeter} from '../../components/CharacterMeter'

/**
 * Every post, page, category, and siteSettings doc embeds this. Designed so
 * that an unset field falls back to a sensible default on the frontend:
 *   - metaTitle falls back to the document's title
 *   - metaDescription falls back to the document's excerpt
 *   - shareImage falls back to coverImage, then to siteSettings.defaultSeo
 *   - canonicalUrl falls back to the document's own resolved URL
 *
 * Don't duplicate defaults into the Studio — resolve them in the GROQ
 * query or the frontend. Editors only see these fields when they want to
 * *override* the default, which keeps the UI honest.
 */
export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  icon: SearchIcon,
  options: {
    collapsible: true,
    collapsed: true,
  },
  fieldsets: [
    {name: 'social', title: 'Social sharing', options: {collapsible: true, collapsed: false}},
    {name: 'advanced', title: 'Advanced', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      name: 'metaTitle',
      type: 'string',
      title: 'Meta title',
      description:
        'Shown as the page title in search results. Leave blank to fall back to the document title. Aim for 50–60 characters.',
      components: {input: CharacterMeter},
      validation: (rule) =>
        rule.max(70).warning('Titles over 70 characters get truncated in Google.'),
    }),
    defineField({
      name: 'metaDescription',
      type: 'text',
      title: 'Meta description',
      rows: 3,
      description:
        'Shown as the snippet under the title in search results. Aim for 120–160 characters.',
      components: {input: CharacterMeter},
      validation: (rule) =>
        rule.max(160).warning('Descriptions over 160 characters get truncated in Google.'),
    }),
    defineField({
      name: 'preview',
      type: 'string',
      title: 'Search result preview',
      readOnly: true,
      components: {input: SeoPreview},
    }),
    defineField({
      name: 'shareImage',
      fieldset: 'social',
      type: 'image',
      title: 'Share image',
      description:
        'Used when the page is shared on social media. 1200×630 (Facebook / Twitter summary_large_image) is the widest-compatible format.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alt text',
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: 'ogTitle',
      fieldset: 'social',
      type: 'string',
      title: 'Open Graph title',
      description:
        'Override for social sharing. Leave blank to reuse meta title.',
      validation: (rule) => rule.max(90),
    }),
    defineField({
      name: 'ogDescription',
      fieldset: 'social',
      type: 'text',
      rows: 2,
      title: 'Open Graph description',
      description:
        'Override for social sharing. Leave blank to reuse meta description.',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'twitterCard',
      fieldset: 'social',
      type: 'string',
      title: 'Twitter card type',
      options: {
        list: [
          {title: 'Summary', value: 'summary'},
          {title: 'Summary large image', value: 'summary_large_image'},
        ],
      },
      initialValue: 'summary_large_image',
    }),
    defineField({
      name: 'canonicalUrl',
      fieldset: 'advanced',
      type: 'url',
      title: 'Canonical URL',
      description:
        'Set this only if this post was originally published elsewhere (e.g. cross-posted from Medium, Dev.to, a personal site). Leave blank to use this site as the canonical source.',
    }),
    defineField({
      name: 'schemaType',
      fieldset: 'advanced',
      title: 'Schema.org type',
      type: 'string',
      description:
        'Used to generate JSON-LD structured data. `BlogPosting` is the safe default; pick a more specific type if it fits.',
      options: {
        list: [
          {title: 'BlogPosting (default)', value: 'BlogPosting'},
          {title: 'NewsArticle', value: 'NewsArticle'},
          {title: 'Article', value: 'Article'},
          {title: 'HowTo', value: 'HowTo'},
          {title: 'Review', value: 'Review'},
          {title: 'Recipe', value: 'Recipe'},
          {title: 'TechArticle', value: 'TechArticle'},
          {title: 'OpinionNewsArticle', value: 'OpinionNewsArticle'},
        ],
      },
      initialValue: 'BlogPosting',
    }),
    defineField({
      name: 'robots',
      fieldset: 'advanced',
      title: 'Robots directives',
      type: 'object',
      options: {columns: 2},
      fields: [
        defineField({
          name: 'noIndex',
          title: 'noindex',
          type: 'boolean',
          description: 'Hide this page from search engine indexes.',
          initialValue: false,
        }),
        defineField({
          name: 'noFollow',
          title: 'nofollow',
          type: 'boolean',
          description: 'Tell search engines not to follow links on this page.',
          initialValue: false,
        }),
        defineField({
          name: 'noArchive',
          title: 'noarchive',
          type: 'boolean',
          description: 'Prevent cached copies (Google cache, Wayback).',
          initialValue: false,
        }),
        defineField({
          name: 'noSnippet',
          title: 'nosnippet',
          type: 'boolean',
          description:
            'Prevent search engines from showing a snippet preview in results.',
          initialValue: false,
        }),
      ],
    }),
    defineField({
      name: 'focusKeyphrase',
      fieldset: 'advanced',
      type: 'string',
      title: 'Focus keyphrase',
      description:
        'Optional. A primary phrase this post should rank for. Not rendered — used by validation checks and editorial tooling.',
    }),
  ],
  preview: {
    select: {title: 'metaTitle', description: 'metaDescription'},
    prepare: ({title, description}) => ({
      title: title || 'SEO (using defaults)',
      subtitle: description,
    }),
  },
})
