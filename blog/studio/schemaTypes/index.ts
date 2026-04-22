// Documents
import {post} from './documents/post'
import {author} from './documents/author'
import {category} from './documents/category'
import {tag} from './documents/tag'
import {series} from './documents/series'
import {page} from './documents/page'
import {navigation} from './documents/navigation'
import {redirect} from './documents/redirect'
import {siteSettings} from './documents/siteSettings'

// Objects — top-level, reusable
import {seo} from './objects/seo'
import {blockContent} from './objects/blockContent'
import {link} from './objects/link'
import {footnote} from './objects/footnote'
import {socialLink} from './objects/socialLink'

// Objects — inline body blocks
import {callout} from './objects/callout'
import {codeBlock} from './objects/codeBlock'
import {embed} from './objects/embed'
import {gallery} from './objects/gallery'
import {pullQuote} from './objects/pullQuote'
import {disclosure} from './objects/disclosure'
import {divider} from './objects/divider'
import {newsletterCta} from './objects/newsletterCta'
import {relatedPostCard} from './objects/relatedPostCard'
import {faq} from './objects/faq'

export const schemaTypes = [
  // Documents
  post,
  author,
  category,
  tag,
  series,
  page,
  navigation,
  redirect,
  siteSettings,
  // Shared objects
  seo,
  blockContent,
  link,
  footnote,
  socialLink,
  // Inline body blocks
  callout,
  codeBlock,
  embed,
  gallery,
  pullQuote,
  disclosure,
  divider,
  newsletterCta,
  relatedPostCard,
  faq,
]
