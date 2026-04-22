# GROQ Patterns for a Blog

The full query set a blog needs, written to be TypeGen-ready (`defineQuery` from `groq`), parameterised (never interpolated), and projected (never naked `*`). Copy these into a `queries.ts` in the frontend or a sanity client module; adjust field names if the user renamed anything.

Every query assumes the reference Studio schema. Locale-aware variants are noted inline where relevant — see `localization-strategies.md` for the full treatment.

---

## Table of contents

- [Setup and imports](#setup-and-imports)
- [Post queries](#post-queries)
- [Author queries](#author-queries)
- [Taxonomy queries (category, tag, series)](#taxonomy-queries)
- [Page and navigation queries](#page-and-navigation-queries)
- [Homepage and feature queries](#homepage-and-feature-queries)
- [RSS and sitemap queries](#rss-and-sitemap-queries)
- [Search and related posts](#search-and-related-posts)
- [Redirect lookup](#redirect-lookup)
- [Performance rules of thumb](#performance-rules-of-thumb)

---

## Setup and imports

```ts
import {defineQuery} from 'groq'
```

All queries below are declared via `defineQuery` so TypeGen picks them up. After writing queries, run:

```bash
npm run typegen
```

Which regenerates `sanity.types.ts` with a typed result per query name.

---

## Post queries

### `postsListQuery` — paginated list

```ts
export const postsListQuery = defineQuery(/* groq */ `
  *[_type == "post"
    && defined(publishedAt)
    && publishedAt <= now()
    && excludeFromListings != true
    && seo.robots.noIndex != true
  ] | order(pinned desc, publishedAt desc) [$start...$end] {
    _id,
    title,
    subtitle,
    "slug": slug.current,
    excerpt,
    publishedAt,
    updatedAt,
    featured,
    pinned,
    sponsored,
    contentType,
    "coverImage": coverImage{alt, asset, caption},
    "author": author->{name, "slug": slug.current, "avatar": avatar{alt, asset}},
    "categories": categories[]->{_id, title, "slug": slug.current, accentColor},
    "readingTimeMinutes": coalesce(readingTimeOverride, 0)
  }
`)
```

Pagination via `$start` / `$end`. At call site: `params: {start: page * pageSize, end: (page + 1) * pageSize}`.

Note `readingTimeOverride`; the *computed* reading time should be done client-side from the body (the body isn't fetched in list queries). Or compute in the frontend by passing the full body — then read it from the projection.

### `postBySlugQuery` — single post with everything

```ts
export const postBySlugQuery = defineQuery(/* groq */ `
  *[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    subtitle,
    "slug": slug.current,
    excerpt,
    keyTakeaways,
    publishedAt,
    updatedAt,
    contentType,
    difficulty,
    featured,
    pinned,
    sponsored,
    sponsor,
    disableComments,
    readingTimeOverride,
    "coverImage": coverImage{alt, asset, caption, credit},
    body[]{
      ...,
      _type == "image" => {..., asset->},
      _type == "gallery" => {..., images[]{..., asset->}},
      _type == "relatedPostCard" => {
        ...,
        post->{title, "slug": slug.current, excerpt, "coverImage": coverImage{alt, asset}}
      },
      markDefs[]{
        ...,
        _type == "link" => {
          ...,
          post->{"slug": slug.current},
          page->{"slug": slug.current},
          author->{"slug": slug.current},
          category->{"slug": slug.current}
        }
      }
    },
    faq,
    "author": author->{
      _id, name, "slug": slug.current, pronouns, role, shortBio,
      "avatar": avatar{alt, asset},
      socialLinks
    },
    "coAuthors": coAuthors[]->{
      _id, name, "slug": slug.current, "avatar": avatar{alt, asset}
    },
    "editor": editor->{_id, name, "slug": slug.current},
    "contributors": contributors[]{
      role,
      "author": author->{_id, name, "slug": slug.current, "avatar": avatar{alt, asset}}
    },
    "series": series->{
      _id, title, "slug": slug.current, summary, expectedLength, status
    },
    orderInSeries,
    "categories": categories[]->{_id, title, "slug": slug.current, accentColor, description},
    "tags": tags[]->{_id, title, "slug": slug.current},
    "relatedPostsManual": relatedPosts[]->{
      _id, title, "slug": slug.current, excerpt,
      "coverImage": coverImage{alt, asset}
    },
    seo
  }
`)
```

The inline projections on `body[]` resolve image assets, gallery assets, related-post refs, and internal-link refs. If you skip these, the frontend has to make extra requests per block.

### `postNextPreviousQuery` — next / previous by publish order

```ts
export const postNextPreviousQuery = defineQuery(/* groq */ `
  {
    "previous": *[_type == "post" && publishedAt < $publishedAt && defined(publishedAt) && publishedAt <= now() && excludeFromListings != true]
      | order(publishedAt desc) [0] {
        title, "slug": slug.current, publishedAt
      },
    "next": *[_type == "post" && publishedAt > $publishedAt && defined(publishedAt) && publishedAt <= now() && excludeFromListings != true]
      | order(publishedAt asc) [0] {
        title, "slug": slug.current, publishedAt
      }
  }
`)
```

### `postsByAuthorQuery`

```ts
export const postsByAuthorQuery = defineQuery(/* groq */ `
  *[_type == "post"
    && (author._ref == $authorId || $authorId in coAuthors[]._ref)
    && defined(publishedAt)
    && publishedAt <= now()
    && excludeFromListings != true
  ] | order(publishedAt desc) [$start...$end] {
    _id, title, "slug": slug.current, excerpt, publishedAt,
    "coverImage": coverImage{alt, asset}
  }
`)
```

Includes co-authored posts via the `in` check on `coAuthors[]._ref`.

### `postsByCategoryQuery`

```ts
export const postsByCategoryQuery = defineQuery(/* groq */ `
  *[_type == "post"
    && $categoryId in categories[]._ref
    && defined(publishedAt)
    && publishedAt <= now()
    && excludeFromListings != true
  ] | order(publishedAt desc) [$start...$end] {
    _id, title, "slug": slug.current, excerpt, publishedAt,
    "coverImage": coverImage{alt, asset},
    "author": author->{name, "slug": slug.current}
  }
`)
```

### `postsByTagQuery`

Mirror of the above with `tags[]._ref`.

### `postsBySeriesQuery` — ordered within a series

```ts
export const postsBySeriesQuery = defineQuery(/* groq */ `
  *[_type == "post"
    && series._ref == $seriesId
    && defined(publishedAt)
    && publishedAt <= now()
  ] | order(orderInSeries asc) {
    _id, title, "slug": slug.current, excerpt,
    orderInSeries, publishedAt,
    "coverImage": coverImage{alt, asset}
  }
`)
```

Series are ordered by `orderInSeries`, not `publishedAt` — reader experience follows narrative, not chronology.

---

## Author queries

### `authorBySlugQuery`

```ts
export const authorBySlugQuery = defineQuery(/* groq */ `
  *[_type == "author" && slug.current == $slug][0] {
    _id, name, pronouns, role, shortBio, bio, location,
    isStaff, joinedAt,
    "slug": slug.current,
    "avatar": avatar{alt, asset},
    socialLinks,
    "expertise": expertise[]->{_type, _id, title, "slug": slug.current},
    seo,
    "postCount": count(*[_type == "post" && author._ref == ^._id && defined(publishedAt) && publishedAt <= now()])
  }
`)
```

### `allAuthorsQuery`

```ts
export const allAuthorsQuery = defineQuery(/* groq */ `
  *[_type == "author"] | order(isStaff desc, name asc) {
    _id, name, "slug": slug.current, role, shortBio, isStaff,
    "avatar": avatar{alt, asset}
  }
`)
```

---

## Taxonomy queries

### `categoryBySlugQuery`

```ts
export const categoryBySlugQuery = defineQuery(/* groq */ `
  *[_type == "category" && slug.current == $slug][0] {
    _id, title, description, accentColor,
    "slug": slug.current,
    "coverImage": coverImage{alt, asset},
    "parent": parent->{title, "slug": slug.current},
    seo,
    "postCount": count(*[_type == "post" && ^._id in categories[]._ref && defined(publishedAt) && publishedAt <= now()])
  }
`)
```

### `allCategoriesQuery`

```ts
export const allCategoriesQuery = defineQuery(/* groq */ `
  *[_type == "category"] | order(order asc, title asc) {
    _id, title, description, accentColor,
    "slug": slug.current,
    "coverImage": coverImage{alt, asset},
    "postCount": count(*[_type == "post" && ^._id in categories[]._ref && defined(publishedAt) && publishedAt <= now()])
  }
`)
```

### `tagBySlugQuery`

```ts
export const tagBySlugQuery = defineQuery(/* groq */ `
  *[_type == "tag" && slug.current == $slug][0] {
    _id, title, description, "slug": slug.current,
    "postCount": count(*[_type == "post" && ^._id in tags[]._ref && defined(publishedAt) && publishedAt <= now()])
  }
`)
```

### `seriesBySlugQuery`

```ts
export const seriesBySlugQuery = defineQuery(/* groq */ `
  *[_type == "series" && slug.current == $slug][0] {
    _id, title, summary, status, expectedLength,
    "slug": slug.current,
    "coverImage": coverImage{alt, asset},
    seo,
    "posts": *[_type == "post" && series._ref == ^._id && defined(publishedAt) && publishedAt <= now()]
      | order(orderInSeries asc) {
        _id, title, "slug": slug.current, excerpt,
        orderInSeries, publishedAt,
        "coverImage": coverImage{alt, asset}
      }
  }
`)
```

---

## Page and navigation queries

### `pageBySlugQuery`

```ts
export const pageBySlugQuery = defineQuery(/* groq */ `
  *[_type == "page" && slug.current == $slug][0] {
    _id, title, summary, "slug": slug.current, updatedAt,
    body[]{
      ...,
      _type == "image" => {..., asset->},
      markDefs[]{..., _type == "link" => {..., post->{"slug": slug.current}, page->{"slug": slug.current}}}
    },
    seo
  }
`)
```

### `navigationByLocationQuery`

```ts
export const navigationByLocationQuery = defineQuery(/* groq */ `
  *[_type == "navigation" && location == $location][0] {
    title, location,
    items[]{
      label,
      link{..., post->{"slug": slug.current}, page->{"slug": slug.current}, author->{"slug": slug.current}, category->{"slug": slug.current}},
      children[]{
        label,
        link{..., post->{"slug": slug.current}, page->{"slug": slug.current}, author->{"slug": slug.current}, category->{"slug": slug.current}}
      }
    }
  }
`)
```

---

## Homepage and feature queries

### `featuredPostsQuery`

```ts
export const featuredPostsQuery = defineQuery(/* groq */ `
  *[_type == "post" && featured == true && defined(publishedAt) && publishedAt <= now() && excludeFromListings != true]
    | order(publishedAt desc) [0...$limit] {
      _id, title, "slug": slug.current, excerpt, publishedAt,
      "coverImage": coverImage{alt, asset},
      "author": author->{name, "slug": slug.current},
      "categories": categories[0...2]->{title, "slug": slug.current, accentColor}
    }
`)
```

### `recentPostsQuery`

```ts
export const recentPostsQuery = defineQuery(/* groq */ `
  *[_type == "post" && defined(publishedAt) && publishedAt <= now() && excludeFromListings != true]
    | order(pinned desc, publishedAt desc) [0...$limit] {
      _id, title, "slug": slug.current, excerpt, publishedAt,
      "coverImage": coverImage{alt, asset}
    }
`)
```

### `siteSettingsQuery`

```ts
export const siteSettingsQuery = defineQuery(/* groq */ `
  *[_type == "siteSettings" && _id == "siteSettings"][0] {
    title, tagline, description, url, language,
    "logo": logo{alt, asset},
    "logoDark": logoDark{alt, asset},
    "favicon": favicon.asset,
    defaultSeo,
    socialLinks,
    footerContent,
    "legalPages": legalPages[]->{_id, title, "slug": slug.current},
    copyrightText,
    newsletter,
    announcement{
      ...,
      link{..., post->{"slug": slug.current}, page->{"slug": slug.current}}
    },
    analytics,
    rssLimit
  }
`)
```

---

## RSS and sitemap queries

### `rssFeedPostsQuery`

```ts
export const rssFeedPostsQuery = defineQuery(/* groq */ `
  *[_type == "post" && defined(publishedAt) && publishedAt <= now() && excludeFromListings != true && seo.robots.noIndex != true]
    | order(publishedAt desc) [0...$limit] {
      _id, title, "slug": slug.current, excerpt, publishedAt, updatedAt,
      "coverImage": coverImage{alt, asset},
      "author": author->{name},
      body
    }
`)
```

### `sitemapEntriesQuery` — all URLs for the sitemap

```ts
export const sitemapEntriesQuery = defineQuery(/* groq */ `
  {
    "posts": *[_type == "post" && defined(publishedAt) && publishedAt <= now() && excludeFromListings != true && seo.robots.noIndex != true] {
      "slug": slug.current,
      "lastmod": coalesce(updatedAt, publishedAt, _updatedAt),
      "type": "post"
    },
    "pages": *[_type == "page" && seo.robots.noIndex != true] {
      "slug": slug.current,
      "lastmod": coalesce(updatedAt, _updatedAt),
      "type": "page"
    },
    "categories": *[_type == "category"] {
      "slug": slug.current,
      "lastmod": _updatedAt,
      "type": "category"
    },
    "tags": *[_type == "tag"] {
      "slug": slug.current,
      "lastmod": _updatedAt,
      "type": "tag"
    },
    "series": *[_type == "series"] {
      "slug": slug.current,
      "lastmod": _updatedAt,
      "type": "series"
    },
    "authors": *[_type == "author"] {
      "slug": slug.current,
      "lastmod": _updatedAt,
      "type": "author"
    }
  }
`)
```

### `allSlugsQuery` — for static generation

```ts
export const allSlugsQuery = defineQuery(/* groq */ `
  *[_type in ["post", "page", "category", "tag", "series", "author"] && defined(slug.current)] {
    _type,
    "slug": slug.current
  }
`)
```

---

## Search and related posts

### `searchPostsQuery`

```ts
export const searchPostsQuery = defineQuery(/* groq */ `
  *[_type == "post"
    && defined(publishedAt) && publishedAt <= now()
    && excludeFromListings != true
    && (title match $q + "*" || excerpt match $q + "*" || pt::text(body) match $q + "*")
  ] | score(
      boost(title match $q + "*", 3),
      boost(excerpt match $q + "*", 2),
      pt::text(body) match $q + "*"
    ) | order(_score desc, publishedAt desc) [0...20] {
    _id, title, "slug": slug.current, excerpt, publishedAt, _score,
    "coverImage": coverImage{alt, asset}
  }
`)
```

Built-in search is fine for small blogs. At ~1000+ posts consider Algolia, Typesense, or Pagefind for real search quality.

### `relatedPostsQuery` — fallback by shared categories/tags

```ts
export const relatedPostsQuery = defineQuery(/* groq */ `
  *[_type == "post"
    && _id != $currentId
    && defined(publishedAt) && publishedAt <= now()
    && excludeFromListings != true
    && (count(categories[@._ref in $categoryIds]) > 0 || count(tags[@._ref in $tagIds]) > 0)
  ] | order(publishedAt desc) [0...$limit] {
    _id, title, "slug": slug.current, excerpt, publishedAt,
    "coverImage": coverImage{alt, asset},
    "sharedCategoryCount": count(categories[@._ref in $categoryIds]),
    "sharedTagCount": count(tags[@._ref in $tagIds])
  }
`)
```

Use `post.relatedPosts[]` (manual curation) first; fall back to this when it's empty.

---

## Redirect lookup

### `redirectByPathQuery`

```ts
export const redirectByPathQuery = defineQuery(/* groq */ `
  *[_type == "redirect" && from == $path][0] {
    from,
    statusCode,
    "to": coalesce(
      destination->slug.current,
      to
    ),
    "destinationType": destination->_type
  }
`)
```

The `coalesce` prefers the `destination` reference's slug (which survives renames) over the literal `to` string. Build a prefix based on `destinationType` in the frontend.

---

## Performance rules of thumb

- **Always project.** `*[_type == "post"]` with no projection fetches every field on every post — wastes bandwidth and bloats queries. Projections are virtually free.
- **Always paginate list queries.** `[0...20]` is your friend. Don't return unbounded lists.
- **Use `->` sparingly in list queries.** Each `->` adds a sub-query. Fine for `author->{name, slug}` on a post detail; on a list of 50 posts, it's 50 extra sub-queries.
- **`coalesce(...)` for fallback resolution.** Clean way to pick the first non-null value.
- **`count(*[...])` for counts.** Cheaper than `| length` because it doesn't materialise the full list.
- **`pt::text(body)` to extract plain text from portable text.** Used in search, reading time calculations, plain-text renders.
- **Cache + revalidate.** Whatever framework you're on, tag queries and revalidate on publish hooks. A blog post doesn't change 100x per second — don't pay to re-fetch it.
- **Never string-interpolate parameters.** Always `$slug`, never `"${slug}"`. Interpolation bypasses the cache and invites injection.
