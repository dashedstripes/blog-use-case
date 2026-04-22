import {defineType, defineField} from 'sanity'
import {CodeBlockIcon} from '@sanity/icons'

/**
 * A richer code block than the plain `code` field. Includes language,
 * filename, and optional highlighted lines so renderers can mimic GitHub-
 * style snippets.
 *
 * If the user wants syntax highlighting and line editing in the Studio
 * itself, recommend the `@sanity/code-input` plugin — it ships a Monaco-
 * backed editor. This object type stays plugin-free so the base Studio
 * runs without extra dependencies.
 */
export const codeBlock = defineType({
  name: 'codeBlock',
  title: 'Code block',
  type: 'object',
  icon: CodeBlockIcon,
  fields: [
    defineField({
      name: 'language',
      type: 'string',
      options: {
        list: [
          {title: 'Plain text', value: 'text'},
          {title: 'Bash / Shell', value: 'bash'},
          {title: 'CSS', value: 'css'},
          {title: 'Diff', value: 'diff'},
          {title: 'Docker', value: 'dockerfile'},
          {title: 'Go', value: 'go'},
          {title: 'GraphQL', value: 'graphql'},
          {title: 'GROQ', value: 'groq'},
          {title: 'HTML', value: 'html'},
          {title: 'Java', value: 'java'},
          {title: 'JavaScript', value: 'javascript'},
          {title: 'JSON', value: 'json'},
          {title: 'JSX', value: 'jsx'},
          {title: 'Kotlin', value: 'kotlin'},
          {title: 'Markdown', value: 'markdown'},
          {title: 'Python', value: 'python'},
          {title: 'Ruby', value: 'ruby'},
          {title: 'Rust', value: 'rust'},
          {title: 'SQL', value: 'sql'},
          {title: 'Swift', value: 'swift'},
          {title: 'TOML', value: 'toml'},
          {title: 'TypeScript', value: 'typescript'},
          {title: 'TSX', value: 'tsx'},
          {title: 'YAML', value: 'yaml'},
        ],
      },
      initialValue: 'text',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'filename',
      type: 'string',
      description:
        'Optional. Displayed above the code block. e.g. `src/components/Button.tsx`.',
    }),
    defineField({
      name: 'code',
      type: 'text',
      rows: 12,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'highlightedLines',
      title: 'Highlighted lines',
      type: 'string',
      description:
        'Comma-separated list of line numbers or ranges to highlight. e.g. "3,5-7,12".',
      validation: (rule) =>
        rule.regex(/^(\d+(-\d+)?)(\s*,\s*\d+(-\d+)?)*$/, {
          name: 'line numbers',
          invert: false,
        }).warning('Expected format like "3,5-7,12".'),
    }),
    defineField({
      name: 'showLineNumbers',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      language: 'language',
      filename: 'filename',
      code: 'code',
    },
    prepare: ({language, filename, code}) => ({
      title: filename || `${language} snippet`,
      subtitle: (code as string | undefined)?.split('\n')[0]?.slice(0, 80),
    }),
  },
})
