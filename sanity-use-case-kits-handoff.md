# Sanity Use Case Kits — Project Handoff

## What We're Building

A series of **"use case kits"** for Sanity users — starting with **Blog**. Each kit gives users everything they need to implement a well-architected, opinionated version of a common Sanity use case.

The kits are designed to stay maintainable over time by encoding expertise as prompts rather than shipping static code that rots as APIs change.

---

## Core Insight / Rationale

Sanity's ecosystem changes frequently (schema APIs, SDK versions, Studio APIs, component patterns). Shipping static boilerplate creates a maintenance burden — it goes stale quickly.

**Prompts age better than code.** A well-crafted prompt that encodes expert knowledge about content modelling will stay useful far longer than a schema file pinned to a specific API version. The final implementation is generated fresh by the user's LLM of choice, always targeting current APIs.

---

## The Two-Artifact Structure

Each use case kit ships as exactly **two artifacts**:

### Artifact 1: Opinionated Studio Codebase
A working, immediately-deployable Sanity Studio setup that demonstrates the "good end state." Includes:
- Sanity structure tool configuration
- Schemas
- Custom input components
- Any other Studio-level config relevant to the use case

**Purpose:** Tangible proof of concept. Shows users what a well-built version of this use case looks like. Sets expectations. Gives them confidence in the approach.

### Artifact 2: SKILL.md
A prompt file (in the established SKILL.md format) that acts as a domain expert for the use case. Includes:
- Deep explanation of the use case and how to think about it
- Opinionated stances and best practices (the "why" behind decisions)
- A question-asking phase to understand the user's specific needs
- Instructions for generating the exact set of artifacts the user actually needs (schemas, custom input components, SDK apps, etc.)

**Purpose:** Customisation layer. Where the real long-term value lives. Encodes accumulated Sanity expertise so users get output tailored to their situation, not generic boilerplate.

### How They Work Together
- Artifact 1 shows *what a good end state looks like*
- Artifact 2 knows *how to get to your specific end state*
- Users can use either independently, but together they're much more powerful

---

## Key Design Decisions

### Why prompts over shipped code
- Code rots as Sanity APIs change; prompts remain valid
- Users already have LLMs open in their workflow (Claude, Cursor, Copilot)
- A well-structured prompt is frictionless to use — no install, no copy-paste mismatches

### The question-asking phase is critical
The SKILL.md must ask questions *before* generating anything. This is what separates a valuable skill from something a user could write themselves. The questions should:
- Focus on the **5–7 highest-branching-factor decisions** (the ones that most change the output)
- Make smart assumptions about everything else, stated transparently
- Feel like an expert collaborator, not a requirements form

For Blog specifically, high-branching questions will likely include things like: multi-author vs single-author, localization needs, SEO requirements, whether they need a portable text-heavy setup vs structured fields, relationship to other content types, etc.

### Avoid over-questioning
There's a real risk of the skill feeling like an interview. Keep the question count disciplined. Ask only what materially changes the output.

---

## Starting Point: Blog Use Case

Blog is the first kit. Lessons from building it will shape the template for all subsequent use cases.

**What a blog kit likely needs to cover:**
- Post schema (portable text config is a major decision surface)
- Author schema and how authors relate to posts
- Category/tag taxonomy approach
- SEO fields (og:image, meta description, slugs)
- Draft/publish workflow considerations
- Whether to include a front-end component layer or keep it Studio-only
- Custom input components (e.g. for slug generation, SEO preview)
- GROQ query patterns that pair well with the schema

---

## What to Build in This Session

1. **Blog Studio Codebase (Artifact 1)** — a working opinionated Studio setup for a blog
2. **Blog SKILL.md (Artifact 2)** — the expert prompt file that asks good questions and generates tailored blog implementations

Build Blog first. Treat it as the template-setter for all future use case kits.

---

## Format Reference: SKILL.md

SKILL.md files follow an established convention in this project (see `/mnt/skills` for examples). They are prompt files consumed by Claude. Structure typically includes:
- A description of what the skill does and when to use it
- Context / expert knowledge the model should have
- A structured question-asking phase
- Instructions for what to generate based on answers

Look at existing skills in the project for format reference before writing the Blog SKILL.md.

---

## Open Questions / Future Considerations

- Should Artifact 1 (the studio codebase) be version-pinned or kept intentionally abstract? Probably lean abstract to avoid rot, but worth deciding explicitly.
- After Blog: likely candidates for next use cases are e-commerce product catalog, documentation site, and event management.
- Should the SKILL.md for each use case reference Artifact 1 explicitly (e.g. "see the reference studio setup")? Probably yes.
