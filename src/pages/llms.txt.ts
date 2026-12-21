import { llmsTxtRoute } from '@open-kitty/doc-toolkit/routes';

export const GET = llmsTxtRoute({
  title: 'Open Kitty',
  description: 'The Open Kitty organisation: purpose, values, ways of working, history, and the ecosystem of repositories.',
  // Read relative to the site root, the folder the build runs from.
  preamble: { file: 'src/llms-preamble.md' },
});
