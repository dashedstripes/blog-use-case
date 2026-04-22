import {defineType, defineField} from 'sanity'

export const socialLink = defineType({
  name: 'socialLink',
  title: 'Social link',
  type: 'object',
  fields: [
    defineField({
      name: 'platform',
      type: 'string',
      options: {
        list: [
          {title: 'Website', value: 'website'},
          {title: 'X / Twitter', value: 'twitter'},
          {title: 'LinkedIn', value: 'linkedin'},
          {title: 'GitHub', value: 'github'},
          {title: 'GitLab', value: 'gitlab'},
          {title: 'Mastodon', value: 'mastodon'},
          {title: 'Bluesky', value: 'bluesky'},
          {title: 'Threads', value: 'threads'},
          {title: 'YouTube', value: 'youtube'},
          {title: 'Instagram', value: 'instagram'},
          {title: 'TikTok', value: 'tiktok'},
          {title: 'Dribbble', value: 'dribbble'},
          {title: 'Behance', value: 'behance'},
          {title: 'RSS', value: 'rss'},
          {title: 'Newsletter', value: 'newsletter'},
          {title: 'Other', value: 'other'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'label',
      type: 'string',
      description: 'Optional display label. Defaults to the platform name.',
      hidden: ({parent}) => parent?.platform !== 'other',
    }),
    defineField({
      name: 'url',
      type: 'url',
      validation: (rule) =>
        rule
          .required()
          .uri({scheme: ['http', 'https', 'mailto']}),
    }),
  ],
  preview: {
    select: {platform: 'platform', label: 'label', url: 'url'},
    prepare: ({platform, label, url}) => ({
      title: label || platform,
      subtitle: url,
    }),
  },
})
