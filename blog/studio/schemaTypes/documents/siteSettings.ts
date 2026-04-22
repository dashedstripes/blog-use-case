import {defineType, defineField, defineArrayMember} from 'sanity'
import {CogIcon} from '@sanity/icons'

/**
 * Site-wide configuration, accessed as a singleton via the Studio structure.
 * Covers:
 *   - Identity (title, description, logo, favicon, canonical URL)
 *   - Default SEO fallbacks
 *   - Social profiles (rendered in headers/footers)
 *   - Footer content and legal pages
 *   - Newsletter provider configuration
 *   - Analytics IDs
 *   - Announcement bar (site-wide banner)
 *   - Custom robots.txt additions
 *
 * Don't add per-page overrides here — those belong on the post/page/
 * category documents. This is only for things that genuinely apply across
 * the whole site.
 */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    {name: 'identity', title: 'Identity', default: true},
    {name: 'defaults', title: 'SEO defaults'},
    {name: 'social', title: 'Social'},
    {name: 'footer', title: 'Footer'},
    {name: 'newsletter', title: 'Newsletter'},
    {name: 'announcement', title: 'Announcement'},
    {name: 'analytics', title: 'Analytics'},
    {name: 'advanced', title: 'Advanced'},
  ],
  fields: [
    // ── Identity ─────────────────────────────────────────────────────────────
    defineField({
      name: 'title',
      title: 'Site title',
      type: 'string',
      group: 'identity',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tagline',
      type: 'string',
      group: 'identity',
      description: 'A short tagline rendered under or beside the site title.',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'description',
      title: 'Site description',
      type: 'text',
      rows: 2,
      group: 'identity',
      description: 'Default meta description for the home page and any page without its own.',
    }),
    defineField({
      name: 'url',
      title: 'Canonical URL',
      type: 'url',
      group: 'identity',
      description:
        'The public URL of the blog, with protocol and no trailing slash. Used to build absolute URLs for SEO, RSS, and sitemaps.',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'logo',
      type: 'image',
      group: 'identity',
      options: {hotspot: false},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          description: 'Usually the site name.',
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: 'logoDark',
      title: 'Logo (dark mode)',
      type: 'image',
      group: 'identity',
      description: 'Optional. Used when the site is in dark mode.',
      options: {hotspot: false},
    }),
    defineField({
      name: 'favicon',
      type: 'image',
      group: 'identity',
      description: 'Square, minimum 512×512. Used for favicons and PWA icons.',
    }),
    defineField({
      name: 'language',
      type: 'string',
      group: 'identity',
      description: 'BCP 47 language tag used for the site\'s `<html lang>` attribute. e.g. `en`, `en-GB`, `fr`.',
      initialValue: 'en',
      validation: (rule) => rule.required(),
    }),

    // ── SEO defaults ─────────────────────────────────────────────────────────
    defineField({
      name: 'defaultSeo',
      title: 'Default SEO',
      type: 'seo',
      group: 'defaults',
      description:
        'Fallback SEO values used when a post or page does not specify its own.',
    }),

    // ── Social ───────────────────────────────────────────────────────────────
    defineField({
      name: 'socialLinks',
      title: 'Social profiles',
      type: 'array',
      of: [defineArrayMember({type: 'socialLink'})],
      group: 'social',
      description: 'Rendered in the header, footer, and author schema.org data.',
    }),

    // ── Footer ───────────────────────────────────────────────────────────────
    defineField({
      name: 'footerContent',
      title: 'Footer content',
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
            ],
            annotations: [{type: 'link'}],
          },
        }),
      ],
      group: 'footer',
      description: 'Free-form footer block. Copyright, address, legal line.',
    }),
    defineField({
      name: 'legalPages',
      title: 'Legal pages',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'page'}]})],
      group: 'footer',
      description:
        'Usually privacy policy, terms, cookies. Rendered as a list in the footer.',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'copyrightText',
      type: 'string',
      group: 'footer',
      description:
        'Rendered as-is in the footer. Supports `{year}` placeholder which the frontend can substitute.',
      initialValue: '© {year} — All rights reserved.',
    }),

    // ── Newsletter ───────────────────────────────────────────────────────────
    defineField({
      name: 'newsletter',
      type: 'object',
      group: 'newsletter',
      fields: [
        defineField({
          name: 'enabled',
          title: 'Newsletter enabled',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'provider',
          type: 'string',
          options: {
            list: [
              {title: 'Buttondown', value: 'buttondown'},
              {title: 'ConvertKit', value: 'convertkit'},
              {title: 'Mailchimp', value: 'mailchimp'},
              {title: 'Substack', value: 'substack'},
              {title: 'Ghost', value: 'ghost'},
              {title: 'Beehiiv', value: 'beehiiv'},
              {title: 'Loops', value: 'loops'},
              {title: 'Custom / self-hosted', value: 'custom'},
            ],
          },
          hidden: ({parent}) => !parent?.enabled,
        }),
        defineField({
          name: 'signupUrl',
          type: 'url',
          description:
            'Form endpoint or hosted signup page. Frontend uses this to wire up signup forms.',
          hidden: ({parent}) => !parent?.enabled,
        }),
        defineField({
          name: 'defaultHeadline',
          type: 'string',
          initialValue: 'Subscribe to the newsletter',
          hidden: ({parent}) => !parent?.enabled,
        }),
        defineField({
          name: 'defaultBody',
          type: 'text',
          rows: 2,
          description: 'Default supporting copy for newsletter CTAs. Individual CTAs can override.',
          hidden: ({parent}) => !parent?.enabled,
        }),
      ],
    }),

    // ── Announcement ─────────────────────────────────────────────────────────
    defineField({
      name: 'announcement',
      title: 'Announcement bar',
      type: 'object',
      group: 'announcement',
      description:
        'Optional site-wide banner (above the header). Set a start and end date to auto-expire.',
      fields: [
        defineField({
          name: 'enabled',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'text',
          type: 'string',
          hidden: ({parent}) => !parent?.enabled,
          validation: (rule) =>
            rule.custom((value, ctx) => {
              const enabled = (ctx.parent as {enabled?: boolean} | undefined)?.enabled
              if (enabled && !value) return 'Text is required when the banner is enabled.'
              return true
            }),
        }),
        defineField({
          name: 'link',
          type: 'link',
          hidden: ({parent}) => !parent?.enabled,
        }),
        defineField({
          name: 'tone',
          type: 'string',
          options: {
            list: [
              {title: 'Info', value: 'info'},
              {title: 'Success', value: 'success'},
              {title: 'Warning', value: 'warning'},
              {title: 'Danger', value: 'danger'},
            ],
            layout: 'radio',
          },
          initialValue: 'info',
          hidden: ({parent}) => !parent?.enabled,
        }),
        defineField({
          name: 'startsAt',
          type: 'datetime',
          description: 'Optional. Show only after this time.',
          hidden: ({parent}) => !parent?.enabled,
        }),
        defineField({
          name: 'endsAt',
          type: 'datetime',
          description: 'Optional. Hide after this time.',
          hidden: ({parent}) => !parent?.enabled,
        }),
      ],
    }),

    // ── Analytics ────────────────────────────────────────────────────────────
    defineField({
      name: 'analytics',
      type: 'object',
      group: 'analytics',
      fields: [
        defineField({name: 'plausibleDomain', title: 'Plausible domain', type: 'string'}),
        defineField({name: 'fathomSiteId', title: 'Fathom site ID', type: 'string'}),
        defineField({name: 'googleAnalyticsId', title: 'Google Analytics ID', type: 'string'}),
        defineField({name: 'umamiWebsiteId', title: 'Umami website ID', type: 'string'}),
        defineField({name: 'posthogProjectKey', title: 'PostHog project key', type: 'string'}),
      ],
    }),

    // ── Advanced ─────────────────────────────────────────────────────────────
    defineField({
      name: 'robotsTxtAdditions',
      title: 'robots.txt additions',
      type: 'text',
      rows: 4,
      group: 'advanced',
      description:
        'Optional extra lines appended to the site\'s robots.txt. e.g. `Disallow: /private/`.',
    }),
    defineField({
      name: 'rssLimit',
      title: 'RSS item limit',
      type: 'number',
      group: 'advanced',
      description: 'How many recent posts to include in the RSS feed.',
      initialValue: 20,
      validation: (rule) => rule.positive().integer().min(1).max(100),
    }),
  ],
  preview: {
    prepare: () => ({title: 'Site settings'}),
  },
})
