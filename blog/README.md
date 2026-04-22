# Sanity Blog Kit

A use case kit for building a blog in Sanity. It ships as two artifacts that you can use independently or together:

1. **`studio/`** — a working, opinionated Sanity Studio that represents the "good end state" for a blog.
2. **`SKILL.md`** (with supporting **`references/`**) — a prompt file that turns your LLM into a senior content-modelling expert for blogs. It runs a short interview, then generates a Studio tailored to your specific answers.

The idea: Sanity's APIs move quickly, and static starter code rots. A well-crafted prompt ages better than a pinned `package.json`. The Studio shows you what a good blog looks like today; the SKILL.md knows how to get you to *your* version of that — against the current APIs, every time you use it.

---

## What each artifact is for

### `studio/` — the reference Studio

A batteries-included Sanity Studio covering multi-author blogs with taxonomy, SEO, editable navigation and redirects, a site-settings singleton, and a rich portable-text body (callouts, code blocks, embeds, galleries, FAQs, disclosures, and more).

Use it when you want to:

- **See what "good" looks like** before committing to a direction.
- **Clone and go** if your blog roughly matches the defaults — multi-author, SEO-conscious, taxonomy-aware.
- **Learn the patterns** this kit encodes (portable text over markdown, documents over strings, structure views over status fields, singletons enforced at three layers).

The studio's own `studio/README.md` documents every schema, object, inline block, custom input, and structure view in detail, along with the reasoning behind each choice.

### `SKILL.md` — the expert prompt

A prompt file that encodes years of editorial content-modelling expertise. Point an LLM at it and it will:

1. **Interview you** — 5–10 disciplined questions about your authorship model, content shape, taxonomy, localization, framework, workflow, and commercial needs. It states assumptions out loud rather than over-asking.
2. **Translate answers into concrete decisions** — which schemas to include, which inline blocks to drop, which structure views matter, which GROQ queries to generate, which framework integration to wire up.
3. **Generate a tailored Studio** — schemas, structure, custom input components, GROQ queries with TypeGen, and framework-specific wiring for Next.js, Astro, Remix, SvelteKit, Nuxt, or static generators.
4. **Explain the *why*** of each non-obvious choice, so you learn the model as you go.

Use it when you want to:

- **Customise** rather than clone — your blog has specifics (single author, heavy localization, series-driven, sponsored content, existing schema to migrate) that the reference doesn't match one-to-one.
- **Get expert pushback** on common mistakes (markdown bodies, string authors, five levels of nested categories, `status` fields that drift from reality).
- **Stay current** — the skill pulls the latest Sanity rules via MCP before generating, so the output targets today's APIs, not last year's.

### `references/` — progressive-disclosure deep dives

Six topic-specific reference files the SKILL.md loads on demand when your answers call for depth:

| File | Covers |
|---|---|
| `portable-text-patterns.md` | The catalogue of inline body block types, when to use each, how to pick a palette. |
| `seo-deep-dive.md` | Full SEO implementation — schema.org types, JSON-LD emission, canonical URLs, hreflang, robots, the frontend side. |
| `localization-strategies.md` | Field-level vs document-level i18n, tradeoffs, query patterns. |
| `groq-patterns.md` | The complete query set for a blog — paginated lists, slug lookups, related posts, series ordering, sitemaps, RSS. |
| `structure-patterns.md` | Alternative Studio structure layouts for different blog shapes (personal, newsroom, multi-author magazine). |
| `migration-from-existing.md` | Migrating from WordPress, Ghost, Jekyll, Medium, Substack, Hugo, Notion, or an earlier Sanity schema. |

You don't need to read these yourself — the skill loads the right ones based on your answers. But they're useful background if you want to understand the reasoning behind a specific area.

---

## How to use this kit

Pick the path that matches where you are.

### Path A — Just run the reference Studio

You want to see a well-built blog Studio in action, or your needs are close enough to the defaults that the reference works as-is.

1. `cd studio`
2. Follow `studio/README.md` — create a Sanity project, install, set `.env`, run `npm run dev`.
3. The Studio opens at `http://localhost:3333`. Populate `siteSettings`, create a category and an author, draft your first post.

Customise later by editing the files directly, or by running the SKILL.md against your adjusted requirements.

### Path B — Use the SKILL.md to generate a custom Studio

You want a Studio shaped around *your* blog's specifics — your authorship model, your localization needs, your framework, your commercial setup.

1. Open your LLM tool of choice (Claude, Cursor, Copilot — anything that can read files from this directory).
2. Point it at `SKILL.md` and ask it to build your blog. For Claude Code, either drop the file in context or invoke the `sanity-blog-kit` skill by name.
3. Answer the interview questions. Push back on anything you disagree with — the skill explicitly handles user objections and will adjust.
4. Let it generate schemas, structure, components, queries, and framework integration tailored to your answers.
5. Drop the generated files into a fresh Sanity Studio (or into the `studio/` directory as a starting point) and run `npm install && npm run dev`.

The skill will also offer to seed starter content (a site-settings doc, an author, a few categories, one "hello world" post that exercises every inline block) so you have something to click through on day one.

### Path C — Use both together

The most common path. Run the Studio first to get a feel for the conventions, then run the skill to generate a version tailored to your needs. The skill's output will look and feel like the reference Studio — same file layout, same patterns, same opinions — adjusted for your answers.

This is what the kit is designed for. The Studio sets expectations; the skill gets you to your specific end state.

---

## Design principles

A few stances the whole kit leans on. The SKILL.md expands on each with reasoning:

- **Portable text over markdown**, always. A blog is structured content, not a string.
- **Authors, categories, tags, and series are documents, not strings.** Referential integrity pays dividends.
- **Alt text is required on every image** — enforced at the schema level.
- **SEO is an embedded object with fallbacks.** Editors fill fields only when they want to override.
- **Drafts / Scheduled / Published are structure views, not a `status` field.** `publishedAt` vs `now()` gives you all three for free.
- **Singletons are enforced at three layers** (schema + structure + config). One layer is never enough.
- **No frontend code in the Studio.** The kit models content; the skill generates framework wiring separately.

---

## What's out of scope

- **The frontend app itself.** Both artifacts stop at framework integration (client, queries, post / category / author / series routes, RSS, sitemap, robots). Layout, styling, and homepage design are not included — use your framework's own starter.
- **Visual editing / Presentation tool scaffolding.** Both artifacts mention it where relevant but don't scaffold it unless you ask. It's worth setting up for serious blogs; the skill will walk you through it on request.
- **Hosting and deployment.** The Studio runs locally with `sanity dev` and deploys with `sanity deploy`. Frontend hosting is your call.

---

## Getting help

- Studio specifics: `studio/README.md`.
- Skill usage and the interview flow: `SKILL.md`.
- Deep dives on specific topics: `references/`.
- Current Sanity conventions: the Sanity MCP's `list_sanity_rules` and `search_docs` tools — the skill uses these automatically before generating.
