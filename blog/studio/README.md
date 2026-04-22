# Blog Studio

A batteries-included Sanity Studio for a blog. This is the reference implementation shipped alongside the Blog SKILL.md — it's what a "good end state" looks like before you customise for your own needs.

The kit assumes a blog that wants to take itself seriously: multi-author, taxonomy-aware, SEO-conscious, editable menus and redirects, a site-wide settings singleton, and a rich portable-text body that can carry callouts, code blocks, embeds, galleries, FAQs, and more.

## What's in here

### Documents

| Type | Purpose |
|---|---|
| `post` | The core article. Content / People / Taxonomy / Meta / SEO groups. Co-authors, editor, contributors. Series, categories, tags. TL;DR, FAQ, related posts. Featured / pinned / sponsored / excluded-from-listings flags. Reading time and word count computed from the body. |
| `author` | Writer profile. Short bio + full portable-text bio, pronouns, role, expertise links, social links, staff vs guest flag, editorial email (private). |
| `category` | Editorial spine — broad, few, stable. Optional parent category for one level of hierarchy, accent colour, cover image. |
| `tag` | Free-form, many, cross-cutting — complementary to categories. |
| `series` | Ordered narrative groupings (tutorials, essay series). Status (in-progress / complete / on-hold / abandoned), expected length. |
| `page` | Static pages (About, Privacy, Terms). Portable-text body, SEO, optional "show in footer" convenience flag. |
| `navigation` | Editor-controlled menus keyed by `location` (header, footer, mobile, sidebar). Two levels of nesting. |
| `redirect` | Editor-managed URL redirects with optional document reference so redirects survive slug changes. |
| `siteSettings` | Singleton. Identity, SEO defaults, socials, footer, newsletter provider, announcement bar, analytics IDs, robots.txt additions, RSS limit. |

### Objects

| Type | Purpose |
|---|---|
| `seo` | Embedded in every page-rendering document. Meta title/description with live SERP preview and character meter, OG/Twitter overrides, canonical URL (for cross-posting), schema.org type (BlogPosting, HowTo, NewsArticle…), full robots directives, focus keyphrase. |
| `blockContent` | The portable-text body. See table below. |
| `link` | Smart link annotation — external / internal post / page / author / category / email / phone. External links get `nofollow` / `sponsored` / `ugc` toggles. |
| `footnote` | Annotation with its own inline content; the frontend numbers and lists them automatically. |
| `socialLink` | Platform + URL. Used by authors and siteSettings. |

### Inline body blocks (portable text `of:` members)

| Block | Purpose |
|---|---|
| `image` | Hotspot image with required alt, optional caption, credit, and link. |
| `callout` | Note / Tip / Info / Success / Warning / Danger boxes. Portable-text body. |
| `codeBlock` | Language, filename, code, optional highlighted lines, line-number toggle. |
| `embed` | URL-based embed (YouTube, Twitter, CodePen, Figma, Spotify…) — the frontend dispatches on the host. |
| `gallery` | Multi-image block with grid / carousel / masonry / stacked layouts. |
| `pullQuote` | Distinct from `blockquote` — for highlighting memorable phrases from the article. |
| `disclosure` | Sponsored / affiliate / gifted / partnership / editorial / AI-assisted disclosures. Machine-readable, legally loaded. |
| `divider` | Styled section break (line, asterism, dots, whitespace) with optional label. |
| `newsletterCta` | Inline signup prompt with variant (inline / banner / minimal). |
| `relatedPostCard` | Inline reference to another post with optional label. |
| `faq` | Q&A pair. Also usable as a top-level `faq` array on posts to emit FAQPage schema.org data. |

### Custom input components

| Component | Attached to | Purpose |
|---|---|---|
| `SeoPreview` | `seo.preview` | Google-SERP-style preview with fallback resolution and slug preview. |
| `CharacterMeter` | `seo.metaTitle`, `seo.metaDescription` | Live character count with green/amber/red colour coding against SEO targets. |
| `SlugWithPreview` | `post.slug` | Shows the resolved URL preview beneath the slug input. |
| `ReadingTimeBadge` | `post.readingTimeMinutes` | Computed read-only display of reading time and word count. Highlights when overridden. |
| `PublishChecklist` | `post.readiness` | Advisory readiness panel — cover image, excerpt, categories/tags, author, body length, alt-text-on-all-images, SEO fallbacks, share image. |

### Studio structure

Defined with the Structure tool (`structureTool` from `sanity/structure`). The structure hides a lot of editorial wayfinding behind groupings that match how a blog is actually run:

```
Posts
 ├ Drafts
 ├ Scheduled
 ├ Published
 ├ Needs attention
 │   ├ Stale drafts (>30 days)
 │   ├ Missing cover image
 │   ├ Missing SEO description
 │   └ Not updated in 2+ years
 ├ Featured
 ├ Pinned
 ├ Sponsored
 ├ By series
 ├ By category
 └ All posts

People
 ├ Staff authors
 ├ Guest contributors
 └ All authors

Taxonomy
 ├ Series
 ├ Categories
 └ Tags

Pages
Navigation
Redirects
Site settings         (singleton — enforced in sanity.config.ts)
```

## Design principles (the why)

These choices shape the whole kit. The SKILL.md goes into more depth.

- **Portable text, not markdown.** A blog is structured content; shipping it as a string locks you into one renderer and blocks richer features (inline images, callouts, embeds, newsletters that render differently from the web, A/B test variants).
- **Alt text is required on every image.** The schema enforces it — accessibility and SEO both depend on it.
- **Authors, categories, tags, and series are documents, not strings.** Strings lose referential integrity: rename requires a migration, you can't attach metadata, you can't query reliably.
- **SEO is an embedded object with sensible fallbacks.** The frontend resolves: `seo.metaTitle` → `title`; `seo.metaDescription` → `excerpt` → `siteSettings.description`. Editors only fill fields when they want to *override*.
- **Drafts / Scheduled / Published are structure views, not a `status` field.** `publishedAt` relative to `now()` gives you all three states for free and can't drift.
- **Singletons are enforced at three layers.** Hidden from "New document" templates, blocked from "duplicate"/"delete" actions, surfaced via a fixed structure item with a known document ID.
- **Custom inputs raise the floor, not the ceiling.** Every component in `components/` exists because editors were missing information (character counts, URL previews, readiness checks). None of them block publishing — validation does that.
- **No frontend code.** The Sanity kit models content. Frontend framework choice (Next.js, Astro, Remix, Svelte, Nuxt) is a separate deliverable, and the SKILL.md covers it.

## Getting started

1. Create a Sanity project at [sanity.io/manage](https://www.sanity.io/manage) and copy the project ID.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and set your project ID:
   ```bash
   cp .env.example .env
   ```
4. Run the Studio:
   ```bash
   npm run dev
   ```
5. Studio opens at `http://localhost:3333`. First task is usually: populate the `siteSettings` singleton, create a `category` or two, create an `author` for yourself, then draft your first post.

### TypeGen

This kit is TypeGen-ready. After you add or change any schema or GROQ query, regenerate types:

```bash
npm run typegen
```

Wire the resulting `sanity.types.ts` into your frontend for fully-typed query results. TypeGen configuration lives in `sanity.cli.ts` (the old standalone `sanity-typegen.json` file has been deprecated); with `typegen: {enabled: true}` set there, types regenerate automatically on `sanity dev` / `sanity build`.

## Using this alongside the SKILL.md

The Blog SKILL.md (one level up) uses this Studio as its reference for the "good end state." When the skill generates schemas tailored to a specific blog, it:

1. Borrows these conventions and file structure.
2. Drops or adjusts types based on the user's answers (e.g. no `tag` document if they picked flat categories only).
3. Adds localization wrappers if they picked document-level or field-level i18n.
4. Generates matching GROQ queries with `defineQuery` for TypeGen.
5. Points the user at the relevant Sanity framework rule (`sanity-nextjs`, `sanity-astro`, etc.) for their frontend.

Read both artifacts together.

## Recommended plugins (not bundled)

The base Studio deliberately runs without plugins so it stays installable on any supported Sanity version. When relevant, consider adding:

- **`@sanity/code-input`** — Monaco-backed code editor in the Studio (the `codeBlock` type works without it but the editing experience is plain text).
- **Presentation tool** — Visual editing / live preview alongside your frontend. Imported as `presentationTool` from `sanity/presentation` (a subpath of the `sanity` package — there is no separate `@sanity/presentation` package).
- **Scheduled Drafts / Content Releases** — Both built into Studio. Use Scheduled Drafts for per-document "publish at 09:00 Tuesday"; Content Releases for coordinating a set of changes and publishing them atomically. The old `@sanity/scheduled-publishing` plugin was deprecated in October 2025 — don't install it on new projects.
- **`sanity-plugin-asset-source-unsplash`** — Unsplash integration for quicker hero image selection.
- **`sanity-plugin-workflow`** — If you need named editorial states (draft → in-review → approved → published) beyond what `publishedAt` gives you.
- **`sanity-plugin-internationalized-array`** / **`@sanity/document-internationalization`** — Official localization plugins for field-level and document-level i18n respectively.
