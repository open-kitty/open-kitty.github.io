import { llmsTxtRoute } from '@open-kitty/doc-toolkit/routes';

export const GET = llmsTxtRoute({
  title: 'Open Kitty',
  // The doc-kitty-mcp line; matches links.mcp in api/index.json.ts.
  links: { mcp: true },
  description: 'The Open Kitty organisation: purpose, values, ways of working, history, and the ecosystem of repositories.',
  // Read relative to the site root, the folder the build runs from.
  preamble: { file: 'src/llms-preamble.md' },
});
