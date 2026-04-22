# SEO Deep Dive

SEO for a blog covers three layers: the content model (what fields exist), the rendered HTML (meta tags, structured data, canonical links), and the site infrastructure (sitemaps, robots.txt, redirects). The reference Studio handles the first layer; the other two are frontend responsibilities this reference explains so you can brief them correctly.

---

## Table of contents

- [The SEO object (fields and fallback resolution)](#the-seo-object)
- [Schema.org structured data (JSON-LD)](#schemaorg-structured-data-json-ld)
- [Canonical URLs and cross-posting](#canonical-urls-and-cross-posting)
- [Robots directives](#robots-directives)
- [Open Graph and Twitter cards](#open-graph-and-twitter-cards)
- [Hreflang for localized sites](#hreflang-for-localized-sites)
- [Sitemap and robots.txt](#sitemap-and-robotstxt)
- [RSS](#rss)
- [Common mistakes](#common-mistakes)

---

## The SEO object

Every page-rendering document embeds `seo` — posts, pages, categories, authors, series, siteSettings. The object has four groups:

1. **Core meta:** `metaTitle`, `metaDescription`, `preview` (read-only SERP preview).
2. **Social:** `shareImage`, `ogTitle`, `ogDescription`, `twitterCard`.
3. **Advanced:** `canonicalUrl`, `schemaType`, `robots`, `focusKeyphrase`.

### Fallback resolution (frontend)

Every field should have a fallback. The Studio doesn't store defaults — the frontend resolves them, keeping editor intent clean ("this field is empty because I want the default") separate from stored values.

Recommended resolution for a post:

```
finalMetaTitle      = post.seo.metaTitle     || post.title
finalMetaDescription = post.seo.metaDescription || post.excerpt || siteSettings.description
finalShareImage      = post.seo.shareImage    || post.coverImage || siteSettings.defaultSeo.shareImage
finalOgTitle         = post.seo.ogTitle       || finalMetaTitle
finalOgDescription   = post.seo.ogDescription || finalMetaDescription
finalCanonical       = post.seo.canonicalUrl  || `${siteSettings.url}/blog/${post.slug.current}`
finalSchemaType      = post.seo.schemaType    || 'BlogPosting'
```

For categories, authors, series, pages — analogous.

### Character targets

- **Title:** ideal 40–60 characters, hard max 70. Over 70 gets truncated in Google.
- **Description:** ideal 120–160 characters, hard max 200. Over 160 gets truncated.

The reference Studio's `CharacterMeter` component enforces these visually in the UI.

---

## Schema.org structured data (JSON-LD)

Emit JSON-LD in the `<head>` of every post / page / category / author. The `seo.schemaType` field determines the `@type`. Minimum for a post:

```json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "<post.title>",
  "description": "<finalMetaDescription>",
  "image": "<finalShareImage URL>",
  "datePublished": "<post.publishedAt>",
  "dateModified": "<post.updatedAt || post.publishedAt>",
  "author": [
    {
      "@type": "Person",
      "name": "<author.name>",
      "url": "<siteSettings.url>/authors/<author.slug.current>"
    }
  ],
  "publisher": {
    "@type": "Organization",
    "name": "<siteSettings.title>",
    "logo": {
      "@type": "ImageObject",
      "url": "<siteSettings.logo URL>"
    }
  },
  "mainEntityOfPage": "<finalCanonical>"
}
```

### FAQ structured data

If `post.faq` has items, emit an additional `FAQPage` block:

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "<faq.question>",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "<plain-text version of faq.answer>"
      }
    }
  ]
}
```

### Per-contentType variants

- `tutorial` → `HowTo` (if steps are structured) or `TechArticle`
- `review` → `Review` with `itemReviewed` — requires extra fields
- `news` → `NewsArticle` — stricter rules on `datePublished`
- `opinion` → `OpinionNewsArticle`
- `interview` → `BlogPosting` is fine; no good match exists
- `case_study` → `Article`

Don't over-engineer — `BlogPosting` for everything is a fine starting point. Only specialise when you know Google will reward it.

---

## Canonical URLs and cross-posting

The `seo.canonicalUrl` field exists for one purpose: telling Google "this post was originally published somewhere else."

- **If blank:** frontend sets `<link rel="canonical">` to the post's URL on this site. Default.
- **If set:** frontend uses the explicit URL. Used when cross-posting to Medium / Dev.to / Substack.

Do not hand-set canonical to the same URL the post already resolves to — it's a no-op that often ends up wrong when slugs change.

---

## Robots directives

The `seo.robots` object has four independent flags. They map to HTML meta:

```html
<meta name="robots" content="noindex,nofollow,noarchive,nosnippet">
```

Omit values that are false. Most posts should have all four false.

- **`noIndex`** — hide from search. Use for staging previews, thin content, outdated posts you don't want to delete.
- **`noFollow`** — don't pass link equity from this page's outbound links. Rare.
- **`noArchive`** — prevent cached copies (Google cache, Wayback Machine snapshots). Useful for frequently-updated pages.
- **`noSnippet`** — prevent search engines from showing a snippet. Rare; usually you want the snippet.

---

## Open Graph and Twitter cards

Fallbacks handle most cases. Override via `seo.ogTitle`, `seo.ogDescription`, `seo.shareImage` when:

- Social-optimised copy diverges from SEO copy (punchier on Twitter, neutral for Google).
- Share image needs to be different from cover image (e.g. cover is landscape, social wants 1200×630 with branding).

`seo.twitterCard` defaults to `summary_large_image`. Use `summary` for short posts without a hero image.

Frontend emits:

```html
<meta property="og:type" content="article">
<meta property="og:title" content="<finalOgTitle>">
<meta property="og:description" content="<finalOgDescription>">
<meta property="og:image" content="<finalShareImage URL>">
<meta property="og:url" content="<finalCanonical>">
<meta property="article:published_time" content="<post.publishedAt>">
<meta property="article:modified_time" content="<post.updatedAt>">
<meta property="article:author" content="<author.name>">
<meta property="article:section" content="<first category.title>">
<meta property="article:tag" content="<tag.title>">  <!-- one per tag -->

<meta name="twitter:card" content="<seo.twitterCard>">
<meta name="twitter:title" content="<finalOgTitle>">
<meta name="twitter:description" content="<finalOgDescription>">
<meta name="twitter:image" content="<finalShareImage URL>">
```

---

## Hreflang for localized sites

If using document-level i18n, emit `<link rel="alternate" hreflang="...">` in the head for every locale variant of the current page. See `localization-strategies.md` for the GROQ pattern that resolves siblings.

Minimum example:

```html
<link rel="alternate" hreflang="en" href="https://example.com/blog/my-post">
<link rel="alternate" hreflang="fr" href="https://example.com/fr/blog/mon-article">
<link rel="alternate" hreflang="x-default" href="https://example.com/blog/my-post">
```

---

## Sitemap and robots.txt

### Sitemap

Generate from GROQ at build time (static sites) or on-demand via a route handler (SSR). Include:

- All posts where `!post.excludeFromListings && publishedAt <= now()`
- All pages
- All category index pages
- All author pages
- All series pages
- All tag pages (if using tags)
- The home page

Use `_updatedAt` or `updatedAt` (whichever is later) for `<lastmod>`.

See `groq-patterns.md#sitemap` for the query.

### robots.txt

Construct dynamically from siteSettings:

```
User-agent: *
Allow: /

Sitemap: <siteSettings.url>/sitemap.xml

<siteSettings.robotsTxtAdditions>
```

---

## RSS

Generate an RSS feed at `/rss.xml` (or `/feed.xml`). Include the latest `siteSettings.rssLimit` published posts. Some consumers (email newsletter services, archives) render the full body; others (search aggregators) only need excerpt and URL. The standard compromise is: title, link, author, publishedAt, excerpt, cover image, and the body rendered as plain HTML.

Render portable text to HTML for the body using `@portabletext/to-html` or your framework's renderer. Skip inline blocks that don't make sense in RSS (newsletterCta, relatedPostCard) or render a stub.

---

## Common mistakes

- **Setting canonical to the same URL as the page.** No-op that breaks when slugs change. Leave it blank.
- **Hardcoding `<meta name="description">` as the excerpt without checking `seo.metaDescription`.** Violates the fallback principle — editors set the SEO field *to override*, and hardcoded fallbacks silently ignore them.
- **Omitting `og:image` because "Google doesn't use it."** Facebook, Twitter/X, LinkedIn, Slack, Discord, iMessage, WhatsApp do. Always emit.
- **Generating sitemaps from a naïve `*[_type == "post"]` query.** Includes drafts (check `publishedAt`), future-dated (check `<= now()`), excluded-from-listings, and noindex posts. Filter in the query — see `groq-patterns.md`.
- **Forgetting `article:modified_time` when updating posts.** The `updatedAt` field exists for this. Editors should update it; the `PublishChecklist` can nudge them if it's stale.
- **Putting `seo.focusKeyphrase` in rendered meta tags.** It's an editorial aid only — don't render it. Google ignores keyword meta tags since 2009.
