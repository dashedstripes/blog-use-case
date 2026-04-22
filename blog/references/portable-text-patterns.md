# Portable Text Patterns

The body of a blog post is the single most consequential schema decision. Everything else supports it. Get the palette wrong and editors either can't express what they want (and start pasting raw HTML), or they have too many options and posts look inconsistent.

This reference explains the design principles behind the reference `blockContent.ts`, the full catalogue of inline block types it includes, and how to pick a tighter palette for blogs with narrower needs.

---

## Table of contents

- [Principles](#principles)
- [The default palette (reference Studio)](#the-default-palette-reference-studio)
- [Styles (heading levels and block styles)](#styles)
- [Decorators (plain inline marks)](#decorators)
- [Annotations (inline marks with data)](#annotations)
- [Inline block types](#inline-block-types)
- [Picking a tighter palette](#picking-a-tighter-palette)
- [Anti-patterns](#anti-patterns)

---

## Principles

1. **One type per distinct visual treatment.** If it renders differently on the page, it's its own type. Don't use `block.style === 'callout'` to sneak a styled block in — you'll regret it when you want callouts to have a `variant` field or portable-text bodies.
2. **Structure survives redesigns.** The whole point of portable text is that the editor's intent (this is a code block, this is a call to action) is captured independently of how it currently renders. If you bake styling into the content, you lose that.
3. **Editors pick affordances, not types.** Don't name types `youtubeEmbed`, `twitterEmbed`, `codepenEmbed`. Name it `embed`, take a URL, and dispatch on the host at render time.
4. **Alt text is not optional.** Enforced with `validation: (rule) => rule.required()` on every image field, everywhere.
5. **Heading levels follow document hierarchy.** Post title is `<h1>`. Body styles top out at `h2`. Don't offer `h1` in the style list — you'll end up with multi-h1 pages and Google will shrug.

---

## The default palette (reference Studio)

| Category | Values |
|---|---|
| Styles | `normal`, `lead`, `h2`, `h3`, `h4`, `blockquote` |
| Lists | `bullet`, `number` |
| Decorators | `strong`, `em`, `code`, `underline`, `strike-through`, `highlight` |
| Annotations | `link`, `footnote` |
| Inline blocks | `image`, `callout`, `codeBlock`, `embed`, `gallery`, `pullQuote`, `disclosure`, `divider`, `newsletterCta`, `relatedPostCard` |

Top-level post fields that are portable-text-adjacent: `keyTakeaways` (array of strings), `faq` (array of `faq` objects with their own portable-text answers).

---

## Styles

- **`normal`** — the default paragraph. No opinion on rendering.
- **`lead`** — first paragraph, typically larger and lighter. Editorial convention from print. Use sparingly — one per post at most.
- **`h2` / `h3` / `h4`** — section headings. Post title is `h1`. Avoid going below `h4`; if you need `h5`, your section is too granular.
- **`blockquote`** — for citing external material. The visual treatment (left border, quotation marks, attribution below) is the frontend's job. **Not** for highlighting quotes from within the article — use `pullQuote` for that.

---

## Decorators

- **`strong`** — importance. Not bold-for-bold's-sake. Screen readers will emphasise it.
- **`em`** — emphasis or title of work.
- **`code`** — inline code. Rendered monospace. Escapes markdown-style ``backticks`` for editors who came from markdown.
- **`underline`** — rarely useful; retained for cases like legal text or form field names.
- **`strike-through`** — for editorial corrections / diff-style edits.
- **`highlight`** — for marker-pen style emphasis. Often used in tutorials to flag "watch this line."

---

## Annotations

Annotations are marks that carry structured data. They look like inline marks in the editor but render with extra logic at the frontend.

### `link`

Covers every link type in one annotation, with `linkType` driving what data the editor enters:

- `external` → enter URL, optionally set `nofollow` / `sponsored` / `ugc` for SEO/legal
- `post` / `page` / `author` / `category` → enter a reference — survives renames
- `email` → mailto link with validation
- `phone` → tel link

Why one annotation and not five: editors don't want to pick a type, they want to paste a URL. The frontend resolves references to canonical URLs at render time.

### `footnote`

A footnote carries its own inline portable-text content. The frontend numbers them in order of appearance and renders a list at the end of the article. Don't use a `link` to an "endnotes" section — footnotes are structurally different and renderers need to know.

---

## Inline block types

These are members of the `of:` array — not inline marks, but full blocks that interrupt the flow.

### `image`

Hotspot-enabled, `alt` required, optional `caption`, optional `credit` (photographer attribution, rendered separately from caption), optional `link` (makes the image clickable). Don't conflate credit and caption; they often style differently.

### `callout`

Note / Tip / Info / Success / Warning / Danger. Variant-driven. Body is portable text (so links, code, emphasis work inside). Optional title overrides the variant's default label.

### `codeBlock`

Language (from a curated list), optional filename, code, optional `highlightedLines` (e.g. `"3,5-7,12"`), optional line numbers. The `@sanity/code-input` plugin upgrades this to a Monaco-backed editor but isn't required.

### `embed`

URL-based. Editor pastes a URL — YouTube, Twitter/X, CodePen, CodeSandbox, Figma, Spotify, GitHub Gist, etc. Frontend dispatches on host. Optional caption and aspect-ratio override. Do not make per-provider types.

### `gallery`

Multiple images with a layout hint (grid, carousel, masonry, stacked). Each image has its own alt/caption. Validated to require at least 2 images — if you only have one, use a plain `image`.

### `pullQuote`

**Not** a blockquote. Pull quotes highlight a memorable phrase from the article itself, typically rendered at a larger size, centered. Distinct type so the frontend can style them without CSS gymnastics.

### `disclosure`

Sponsored / affiliate / gifted / partnership / editorial / AI-assisted. Machine-readable (exporters, RSS, ad networks can detect it) and legally loaded (FTC US, CMA UK require them). Renderers often auto-place one at the top of the post if `post.sponsored` is true.

### `divider`

Styled section break. Line / asterism (⁂) / dots / whitespace. Optional label (e.g. "Part 2").

### `newsletterCta`

Inline signup prompt. Variant-driven (inline card, banner, minimal). Copy is editable per-instance so editors can A/B test; provider config lives in `siteSettings.newsletter`.

### `relatedPostCard`

Inline reference to another post, rendered as a rich card. Label above the card is editable ("Read also", "Related", "If you liked this…"). Because it's a reference, it stays accurate if the target post is renamed.

---

## Picking a tighter palette

Not every blog needs every block type. Remove types for blogs where:

- **Personal / low-volume:** drop `gallery`, `disclosure`, `newsletterCta`. Keep everything else — you'll want it the week you change your mind.
- **News / magazine (non-commercial):** drop `disclosure` if you never run sponsored content. Keep `callout` (for "Editor's note" inserts) and `relatedPostCard`.
- **Pure tutorial site:** keep everything, plus consider adding a `stepByStep` block (a numbered-steps object with optional screenshots per step).
- **Company blog (no ads):** drop `disclosure`.
- **Long-form essayist (single author):** you can usually drop `newsletterCta` (a single CTA at the end of each post is easier to maintain in the layout than inline).

Never drop: `image`, `callout`, `codeBlock`, `pullQuote`, `divider`, `link`, `footnote`.

---

## Anti-patterns

**Putting raw HTML inside a `string` field called `body`.** Don't. Every argument for this is wrong.

**Using `block.style` for semantic types.** Styles are for heading levels and paragraph variants. A "callout" is not a heading variant — it's its own block.

**Storing image credit in the `caption`.** They render differently. They link differently. They have different semantic weight. Two fields.

**Making `codeEmbed`, `youtubeEmbed`, `tweetEmbed` as separate types.** One `embed`. URL-driven.

**Making `pullQuote` a `blockquote` style.** They're semantically and visually different. Separate type.

**Skipping `alt` as required because "editors will add it later."** They won't. It has to be required at write time.

**Offering `h1` in the style list.** Post title is already h1. Don't create multi-h1 documents.

**Adding a `subheading` style instead of `h2`.** Your designer is translating screenshots. Keep the schema semantic; the frontend can style h2 however it likes.
