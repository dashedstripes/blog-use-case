import {defineType, defineField, defineArrayMember} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons'
import {PublishChecklist} from '../../components/PublishChecklist'
import {SlugWithPreview} from '../../components/SlugWithPreview'
import {ReadingTimeBadge} from '../../components/ReadingTimeBadge'

/**
 * The core post type. Organised into five groups:
 *
 *   Content  — what a reader sees. Title, slug, excerpt, cover, body, FAQ.
 *   People   — authorship. Primary author, co-authors, editor, contributors.
 *   Taxonomy — how the post is categorised. Series, categories, tags.
 *   Meta     — publishing and editorial state. Dates, flags, disclosures.
 *   SEO      — embedded SEO object.
 *
 * The defaults favour multi-author, multi-category, series-aware blogs.
 * A single-author blog can hide the co-author / editor / contributor
 * fields with a conditional `hidden`, or remove them entirely — the
 * SKILL.md covers both.
 */
export const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'people', title: 'People'},
    {name: 'taxonomy', title: 'Taxonomy'},
    {name: 'meta', title: 'Meta'},
    {name: 'seo', title: 'SEO'},
  ],
  fieldsets: [
    {
      name: 'readiness',
      title: 'Publish readiness',
      group: 'meta',
      options: {collapsible: false},
    },
    {
      name: 'flags',
      title: 'Flags',
      group: 'meta',
      options: {columns: 2, collapsible: false},
    },
    {
      name: 'sponsorship',
      title: 'Sponsorship',
      group: 'meta',
      options: {collapsible: true, collapsed: true},
    },
    {
      name: 'metrics',
      title: 'Metrics',
      group: 'meta',
      options: {columns: 2, collapsible: true, collapsed: false},
    },
  ],
  fields: [
    // ── Content ──────────────────────────────────────────────────────────────
    defineField({
      name: 'title',
      type: 'string',
      group: 'content',
      description:
        'The article headline. Aim for 50–70 characters — shorter titles travel further on social.',
      validation: (rule) =>
        rule
          .required()
          .min(10)
          .max(120)
          .warning('Titles between 50 and 70 characters perform best.'),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      options: {source: 'title', maxLength: 96},
      components: {input: SlugWithPreview},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subtitle',
      type: 'string',
      group: 'content',
      description:
        'Optional deck / subtitle rendered beneath the headline. Gives editors an affordance for a second thought without cluttering the title.',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'excerpt',
      type: 'text',
      rows: 3,
      group: 'content',
      description:
        'A one- or two-sentence summary. Used in post lists, RSS, and as the fallback meta description.',
      validation: (rule) =>
        rule.max(280).warning('Excerpts over 280 characters look cramped in lists.'),
    }),
    defineField({
      name: 'keyTakeaways',
      title: 'Key takeaways (TL;DR)',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      group: 'content',
      description:
        'Optional bullet points summarising the post. Often rendered near the top for skim readers. Great for technical posts.',
      validation: (rule) => rule.max(6),
    }),
    defineField({
      name: 'coverImage',
      type: 'image',
      group: 'content',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alt text',
          validation: (rule) => rule.required(),
        }),
        defineField({name: 'caption', type: 'string'}),
        defineField({name: 'credit', type: 'string'}),
      ],
    }),
    defineField({
      name: 'body',
      type: 'blockContent',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'faq',
      title: 'Frequently asked questions',
      type: 'array',
      of: [defineArrayMember({type: 'faq'})],
      group: 'content',
      description:
        'Optional. If present, the frontend can render a FAQ section and emit FAQPage structured data.',
    }),

    // ── People ───────────────────────────────────────────────────────────────
    defineField({
      name: 'author',
      title: 'Primary author',
      type: 'reference',
      to: [{type: 'author'}],
      group: 'people',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'coAuthors',
      title: 'Co-authors',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'author'}]})],
      group: 'people',
      description:
        'Optional. Other authors who contributed writing. Rendered as "by Alice, Bob, and Carol".',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'editor',
      type: 'reference',
      to: [{type: 'author'}],
      group: 'people',
      description:
        'Optional. Displayed as "Edited by …". Useful for magazines / multi-contributor blogs.',
    }),
    defineField({
      name: 'contributors',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'contributor',
          fields: [
            defineField({
              name: 'author',
              type: 'reference',
              to: [{type: 'author'}],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'role',
              type: 'string',
              description: 'e.g. "Photography", "Illustrations", "Research", "Fact-checking".',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {name: 'author.name', role: 'role', media: 'author.avatar'},
            prepare: ({name, role, media}) => ({
              title: name,
              subtitle: role,
              media,
            }),
          },
        }),
      ],
      group: 'people',
    }),

    // ── Taxonomy ─────────────────────────────────────────────────────────────
    defineField({
      name: 'contentType',
      title: 'Content type',
      type: 'string',
      options: {
        list: [
          {title: 'Article', value: 'article'},
          {title: 'Tutorial', value: 'tutorial'},
          {title: 'Opinion', value: 'opinion'},
          {title: 'News', value: 'news'},
          {title: 'Review', value: 'review'},
          {title: 'Interview', value: 'interview'},
          {title: 'Guide', value: 'guide'},
          {title: 'Case study', value: 'case_study'},
          {title: 'Essay', value: 'essay'},
        ],
      },
      initialValue: 'article',
      group: 'taxonomy',
      description:
        'Broad classification. Drives schema.org type, related-content logic, and sometimes template variation.',
    }),
    defineField({
      name: 'difficulty',
      type: 'string',
      options: {
        list: [
          {title: 'Beginner', value: 'beginner'},
          {title: 'Intermediate', value: 'intermediate'},
          {title: 'Advanced', value: 'advanced'},
        ],
        layout: 'radio',
      },
      group: 'taxonomy',
      description:
        'Optional. Relevant for tutorials and guides. Hide for other content types via a custom input if needed.',
    }),
    defineField({
      name: 'series',
      type: 'reference',
      to: [{type: 'series'}],
      group: 'taxonomy',
      description: 'Optional. If this post is part of an ordered series.',
    }),
    defineField({
      name: 'orderInSeries',
      type: 'number',
      group: 'taxonomy',
      description: 'Required when `series` is set. 1-indexed.',
      validation: (rule) =>
        rule.positive().integer().custom((value, ctx) => {
          const hasSeries = (ctx.document as {series?: unknown} | null)?.series
          if (hasSeries && !value) return 'Required when series is set.'
          return true
        }),
      hidden: ({document}) => !document?.series,
    }),
    defineField({
      name: 'categories',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'category'}]})],
      group: 'taxonomy',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'tags',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'tag'}]})],
      group: 'taxonomy',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'relatedPosts',
      title: 'Related posts (manual)',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'post'}]})],
      group: 'taxonomy',
      description:
        'Optional manual curation. If empty, the frontend can fall back to posts sharing the most categories/tags.',
      validation: (rule) => rule.max(4).unique(),
    }),

    // ── Meta ─────────────────────────────────────────────────────────────────
    defineField({
      name: 'readiness',
      title: 'Publish readiness',
      type: 'string',
      readOnly: true,
      components: {input: PublishChecklist},
      group: 'meta',
      fieldset: 'readiness',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      group: 'meta',
      description:
        'When the post should go live. Posts dated in the future are treated as scheduled and hidden from listings until the date passes.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last updated',
      type: 'datetime',
      group: 'meta',
      description:
        'When the post was last substantively updated. Small typo fixes don\'t need a new date. Displayed as "Updated on …".',
    }),
    defineField({
      name: 'featured',
      type: 'boolean',
      fieldset: 'flags',
      group: 'meta',
      description: 'Surface this post on the homepage and category indexes.',
      initialValue: false,
    }),
    defineField({
      name: 'pinned',
      type: 'boolean',
      fieldset: 'flags',
      group: 'meta',
      description: 'Pin to the top of listings regardless of publish date.',
      initialValue: false,
    }),
    defineField({
      name: 'excludeFromListings',
      title: 'Hide from listings',
      type: 'boolean',
      fieldset: 'flags',
      group: 'meta',
      description:
        'The post stays accessible at its URL but does not appear in lists, RSS, or sitemaps. Useful for standalone landing posts.',
      initialValue: false,
    }),
    defineField({
      name: 'disableComments',
      type: 'boolean',
      fieldset: 'flags',
      group: 'meta',
      description:
        'If your frontend supports comments, disable them for this post.',
      initialValue: false,
    }),
    defineField({
      name: 'sponsored',
      type: 'boolean',
      fieldset: 'sponsorship',
      group: 'meta',
      initialValue: false,
      description:
        'Flag this post as sponsored. The frontend should prepend an automatic disclosure.',
    }),
    defineField({
      name: 'sponsor',
      type: 'string',
      fieldset: 'sponsorship',
      group: 'meta',
      hidden: ({document}) => !document?.sponsored,
      description: 'Name of the sponsor or paying partner.',
      validation: (rule) =>
        rule.custom((value, ctx) => {
          const sponsored = (ctx.document as {sponsored?: boolean} | null)?.sponsored
          if (sponsored && !value) return 'Sponsor name required for sponsored posts.'
          return true
        }),
    }),
    defineField({
      name: 'readingTimeMinutes',
      title: 'Reading time',
      type: 'string',
      fieldset: 'metrics',
      readOnly: true,
      components: {input: ReadingTimeBadge},
      group: 'meta',
      description: 'Computed from the body (~265 wpm).',
    }),
    defineField({
      name: 'readingTimeOverride',
      title: 'Reading time override (minutes)',
      type: 'number',
      fieldset: 'metrics',
      group: 'meta',
      description:
        'Optional. Use only if the computed value is wrong (e.g. a post that is mostly code listings).',
      validation: (rule) => rule.positive().integer().max(180),
    }),

    // ── SEO ──────────────────────────────────────────────────────────────────
    defineField({
      name: 'seo',
      type: 'seo',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      media: 'coverImage',
      publishedAt: 'publishedAt',
      sponsored: 'sponsored',
      pinned: 'pinned',
      featured: 'featured',
    },
    prepare: ({title, author, media, publishedAt, sponsored, pinned, featured}) => {
      const flags = [
        pinned && '📌',
        featured && '⭐',
        sponsored && '💸',
      ]
        .filter(Boolean)
        .join(' ')
      const date = publishedAt
        ? new Date(publishedAt).toLocaleDateString()
        : 'Unscheduled'
      const status =
        publishedAt && new Date(publishedAt) > new Date()
          ? `Scheduled for ${date}`
          : date
      return {
        title: flags ? `${flags} ${title}` : title,
        subtitle: author ? `${author} — ${status}` : status,
        media,
      }
    },
  },
  orderings: [
    {
      title: 'Published (newest first)',
      name: 'publishedAtDesc',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
    {
      title: 'Published (oldest first)',
      name: 'publishedAtAsc',
      by: [{field: 'publishedAt', direction: 'asc'}],
    },
    {
      title: 'Last updated',
      name: 'updatedAtDesc',
      by: [
        {field: 'updatedAt', direction: 'desc'},
        {field: 'publishedAt', direction: 'desc'},
      ],
    },
    {
      title: 'Title A–Z',
      name: 'titleAsc',
      by: [{field: 'title', direction: 'asc'}],
    },
  ],
})
