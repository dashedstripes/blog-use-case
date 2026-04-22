import {defineType, defineField, defineArrayMember} from 'sanity'
import {UserIcon} from '@sanity/icons'

/**
 * Authors are real people with bios, credentials, and lives outside this
 * blog. Treat them as such:
 *   - Separate short bio (card / inline) from long bio (profile page).
 *   - Pronouns are a first-class, optional field — not a custom hack.
 *   - `isStaff` distinguishes salaried contributors from guest writers so
 *     the Studio structure and filters can separate them.
 *   - `expertise` links authors to categories/tags so "posts by authors who
 *     specialise in X" becomes a real query.
 *
 * We store `email` but don't surface it by default. Use it for editorial
 * comms (author reviews, CMS notifications) rather than public display.
 */
export const author = defineType({
  name: 'author',
  title: 'Author',
  type: 'document',
  icon: UserIcon,
  groups: [
    {name: 'profile', title: 'Profile', default: true},
    {name: 'about', title: 'About'},
    {name: 'social', title: 'Social'},
    {name: 'admin', title: 'Admin'},
  ],
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      group: 'profile',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'profile',
      options: {source: 'name', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'pronouns',
      type: 'string',
      group: 'profile',
      description: 'Optional. e.g. "she/her", "they/them". Rendered beside the name.',
    }),
    defineField({
      name: 'role',
      type: 'string',
      group: 'profile',
      description: 'Job title or editorial role. e.g. "Staff writer", "Senior editor", "Guest contributor".',
    }),
    defineField({
      name: 'avatar',
      type: 'image',
      group: 'profile',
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
      name: 'shortBio',
      title: 'Short bio',
      type: 'text',
      rows: 2,
      group: 'about',
      description:
        'One or two sentences. Shown next to post bylines and in author cards. Keep to 240 characters or less.',
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: 'bio',
      title: 'Full bio',
      type: 'array',
      group: 'about',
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
      description: 'Longer bio for the author profile page.',
    }),
    defineField({
      name: 'expertise',
      type: 'array',
      of: [
        defineArrayMember({type: 'reference', to: [{type: 'category'}]}),
        defineArrayMember({type: 'reference', to: [{type: 'tag'}]}),
      ],
      group: 'about',
      description:
        'Topics this author covers. Used for "posts by experts in X" and author recommendation logic.',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'location',
      type: 'string',
      group: 'about',
      description: 'Optional. e.g. "Berlin", "Remote".',
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social links',
      type: 'array',
      of: [defineArrayMember({type: 'socialLink'})],
      group: 'social',
    }),
    defineField({
      name: 'isStaff',
      title: 'Staff author',
      type: 'boolean',
      group: 'admin',
      initialValue: true,
      description:
        'Staff authors appear under "Staff" in the Studio structure. Turn off for guest contributors and external experts.',
    }),
    defineField({
      name: 'email',
      type: 'string',
      group: 'admin',
      description:
        'Editorial contact email. Not rendered publicly unless your frontend explicitly exposes it.',
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Invalid email.'
        }),
    }),
    defineField({
      name: 'joinedAt',
      type: 'datetime',
      group: 'admin',
      description: 'Optional. When this author joined.',
    }),
    defineField({
      name: 'seo',
      type: 'seo',
      group: 'admin',
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'role',
      media: 'avatar',
      isStaff: 'isStaff',
    },
    prepare: ({title, subtitle, media, isStaff}) => ({
      title,
      subtitle: [isStaff ? undefined : 'Guest', subtitle].filter(Boolean).join(' — '),
      media,
    }),
  },
  orderings: [
    {title: 'Name A–Z', name: 'nameAsc', by: [{field: 'name', direction: 'asc'}]},
    {title: 'Joined (newest first)', name: 'joinedDesc', by: [{field: 'joinedAt', direction: 'desc'}]},
  ],
})
