import {defineType, defineArrayMember, defineField} from 'sanity'
import {ImageIcon} from '@sanity/icons'

/**
 * The portable text config used by post bodies. This is the single most
 * impactful schema choice for a blog — everything that can appear in the
 * reading experience goes through here.
 *
 * The principle: each thing that renders distinctly on the page is its own
 * object type. Don't overload `block` styles to represent callouts or pull
 * quotes; don't smuggle YouTube URLs into a `link` annotation. Separate
 * types give editors the right affordance and renderers unambiguous markup.
 *
 * Blocks (array members): image, callout, codeBlock, embed, gallery,
 *   pullQuote, disclosure, divider, newsletterCta, relatedPostCard.
 * Annotations (inline marks with data): link, footnote.
 * Decorators (inline marks, plain): strong, em, code, underline,
 *   strike-through, highlight.
 * Styles: normal, h2, h3, h4, blockquote, lead (larger first-paragraph).
 *
 * Note: post titles are h1, so the body tops out at h2 for correct
 * heading structure. Enforce this by not offering an h1 style.
 */
export const blockContent = defineType({
  name: 'blockContent',
  title: 'Block content',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'Lead paragraph', value: 'lead'},
        {title: 'Heading 2', value: 'h2'},
        {title: 'Heading 3', value: 'h3'},
        {title: 'Heading 4', value: 'h4'},
        {title: 'Blockquote', value: 'blockquote'},
      ],
      lists: [
        {title: 'Bullet', value: 'bullet'},
        {title: 'Numbered', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Strong', value: 'strong'},
          {title: 'Emphasis', value: 'em'},
          {title: 'Code', value: 'code'},
          {title: 'Underline', value: 'underline'},
          {title: 'Strike', value: 'strike-through'},
          {title: 'Highlight', value: 'highlight'},
        ],
        annotations: [
          {type: 'link'},
          {type: 'footnote'},
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      icon: ImageIcon,
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alt text',
          description:
            'Describe the image for screen readers and search engines. Required — decorative-only images are rare in editorial content.',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'caption',
          type: 'string',
          title: 'Caption',
          description: 'Optional. Shown below the image.',
        }),
        defineField({
          name: 'credit',
          type: 'string',
          title: 'Credit',
          description:
            'Optional. Photographer / source attribution. Rendered separately from the caption so it can be styled or linked differently.',
        }),
        defineField({
          name: 'link',
          type: 'url',
          title: 'Image link',
          description:
            'Optional. If set, the image becomes a clickable link. Use for source attribution or lightbox overrides.',
        }),
      ],
    }),
    defineArrayMember({type: 'callout'}),
    defineArrayMember({type: 'codeBlock'}),
    defineArrayMember({type: 'embed'}),
    defineArrayMember({type: 'gallery'}),
    defineArrayMember({type: 'pullQuote'}),
    defineArrayMember({type: 'disclosure'}),
    defineArrayMember({type: 'divider'}),
    defineArrayMember({type: 'newsletterCta'}),
    defineArrayMember({type: 'relatedPostCard'}),
  ],
})
