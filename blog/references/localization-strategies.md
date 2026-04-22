# Localization Strategies

Localizing a blog is the single most impactful schema decision after portable text. Pick the wrong strategy and you either duplicate content management effort forever or burn a painful migration later. Pick the right one and localization becomes an ordinary feature.

Before generating anything for a localized blog, pull the `sanity-localization` rule via the Sanity MCP — it has current-API-aligned details this reference complements but doesn't replace.

---

## Table of contents

- [The core decision: field-level vs document-level](#the-core-decision)
- [Field-level (internationalized fields)](#field-level-internationalized-fields)
- [Document-level (one document per locale)](#document-level-one-document-per-locale)
- [Hybrid approaches](#hybrid-approaches)
- [Choosing a locale dimension](#choosing-a-locale-dimension)
- [Translation workflow considerations](#translation-workflow-considerations)
- [Query patterns](#query-patterns)
- [Migration between strategies](#migration-between-strategies)

---

## The core decision

There are two defensible strategies:

### Field-level (internationalized fields)

**One document per post. Each translatable field carries values for every locale.**

```ts
{
  _id: 'abc123',
  _type: 'post',
  title: { en: 'Hello', fr: 'Bonjour', de: 'Hallo' },
  body: { en: [...], fr: [...], de: [...] }
}
```

### Document-level (document-per-locale)

**One document per (post × locale). Documents linked via a `language` field and a shared `translationOf` reference.**

```ts
{ _id: 'abc123-en', _type: 'post', language: 'en', title: 'Hello', translationOf: 'abc' }
{ _id: 'abc123-fr', _type: 'post', language: 'fr', title: 'Bonjour', translationOf: 'abc' }
{ _id: 'abc123-de', _type: 'post', language: 'de', title: 'Hallo', translationOf: 'abc' }
```

---

## Field-level (internationalized fields)

**Current recommendation:** use **`sanity-plugin-internationalized-array`** — the official field-level plugin. It stores translations as an *array* of `{language, value}` items rather than as a fat `{en: ..., fr: ..., de: ...}` object, which sidesteps the [Content Lake attribute limit](https://www.sanity.io/docs/content-lake/attribute-limit) you hit quickly with the old "localized object" pattern (every language × every field creates a new attribute). Optionally layer `@sanity/language-filter` on top so editors can hide locales they don't own.

The older hand-rolled `localeString` / `localeText` / `localePortableText` object pattern still works for a handful of locales, but Sanity's own docs now steer you away from it for anything more than ~4 languages, and it's explicitly discouraged for Portable Text. Use it only for a tiny, stable locale set — otherwise default to `internationalized-array`.

### Good for

- Small teams where one person edits all locales.
- Content that changes rarely once translated.
- Sites with 2–4 locales.
- Strict parity — every post exists in every locale at all times.

### Costs

- Editor UI gets crowded. Every translatable field becomes an object with N fields inside.
- GROQ gets verbose — every field read has to pick the right locale.
- Hard to track per-locale state: is the French version drafted, published, stale?
- Impossible to have locale-specific structure (e.g. a post exists in EN but not in FR).
- Reference integrity across locales is tricky — a French post can't point at a different French-specific author document.

### Pattern (recommended — internationalized array)

Install the plugin and register it in `sanity.config.ts`:

```ts
import {defineConfig} from 'sanity'
import {internationalizedArray} from 'sanity-plugin-internationalized-array'

export default defineConfig({
  // ...
  plugins: [
    internationalizedArray({
      languages: [
        {id: 'en', title: 'English'},
        {id: 'fr', title: 'French'},
        {id: 'de', title: 'German'},
      ],
      // Register every field type you want translatable variants for.
      // For Portable Text, pass a full defineField with the block array.
      fieldTypes: ['string', 'text'],
    }),
  ],
})
```

Fields then reference the generated type names:

```ts
defineField({name: 'title', type: 'internationalizedArrayString'})
defineField({name: 'excerpt', type: 'internationalizedArrayText'})
```

### Pattern (legacy — localized objects, only for small locale sets)

Define a helper object type for each translatable primitive. This is the old pattern — use it only if you have 2–3 locales and will never grow past that.

```ts
export const localeString = defineType({
  name: 'localeString',
  type: 'object',
  fields: LOCALES.map((locale) =>
    defineField({
      name: locale.id,
      type: 'string',
      title: locale.title,
    }),
  ),
})
```

Repeat for `localeText`, `localeBlockContent`, `localeSlug`, etc. Use in place of the plain field type:

```ts
defineField({name: 'title', type: 'localeString'})
defineField({name: 'body', type: 'localeBlockContent'})
```

> [!WARNING]
> Don't use this pattern for Portable Text — the attribute count explodes and you'll hit dataset limits. Use `internationalized-array` with a `block` fieldType instead.

---

## Document-level (document-per-locale)

Each post exists as N documents, one per locale. The official `@sanity/document-internationalization` plugin handles the linkage for you — it creates a `translation.metadata` document per translation set that holds references to each locale variant. You set a `language` field on each document and the plugin does the rest (no hand-rolled `translationOf` reference needed).

### Good for

- Larger teams where different people own different locales.
- Content where locales diverge — a French post that doesn't exist in English, or has a different angle.
- Sites with many locales (5+).
- Integration with translation services (they ingest documents, not nested fields).
- Per-locale publish state, per-locale SEO, per-locale slugs.

### Costs

- Duplicated metadata (publishedAt, author, categories — though these can stay shared via reference).
- More documents in the dataset (multiplier effect).
- Studio structure has to split by locale or get messy.
- Reference-chasing: "show me all translations of this post" requires a query.
- Frontend has to resolve canonical + hreflang between siblings.

### Pattern

Add a `language` field to every locale-bearing document type:

```ts
defineField({
  name: 'language',
  type: 'string',
  readOnly: true,
  hidden: true,
})
```

Register `@sanity/document-internationalization` in `sanity.config.ts` with your locales. The plugin handles the UI (a translations panel on each document), creates `translation.metadata` documents to link siblings, and writes the `language` field for you.

Slugs are per-locale — the French post has a French slug. URLs usually become `/{locale}/{slug}`.

---

## Hybrid approaches

Sometimes reasonable:

- **Field-level for small leaf fields, document-level for posts.** Keep `category.title` field-level (categories rarely need per-locale slugs and are few) but make `post` document-level. Reduces total document count without losing the per-locale publish state where it matters.
- **Document-level with shared taxonomy.** Posts are one-per-locale, but they all reference the same `category` and `author` documents. The taxonomy is translated via field-level internationalization. Usually the right default.

---

## Choosing a locale dimension

**Locale is `language`, not `language + country`.** Start with `en`, `fr`, `de`, `ja`. Only split to `en-US` / `en-GB` / `fr-FR` / `fr-CA` when there's genuine editorial divergence — most blogs don't need it, and the combinatorial explosion costs more than the nuance gains.

If you do split: use BCP 47 codes (`en-US`, not `en_US`), and set `siteSettings.language` to the primary locale so the `<html lang>` attribute is always correct.

---

## Translation workflow considerations

- **Human translation:** document-level integrates with tools like Smartling, Phrase, and Lokalise that expect one document per locale. Field-level requires a custom export.
- **Machine translation:** both strategies work. The `@sanity/translate` plugin supports both. Budget for per-word costs if using a paid API.
- **Stale translation detection:** easy with document-level (compare `_updatedAt` across siblings). Non-trivial with field-level — you need a per-field timestamp, which Sanity doesn't store by default.
- **Review workflow per locale:** document-level supports it natively (each doc is draftable independently). Field-level can't do this without custom tooling.

---

## Query patterns

### Field-level (internationalized-array) — posts list in one locale

```groq
*[_type == "post" && defined(publishedAt) && publishedAt <= now()] | order(publishedAt desc) [0...20] {
  _id,
  "title": coalesce(title[language == $locale][0].value, title[language == $baseLocale][0].value),
  "slug": coalesce(slug[language == $locale][0].value.current, slug[language == $baseLocale][0].value.current),
  "excerpt": coalesce(excerpt[language == $locale][0].value, excerpt[language == $baseLocale][0].value),
  publishedAt,
  "coverImage": coverImage{alt, asset}
}
```

### Field-level (legacy localized-object) — posts list in one locale

```groq
*[_type == "post" && defined(publishedAt) && publishedAt <= now()] | order(publishedAt desc) [0...20] {
  _id,
  "title": coalesce(title[$locale], title[$baseLocale]),
  "slug": slug[$locale].current,
  "excerpt": coalesce(excerpt[$locale], excerpt[$baseLocale]),
  publishedAt,
  "coverImage": coverImage{alt, asset}
}
```

### Document-level — posts list in one locale

```groq
*[_type == "post" && language == $locale && defined(publishedAt) && publishedAt <= now()] | order(publishedAt desc) [0...20] {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  coverImage{alt, asset}
}
```

### Document-level — resolve siblings for hreflang

Using `@sanity/document-internationalization`, sibling translations are linked through a `translation.metadata` document. The canonical query is:

```groq
*[_type == "post" && slug.current == $slug && language == $locale][0] {
  ...,
  "translations": *[_type == "translation.metadata" && references(^._id)].translations[].value->{
    language,
    "slug": slug.current,
    title
  }
}
```

### All slugs for static generation — document-level

```groq
*[_type == "post" && defined(publishedAt) && publishedAt <= now()] {
  "slug": slug.current,
  language
}
```

See `groq-patterns.md` for the full non-localized query set; the localized variants follow the same shape.

---

## Migration between strategies

**Field-level → document-level.** Possible but painful. For each post, explode into N documents (one per locale), copy each locale's field values into a new document, and let `@sanity/document-internationalization` create the linking `translation.metadata` doc. Do it via a migration script — use `defineMigration` from the built-in `sanity/migrate` subpath (run with `sanity migration run <name> --no-dry-run`). Your frontend will need to update concurrently.

**Document-level → field-level.** Even more painful. Collapse N documents into 1. Merge metadata. Resolve conflicts (which `publishedAt` wins?). This migration is so bad that I've never seen it done cleanly — I've only seen teams abandon their CMS and start over.

**The lesson:** get this decision right the first time. When in doubt, pick document-level. It covers more cases, is more aligned with how translation services work, and the "cost" (more documents) is usually overstated.

---

## Decision matrix

| You have… | Prefer… |
|---|---|
| 2 locales, one editor, small volume | Field-level |
| 2–3 locales, shared editor, strict parity | Field-level |
| 4+ locales | Document-level |
| Per-locale editors | Document-level |
| Content that diverges per locale | Document-level |
| Translation service integration | Document-level |
| Uncertain whether you'll need i18n | Document-level (easier to add locales; harder to migrate from field-level) |

When in doubt: **document-level with shared taxonomy**.
