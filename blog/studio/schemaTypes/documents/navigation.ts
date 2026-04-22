import {defineType, defineField, defineArrayMember} from 'sanity'
import {MenuIcon} from '@sanity/icons'

/**
 * Editor-controlled menus. The `location` field lets a single schema power
 * multiple menus (primary header, footer, mobile). The frontend queries by
 * location. This avoids the two failure modes:
 *   - Hardcoded menus in the frontend (editors can't change them)
 *   - A giant `navigation` singleton with every menu inside (hard to edit,
 *     easy to conflict)
 */
export const navigation = defineType({
  name: 'navigation',
  title: 'Navigation',
  type: 'document',
  icon: MenuIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'Internal label. Editors see this in the Studio list.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'location',
      type: 'string',
      options: {
        list: [
          {title: 'Primary header', value: 'header'},
          {title: 'Footer', value: 'footer'},
          {title: 'Mobile', value: 'mobile'},
          {title: 'Sidebar', value: 'sidebar'},
        ],
        layout: 'radio',
      },
      description:
        'Where this menu renders on the site. Only one menu per location is queried.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'items',
      title: 'Menu items',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'navItem',
          fields: [
            defineField({
              name: 'label',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'link',
              type: 'link',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'children',
              title: 'Submenu',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'navSubItem',
                  fields: [
                    defineField({
                      name: 'label',
                      type: 'string',
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: 'link',
                      type: 'link',
                      validation: (rule) => rule.required(),
                    }),
                  ],
                  preview: {
                    select: {title: 'label', subtitle: 'link.linkType'},
                  },
                }),
              ],
            }),
          ],
          preview: {
            select: {
              label: 'label',
              linkType: 'link.linkType',
              childCount: 'children.length',
            },
            prepare: ({label, linkType, childCount}) => ({
              title: label,
              subtitle: childCount
                ? `${linkType} + ${childCount} children`
                : linkType,
            }),
          },
        }),
      ],
      validation: (rule) => rule.min(1),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      location: 'location',
      itemCount: 'items.length',
    },
    prepare: ({title, location, itemCount}) => ({
      title,
      subtitle: `${location} — ${itemCount || 0} items`,
    }),
  },
})
