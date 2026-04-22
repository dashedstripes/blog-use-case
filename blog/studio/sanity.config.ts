import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {structure, singletonTypes} from './structure'

/**
 * Studio configuration. Notes:
 *
 *   - `projectId` and `dataset` are read from env so the same config can
 *     run against production, staging, and previews.
 *   - Vision is enabled for GROQ debugging — invaluable while learning the
 *     schema.
 *   - The `document.actions` and `document.newDocumentOptions` hooks hide
 *     "duplicate" / "delete" / "create new" affordances on singletons so
 *     editors can't accidentally create a second siteSettings document.
 */
export default defineConfig({
  name: 'default',
  title: 'Blog',

  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'replace-me',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',

  plugins: [
    structureTool({structure}),
    visionTool({defaultApiVersion: '2026-02-01'}),
  ],

  schema: {
    types: schemaTypes,
    // Hide singletons from the "New document" menu.
    templates: (templates) =>
      templates.filter(({schemaType}) => !singletonTypes.has(schemaType)),
  },

  document: {
    // Block "duplicate" and "delete" on singletons.
    actions: (input, context) =>
      singletonTypes.has(context.schemaType)
        ? input.filter(({action}) =>
            action ? !['duplicate', 'delete', 'unpublish'].includes(action) : true,
          )
        : input,
    // Hide "Create new" on singletons from global search / command bar.
    newDocumentOptions: (prev, {creationContext}) =>
      creationContext.type === 'global'
        ? prev.filter((item) => !singletonTypes.has(item.templateId))
        : prev,
  },
})
