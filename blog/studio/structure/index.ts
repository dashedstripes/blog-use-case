import type {StructureResolver} from 'sanity/structure'
import {
  DocumentTextIcon,
  UserIcon,
  UsersIcon,
  TagIcon,
  TagsIcon,
  CogIcon,
  EditIcon,
  ClockIcon,
  CheckmarkCircleIcon,
  StackCompactIcon,
  DocumentIcon,
  MenuIcon,
  TransferIcon,
  StarIcon,
  PinIcon,
  WarningOutlineIcon,
  SearchIcon,
  SyncIcon,
} from '@sanity/icons'

/**
 * Studio structure (registered via `structureTool` from `sanity/structure`
 * in `sanity.config.ts`) is opinionated. The goal is that editors find
 * what they're looking for inside 1–2 clicks:
 *
 *   Posts            — split by editorial state, plus "needs attention" views
 *     ├ Drafts
 *     ├ Scheduled
 *     ├ Published
 *     ├ Needs attention (stale drafts, missing fields)
 *     ├ Featured
 *     ├ Pinned
 *     ├ Sponsored
 *     ├ By series
 *     ├ By category
 *     └ All posts
 *
 *   People
 *     ├ Staff authors
 *     └ Guest contributors
 *
 *   Taxonomy
 *     ├ Series
 *     ├ Categories
 *     └ Tags
 *
 *   Pages            — static pages (About, Privacy, etc.)
 *   Navigation       — menus per location
 *   Redirects        — URL redirects
 *   Site settings    — singleton
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      // ── Posts ──────────────────────────────────────────────────────────────
      S.listItem()
        .title('Posts')
        .icon(DocumentTextIcon)
        .child(
          S.list()
            .title('Posts')
            .items([
              S.listItem()
                .title('Drafts')
                .icon(EditIcon)
                .child(
                  S.documentList()
                    .title('Drafts')
                    .apiVersion('2026-02-01')
                    .filter('_type == "post" && !defined(publishedAt)'),
                ),
              S.listItem()
                .title('Scheduled')
                .icon(ClockIcon)
                .child(
                  S.documentList()
                    .title('Scheduled')
                    .apiVersion('2026-02-01')
                    .filter('_type == "post" && publishedAt > now()')
                    .defaultOrdering([{field: 'publishedAt', direction: 'asc'}]),
                ),
              S.listItem()
                .title('Published')
                .icon(CheckmarkCircleIcon)
                .child(
                  S.documentList()
                    .title('Published')
                    .apiVersion('2026-02-01')
                    .filter(
                      '_type == "post" && defined(publishedAt) && publishedAt <= now()',
                    )
                    .defaultOrdering([{field: 'publishedAt', direction: 'desc'}]),
                ),
              S.divider(),
              S.listItem()
                .title('Needs attention')
                .icon(WarningOutlineIcon)
                .child(
                  S.list()
                    .title('Needs attention')
                    .items([
                      S.listItem()
                        .title('Stale drafts (>30 days)')
                        .icon(EditIcon)
                        .child(
                          S.documentList()
                            .title('Stale drafts')
                            .apiVersion('2026-02-01')
                            .filter(
                              '_type == "post" && !defined(publishedAt) && _updatedAt < dateTime(now()) - 60*60*24*30',
                            )
                            .defaultOrdering([
                              {field: '_updatedAt', direction: 'asc'},
                            ]),
                        ),
                      S.listItem()
                        .title('Missing cover image')
                        .icon(WarningOutlineIcon)
                        .child(
                          S.documentList()
                            .title('Missing cover image')
                            .apiVersion('2026-02-01')
                            .filter('_type == "post" && !defined(coverImage)'),
                        ),
                      S.listItem()
                        .title('Missing SEO description')
                        .icon(SearchIcon)
                        .child(
                          S.documentList()
                            .title('Missing SEO description')
                            .apiVersion('2026-02-01')
                            .filter(
                              '_type == "post" && !defined(seo.metaDescription) && !defined(excerpt)',
                            ),
                        ),
                      S.listItem()
                        .title('Not updated in 2+ years')
                        .icon(SyncIcon)
                        .child(
                          S.documentList()
                            .title('Not updated in 2+ years')
                            .apiVersion('2026-02-01')
                            .filter(
                              '_type == "post" && defined(publishedAt) && publishedAt <= dateTime(now()) - 60*60*24*365*2 && (!defined(updatedAt) || updatedAt <= dateTime(now()) - 60*60*24*365*2)',
                            ),
                        ),
                    ]),
                ),
              S.divider(),
              S.listItem()
                .title('Featured')
                .icon(StarIcon)
                .child(
                  S.documentList()
                    .title('Featured posts')
                    .apiVersion('2026-02-01')
                    .filter('_type == "post" && featured == true'),
                ),
              S.listItem()
                .title('Pinned')
                .icon(PinIcon)
                .child(
                  S.documentList()
                    .title('Pinned posts')
                    .apiVersion('2026-02-01')
                    .filter('_type == "post" && pinned == true'),
                ),
              S.listItem()
                .title('Sponsored')
                .icon(WarningOutlineIcon)
                .child(
                  S.documentList()
                    .title('Sponsored posts')
                    .apiVersion('2026-02-01')
                    .filter('_type == "post" && sponsored == true'),
                ),
              S.divider(),
              S.listItem()
                .title('By series')
                .icon(StackCompactIcon)
                .child(
                  S.documentTypeList('series')
                    .title('Series')
                    .child((seriesId) =>
                      S.documentList()
                        .title('Posts in series')
                        .apiVersion('2026-02-01')
                        .filter('_type == "post" && series._ref == $seriesId')
                        .params({seriesId})
                        .defaultOrdering([
                          {field: 'orderInSeries', direction: 'asc'},
                        ]),
                    ),
                ),
              S.listItem()
                .title('By category')
                .icon(TagIcon)
                .child(
                  S.documentTypeList('category')
                    .title('Categories')
                    .child((categoryId) =>
                      S.documentList()
                        .title('Posts in category')
                        .apiVersion('2026-02-01')
                        .filter(
                          '_type == "post" && references($categoryId)',
                        )
                        .params({categoryId})
                        .defaultOrdering([
                          {field: 'publishedAt', direction: 'desc'},
                        ]),
                    ),
                ),
              S.divider(),
              S.listItem()
                .title('All posts')
                .icon(DocumentTextIcon)
                .child(
                  S.documentTypeList('post')
                    .title('All posts')
                    .defaultOrdering([
                      {field: 'publishedAt', direction: 'desc'},
                    ]),
                ),
            ]),
        ),

      S.divider(),

      // ── People ─────────────────────────────────────────────────────────────
      S.listItem()
        .title('People')
        .icon(UsersIcon)
        .child(
          S.list()
            .title('People')
            .items([
              S.listItem()
                .title('Staff authors')
                .icon(UserIcon)
                .child(
                  S.documentList()
                    .title('Staff authors')
                    .apiVersion('2026-02-01')
                    .filter('_type == "author" && isStaff == true')
                    .defaultOrdering([{field: 'name', direction: 'asc'}]),
                ),
              S.listItem()
                .title('Guest contributors')
                .icon(UserIcon)
                .child(
                  S.documentList()
                    .title('Guest contributors')
                    .apiVersion('2026-02-01')
                    .filter('_type == "author" && isStaff != true')
                    .defaultOrdering([{field: 'name', direction: 'asc'}]),
                ),
              S.divider(),
              S.listItem()
                .title('All authors')
                .icon(UserIcon)
                .child(S.documentTypeList('author').title('All authors')),
            ]),
        ),

      // ── Taxonomy ───────────────────────────────────────────────────────────
      S.listItem()
        .title('Taxonomy')
        .icon(TagsIcon)
        .child(
          S.list()
            .title('Taxonomy')
            .items([
              S.listItem()
                .title('Series')
                .icon(StackCompactIcon)
                .child(S.documentTypeList('series').title('Series')),
              S.listItem()
                .title('Categories')
                .icon(TagIcon)
                .child(S.documentTypeList('category').title('Categories')),
              S.listItem()
                .title('Tags')
                .icon(TagsIcon)
                .child(S.documentTypeList('tag').title('Tags')),
            ]),
        ),

      S.divider(),

      // ── Static content ─────────────────────────────────────────────────────
      S.listItem()
        .title('Pages')
        .icon(DocumentIcon)
        .child(S.documentTypeList('page').title('Pages')),

      S.listItem()
        .title('Navigation')
        .icon(MenuIcon)
        .child(S.documentTypeList('navigation').title('Navigation menus')),

      S.listItem()
        .title('Redirects')
        .icon(TransferIcon)
        .child(
          S.documentTypeList('redirect')
            .title('Redirects')
            .defaultOrdering([{field: '_updatedAt', direction: 'desc'}]),
        ),

      S.divider(),

      // ── Singletons ─────────────────────────────────────────────────────────
      S.listItem()
        .title('Site settings')
        .icon(CogIcon)
        .child(
          S.document()
            .schemaType('siteSettings')
            .documentId('siteSettings')
            .title('Site settings'),
        ),
    ])

/**
 * Hide the singleton from the `siteSettings` list so editors can't
 * accidentally create a second one. Pair with a "new document creation
 * options" filter in sanity.config.ts to remove "New site settings" from
 * the global create menu.
 */
export const singletonTypes = new Set(['siteSettings'])
