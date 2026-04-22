# Migrating to a Sanity Blog

Most blog kits are used to migrate from somewhere else — WordPress, Ghost, Jekyll, Medium, Substack, Hugo, Notion, or an earlier Sanity schema. This reference explains the patterns that hold across sources and the specifics that matter per source.

If migrating from an existing Sanity schema, always call `get_schema` via the Sanity MCP before generating — the existing schema is authoritative.

---

## Table of contents

- [Universal principles](#universal-principles)
- [WordPress](#wordpress)
- [Ghost](#ghost)
- [Jekyll / Hugo / Eleventy](#jekyll--hugo--eleventy)
- [Medium](#medium)
- [Substack](#substack)
- [Notion](#notion)
- [An earlier Sanity schema](#an-earlier-sanity-schema)
- [Content conversion: rich text → portable text](#content-conversion)
- [Image asset migration](#image-asset-migration)
- [Redirects](#redirects)
- [Cutover strategy](#cutover-strategy)

---

## Universal principles

1. **Get the content out first, model it second.** Export everything from the source as JSON or CSV. Inspect the shape. Resist the temptation to model the Sanity schema before you know what the data actually looks like.
2. **Don't migrate rot.** Posts that were draft-in-progress for five years don't become useful by being moved to Sanity. Filter at the export stage.
3. **Preserve slugs (and set up redirects for the ones that change).** Every slug change is a link-equity hit. If the slugs *have* to change, build the `redirect` document set as part of the migration, not afterwards.
4. **Migrate authors as real documents.** Don't put "by Jane Smith" in a string field. Create author documents; reference them from posts.
5. **Migrate taxonomies as documents.** Same reasoning. A string category is a tombstone.
6. **Preserve `publishedAt` and `updatedAt` accurately.** Posts dated "today" are worthless for chronology and SEO.
7. **Convert images, don't hotlink.** Hotlinking to the old CMS breaks the day you shut it down. Upload every asset into Sanity.
8. **Write the migration as a script, not a one-off.** You'll run it several times during cutover. Make it idempotent.

---

## WordPress

Export via the WordPress admin (Tools → Export → All content) as WXR XML, or use a plugin like `WP REST API` to pull JSON.

### What to expect

- Posts have `wp:post_id`, `wp:post_name` (slug), `wp:post_status` (publish/draft/pending), `wp:post_date`, `wp:post_modified`, `wp:post_content` (HTML).
- Authors are `wp:author` entries referenced by `dc:creator`.
- Categories and tags are `category` elements with `domain` attribute (`category` vs `post_tag`).
- Featured image is a separate attachment linked via `wp:postmeta` (`_thumbnail_id`).
- Comments (if used) are children of post entries.

### Mapping

| WordPress | Sanity |
|---|---|
| `wp:post_id` | Used as idempotency key in the migration script, not stored. |
| `wp:post_name` | `post.slug.current` (preserve exactly). |
| `wp:post_title` | `post.title` |
| `wp:post_date` | `post.publishedAt` |
| `wp:post_modified` | `post.updatedAt` (only if later than publish). |
| `wp:post_content` | `post.body` — HTML → portable text. See [content conversion](#content-conversion). |
| `wp:post_excerpt` | `post.excerpt` |
| `wp:post_status == publish` | present (otherwise skip, or import as unpublished draft) |
| `dc:creator` | `post.author` — resolve/create an `author` document. |
| `category` (domain=category) | `post.categories[]` — resolve/create `category` documents. |
| `category` (domain=post_tag) | `post.tags[]` — resolve/create `tag` documents. |
| Featured image | `post.coverImage` — download, upload to Sanity. |
| Inline `<img>` in content | Images in `post.body` — download, upload, reference. |
| Yoast SEO fields (`_yoast_wpseo_title`, `_yoast_wpseo_metadesc`, `_yoast_wpseo_canonical`) | `post.seo.metaTitle`, `post.seo.metaDescription`, `post.seo.canonicalUrl` |
| Comments | Out of scope. Archive them separately; consider Giscus / Utterances for the new site. |

### Gotchas

- **Gutenberg vs Classic Editor.** Gutenberg posts have HTML with `<!-- wp:paragraph -->`-style comments. Strip those; treat as HTML.
- **Shortcodes.** `[youtube ...]`, `[gallery]` etc. need conversion. Map to `embed` / `gallery` blocks.
- **Custom post types and ACF fields.** WordPress is a content graveyard. Decide deliberately what's worth migrating. An ACF "guide" post type probably becomes a `post` with `contentType: "guide"`.
- **Author names with no backing user.** Some older posts have a `dc:creator` that no longer exists in `wp:author`. Create a placeholder author document.

---

## Ghost

Export via Ghost admin (Settings → Labs → Export). Gives JSON with posts, users (authors), tags, roles.

### What to expect

- Posts have `mobiledoc` (Ghost's rich text format), not HTML. Use the `@tryghost/kg-mobiledoc-to-html` package to convert to HTML first, then HTML to portable text.
- Tags are flat strings in Ghost. Map them to `tag` documents (or split editorially — some become `category`).
- Ghost has `primary_author` and secondary `authors[]`; maps cleanly to `post.author` and `post.coAuthors[]`.
- Ghost has a `feature_image` per post → `post.coverImage`.
- Ghost has SEO fields: `meta_title`, `meta_description`, `og_image`, `twitter_image`, `custom_excerpt` — all map to `post.seo` or `post.excerpt`.

### Gotchas

- **Newsletters vs posts.** In recent Ghost, a post can be published as a newsletter, a website post, or both. Decide whether to preserve the distinction in Sanity (probably via a flag on post).
- **Members / paid content.** Ghost's paywall doesn't have a Sanity equivalent out of the box. You'll need to model a `membershipLevel` field and gate on the frontend.

---

## Jekyll / Hugo / Eleventy

Source is markdown files with front matter. Much easier migration — the data is already structured.

### Mapping

| Front matter | Sanity |
|---|---|
| `title` | `post.title` |
| `slug` or filename | `post.slug.current` |
| `date` | `post.publishedAt` |
| `lastmod` / `updated` | `post.updatedAt` |
| `author` (string or list) | `post.author` / `post.coAuthors[]` |
| `categories` | `post.categories[]` |
| `tags` | `post.tags[]` |
| `description` / `excerpt` / `summary` | `post.excerpt` |
| `image` / `cover` | `post.coverImage` |
| `draft: true` | skip or import as draft |
| Markdown body | `post.body` — markdown → portable text |

### Gotchas

- **Custom shortcodes / Liquid tags.** These need per-site handling. Document them; map each to a portable-text block.
- **Permalinks.** If Jekyll/Hugo used a date-based URL pattern (`/:year/:month/:title/`), decide whether to preserve or flatten. Usually flatten (to `/blog/:slug`) and set up redirects.

---

## Medium

Export via Settings → Account → Download your information. Gives HTML files.

### What to expect

- One HTML file per post.
- Limited metadata: title, subtitle, publish date, tags (from Medium's ~5-tag model).
- No categories. Authors can't be disambiguated beyond "you."
- Images are referenced as Medium CDN URLs.

### Gotchas

- **Medium is a roach motel.** You can get out, but you'll lose metadata. Accept it, migrate clean, and don't obsess about perfect fidelity.
- **Claps, comments, responses** are not exported. Gone.
- **Canonical.** Set `post.seo.canonicalUrl` to the Medium URL if you want to keep Medium as canonical; leave blank if moving fully to the new site (Medium will lose its SEO).
- **Stories behind Medium's paywall.** Still exportable, but the export includes them as normal HTML. Decide whether to keep them gated on the new site.

---

## Substack

Export via Substack admin (Settings → Exports). Gives CSV + a zip of posts.

### What to expect

- Posts are HTML. Metadata is in the CSV: `post_id`, `title`, `subtitle`, `type` (post/podcast/thread/newsletter), `publication_date`, `is_published`, `email_sent_at`.
- Authors: just you, usually. Collaborators get a `contributors` CSV column.
- Subscribers list is separate — out of scope for content migration.

### Gotchas

- **Paid vs free posts.** The `audience` field distinguishes. Preserve via a `membershipLevel` or `paidSubscribersOnly` flag.
- **Thread-type posts** are essentially comment threads. Usually not worth migrating as `post`; archive separately.
- **Podcast-type posts** need their audio file handled. Either upload to Sanity (expensive for a podcast archive) or leave hosted externally and reference.

---

## Notion

Export via a single page's `...` menu → Export → Markdown & CSV.

### What to expect

- Markdown per page.
- Limited metadata: whatever you had in the Notion database's properties.
- Messy URLs (`/Page-Title-abc123def456`) — slugs will change.

### Gotchas

- **Asymmetric properties.** Not every Notion post has the same fields. The migration script has to handle missing properties gracefully.
- **Embedded databases.** Notion lets you embed database views inside pages. These don't export well. Flatten or skip.
- **Redirects are essential.** Notion's URL structure is unlikely to match your new site; without redirects you lose every existing link.

---

## An earlier Sanity schema

The common case: a team built a minimal blog a year ago, now wants to upgrade to a richer model.

### Steps

1. `get_schema` via MCP to get the current schema as JSON.
2. Diff against the reference. Identify:
   - Types that exist in both (need field-level migration).
   - Types only in the current schema (preserve or deprecate).
   - Types only in the new schema (new documents to create).
3. Write a migration script using `defineMigration` from `sanity/migrate` (a subpath of the `sanity` package — there is no separate `@sanity/migrate` install). Scaffold with `npx sanity migration create <name>` and execute with `npx sanity migration run <name> --no-dry-run` once you're happy. For each existing post:
   - Map existing fields to new field names.
   - Add new fields with sensible defaults (or leave null).
   - Convert any old portable-text palette to the new one (inline block type renames).
4. Run in a separate dataset first (clone production → staging → migrate → verify).
5. Cutover: dump the new dataset, import into production.

### Field deprecation pattern

If the current schema has fields you don't want anymore, don't delete them blind. Use Sanity's deprecation pattern:

```ts
defineField({
  name: 'oldField',
  type: 'string',
  deprecated: {reason: 'Use newField instead.'},
  readOnly: true,
  hidden: ({value}) => value === undefined,
})
```

After running the migration that moves data to `newField`, the deprecated field becomes invisible. Remove from schema after you've verified no documents still have values in it.

---

## Content conversion

### HTML → portable text

Use `@portabletext/block-tools` (the current, maintained package — `@sanity/block-tools` is deprecated) together with JSDOM to parse HTML into Portable Text. Load the `migration-html-import` Sanity rule via MCP for the canonical recipe. The key decisions:

- **Map custom elements to block types.** `<pre><code>` → `codeBlock`. `<blockquote>` → `blockquote` style (or `pullQuote` for highlight-quote patterns). `<figure><img></figure>` → `image` with caption extracted from `<figcaption>`. `<iframe src="youtube.com/...">` → `embed`.
- **Strip inline styles.** `<span style="color: red">` loses its colour. That's correct — colours are the theme's job, not the content's.
- **Preserve semantic classes.** `<div class="callout-tip">` → `callout` with variant `tip`. Write per-source detection logic.
- **Decide about `<br>`.** Usually collapse to paragraph breaks in portable text.

### Markdown → portable text

Use `@portabletext/markdown` (the current, maintained package — it replaces the deprecated `@sanity/block-content-to-markdown`) or pipe markdown → HTML (via `marked` / `remark`) → portable text. The HTML intermediate is well-defined and often easier to debug than going direct.

---

## Image asset migration

Every inline image and every cover image needs to be downloaded and re-uploaded into Sanity.

```ts
import {createClient} from '@sanity/client'

const client = createClient({projectId, dataset, token, apiVersion: '2026-02-01'})

async function uploadImage(remoteUrl: string, alt: string) {
  const res = await fetch(remoteUrl)
  if (!res.ok) throw new Error(`Failed to fetch ${remoteUrl}`)
  const buffer = Buffer.from(await res.arrayBuffer())
  const asset = await client.assets.upload('image', buffer, {
    filename: new URL(remoteUrl).pathname.split('/').pop(),
  })
  return {
    _type: 'image',
    asset: {_type: 'reference', _ref: asset._id},
    alt,
  }
}
```

Cache the mapping from old URL → new asset ID so you don't re-upload the same image five times (hero images that are reused, etc.).

Use the old `alt` if present. Otherwise fall back to the image filename or the post title — then ask the editor to fill in real alt text post-migration. The reference `PublishChecklist` will surface posts with missing alt text.

---

## Redirects

Build the redirect set as part of the migration. For each post whose slug changed (or whose URL structure changed — e.g. removing a date prefix), create a `redirect` document:

```ts
await client.create({
  _type: 'redirect',
  from: '/2023/01/old-slug',
  destination: {_type: 'reference', _ref: newPostId},  // preferred — survives slug changes
  statusCode: 301,
  note: 'Migrated from WordPress, 2024-03',
})
```

Prefer `destination` (reference) over `to` (string) — the redirect stays correct even if the destination's slug later changes.

---

## Cutover strategy

1. **Dry run.** Migrate into a fresh dataset (`staging-migration`). Don't touch production.
2. **Verify against the source.** Spot check 20 random posts. Read them side-by-side. Images present? Formatting preserved? Links resolved?
3. **Build the frontend against the new dataset.** Get a staging site up that reads from `staging-migration`. Make sure rendering works before cutover.
4. **Freeze the old CMS.** Announce a maintenance window. No new posts during cutover.
5. **Re-run the migration with the latest data.** Catches anything that got added during the verification phase.
6. **Point the frontend at the new dataset.** Switch the env var; redeploy.
7. **Set up redirects.** Domain-level (DNS, reverse proxy) for host changes; document-based (Sanity `redirect` docs) for slug changes.
8. **Keep the old CMS read-only for 90 days.** In case anything is missing, you can still refer to it. After 90 days: archive, shut down.

The whole cutover, for a blog with a few hundred posts, should take a weekend. For thousands of posts, budget a week.
