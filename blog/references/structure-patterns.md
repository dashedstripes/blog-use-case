# Studio Structure Patterns

The Structure tool (registered via `structureTool` from `sanity/structure` — the modern replacement for the old `deskTool`) is the editor's window into the CMS. Get it right and they find what they need in one or two clicks. Get it wrong and they start bookmarking URLs, sharing screenshots of the wrong document, and eventually asking for "just a spreadsheet." This reference covers the reference Studio's layout and four variants tuned for different blog shapes.

---

## Table of contents

- [The reference layout](#the-reference-layout)
- [Singleton enforcement](#singleton-enforcement)
- [Personal / single-author variant](#personal--single-author-variant)
- [Newsroom / high-volume variant](#newsroom--high-volume-variant)
- [Magazine / multi-contributor variant](#magazine--multi-contributor-variant)
- [Review workflow variant](#review-workflow-variant)
- [Localized-site variant](#localized-site-variant)
- [Custom filter view patterns](#custom-filter-view-patterns)

---

## The reference layout

```
Posts
 ├ Drafts                  (!defined(publishedAt))
 ├ Scheduled               (publishedAt > now())
 ├ Published               (publishedAt <= now())
 ├ Needs attention
 │   ├ Stale drafts (>30 days)
 │   ├ Missing cover image
 │   ├ Missing SEO description
 │   └ Not updated in 2+ years
 ├ Featured                (featured == true)
 ├ Pinned                  (pinned == true)
 ├ Sponsored               (sponsored == true)
 ├ By series               (document-child drill-in)
 ├ By category             (document-child drill-in)
 └ All posts

People
 ├ Staff authors           (isStaff == true)
 ├ Guest contributors      (isStaff != true)
 └ All authors

Taxonomy
 ├ Series
 ├ Categories
 └ Tags

Pages
Navigation
Redirects
Site settings              (singleton)
```

### Why this shape

- **Editorial state first, then filters, then taxonomy, then admin.** The things editors look at most often are at the top.
- **"Needs attention" is the quiet killer feature.** Posts rot — drafts nobody finishes, published posts with stale info, missing SEO fields. A dedicated view surfaces them without editors needing to go hunting.
- **By-series and by-category are drill-ins, not separate lists.** Pick a series / category, see its posts. Less navigation.
- **Site settings at the bottom.** Editors touch it on setup and then rarely; it doesn't deserve top-level real estate.

---

## Singleton enforcement

Singletons (like `siteSettings`) are enforced at three layers in the reference Studio — all three matter, because editors will eventually find the one you skipped.

### Layer 1 — Schema templates

In `sanity.config.ts`:

```ts
schema: {
  types: schemaTypes,
  templates: (templates) =>
    templates.filter(({schemaType}) => !singletonTypes.has(schemaType)),
}
```

Hides the singleton from the "New document" creation templates.

### Layer 2 — Document actions

```ts
document: {
  actions: (input, context) =>
    singletonTypes.has(context.schemaType)
      ? input.filter(({action}) => action ? !['duplicate', 'delete', 'unpublish'].includes(action) : true)
      : input,
  newDocumentOptions: (prev, {creationContext}) =>
    creationContext.type === 'global'
      ? prev.filter((item) => !singletonTypes.has(item.templateId))
      : prev,
}
```

Removes duplicate / delete / unpublish actions on singleton documents, and hides "Create new" from the global search / command bar.

### Layer 3 — Structure item

```ts
S.listItem()
  .title('Site settings')
  .icon(CogIcon)
  .child(
    S.document()
      .schemaType('siteSettings')
      .documentId('siteSettings'),
  )
```

Surfaces it as a fixed structure item pointing at a known document ID. No list view, no "create new" button.

Skipping any layer: editors find another entry point and create a duplicate. Three layers: solved.

---

## Personal / single-author variant

For a solo blog. Simplify aggressively.

```
Posts
 ├ Drafts
 ├ Scheduled
 ├ Published
 └ All posts

Pages
Categories
Tags
Site settings
```

Drop:
- **Authors** as a structure item. Keep the `author` schema (for schema.org and future-proofing), but have the frontend resolve it from siteSettings or a single hardcoded author document. Or add a one-line structure item: `S.document().schemaType('author').documentId('me')` — a single-author singleton.
- **Series** if the user doesn't write them.
- **Redirects** unless the user migrated from another platform.
- **"Needs attention"** unless volume warrants it.
- **People** group.

---

## Newsroom / high-volume variant

Daily or more. Drafting happens fast, editorial review matters, SEO is relentless. Expand the "Needs attention" group and add an explicit editorial queue.

```
Posts
 ├ Drafts
 ├ Scheduled                   (shown prominently — news scheduling is critical)
 ├ Published today             (publishedAt > dateTime(now()) - 60*60*24)
 ├ Published this week
 ├ Published
 ├ Needs attention
 │   ├ Stale drafts (>7 days)
 │   ├ Missing cover image
 │   ├ Missing SEO description
 │   ├ Published without updatedAt in 6+ months
 │   └ Broken/dead reference links (query for unresolved references)
 ├ By assigned editor          (if you add an `assignedEditor` field)
 ├ By category
 └ All posts

Breaking
 └ Pinned posts                (pinned == true, top of structure)

People
 ├ Staff authors
 ├ Guest contributors
 └ All authors

Taxonomy
 ├ Categories
 └ Tags

Pages
Navigation
Redirects
Site settings
```

Newsrooms benefit from breaking filters like "Published today" and "Published this week." Scheduling is prominent — pair the `publishedAt > now()` structure view with Scheduled Drafts (built into Studio) for hour-precise publish times. "By assigned editor" supports accountability when multiple editors queue posts.

---

## Magazine / multi-contributor variant

Regular issues, mix of staff and guests, maybe issues or columns. Add issue groupings if relevant.

```
Posts
 ├ Drafts by author            (S.documentTypeList('author').child(authorId => list of drafts by that author))
 ├ Scheduled
 ├ Published
 ├ Needs attention (stale, missing)
 ├ By column / series
 ├ By contributor (guests)
 ├ Featured
 └ All posts

Contributors
 ├ Staff
 ├ Regulars (guest authors who've published 3+)
 └ Guests

Series / Columns
Categories
Tags
Pages
Navigation
Redirects
Site settings
```

"Regulars" is a view that uses a `count(*[...])` filter on published posts per author — lets editors see who's a repeat contributor without adding a field.

---

## Review workflow variant

If you add an explicit review state (`status: "draft" | "in_review" | "approved" | "published"` on post), expand the structure:

```
Posts
 ├ Drafts                      (status == "draft")
 ├ In review                   (status == "in_review")
 ├ Approved (awaiting publish) (status == "approved")
 ├ Scheduled                   (publishedAt > now())
 ├ Published                   (publishedAt <= now())
 ├ Rejected / sent back        (status == "rejected")
 ├ By assigned reviewer
 └ All posts
```

Pairs with document actions: "Send to review", "Approve", "Reject with notes", etc. This is a significant implementation — only add it if there's a real editorial process, not an imagined one. See the `sanity-plugin-workflow` plugin for a turnkey version.

---

## Localized-site variant

For document-level i18n. Split posts by locale so editors don't see a list with every language mixed together.

```
Posts
 ├ English
 │   ├ Drafts
 │   ├ Scheduled
 │   └ Published
 ├ Français
 │   ├ Drafts
 │   ├ Scheduled
 │   └ Published
 ├ Deutsch
 │   ├ Drafts
 │   ├ Scheduled
 │   └ Published
 └ Needs translation           (posts published in English without siblings in other locales)
```

The "Needs translation" view uses a query like:

```groq
*[_type == "post" && language == "en" && defined(publishedAt) &&
  count(*[_type == "post" && translationOf == ^.translationOf && language != "en"]) < 2
]
```

---

## Custom filter view patterns

Anytime you want a new structure view, you need: a title, an icon, and a GROQ filter. Examples:

### Stale drafts

```ts
S.documentList()
  .title('Stale drafts')
  .apiVersion('2026-02-01')
  .filter('_type == "post" && !defined(publishedAt) && _updatedAt < dateTime(now()) - 60*60*24*30')
```

### Posts by assigned editor (requires an `assignedEditor` reference field)

```ts
S.documentTypeList('author')
  .title('Editors')
  .child((editorId) =>
    S.documentList()
      .title('Posts assigned to editor')
      .filter('_type == "post" && assignedEditor._ref == $editorId')
      .params({editorId})
  )
```

### Posts with reading time over N minutes

```ts
S.documentList()
  .title('Long reads')
  .filter('_type == "post" && coalesce(readingTimeOverride, 10) >= 10')
```

(Note: computed reading time can't be filtered in GROQ — the `readingTimeOverride` field only. For real filtering on computed values, you'd persist the computation via a webhook.)

### Posts missing hreflang siblings (localized)

```ts
S.documentList()
  .title('Missing translations')
  .filter(
    '_type == "post" && defined(publishedAt) && ' +
    'count(*[_type == "post" && translationOf == ^.translationOf]) < $expectedLocaleCount'
  )
  .params({expectedLocaleCount: 3})
```

### Recently updated

```ts
S.documentList()
  .title('Recently updated')
  .filter('_type == "post" && defined(updatedAt)')
  .defaultOrdering([{field: 'updatedAt', direction: 'desc'}])
```

---

## Rules of thumb

- **Any structure item should map to an editorial action.** If nobody's going to click it in a given week, drop it.
- **Dividers earn their keep.** Empty space between groups helps way more than you think.
- **Icons should match schema icons.** If a post has `DocumentTextIcon` in its schema, the structure list should too. Consistency is quiet polish.
- **Pin an explicit `apiVersion()` on every `documentList()`.** Use a current dated version (e.g. `'2026-02-01'`) — unpinned lists can drift against `v1` behaviour, and the rules explicitly warn against `v1` / `vX`. Bump the date whenever you write new structure.
- **Test views on a dataset with 500+ documents.** Views that look clean on 10 documents can be unusable at scale.
