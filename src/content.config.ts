import { defineCollection } from 'astro:content';
import {
  docKittyDocsSchema,
  docKittyDocsLoader,
  docKittyBibliographySchema,
  docKittyBibliographyLoader,
  docKittyToolsSchema,
  docKittyToolsLoader,
} from '@open-kitty/doc-toolkit/schema';

export const collections = {
  docs: defineCollection({
    // The docs tree scripts/assemble.mjs writes. It MUST match `docsDir` in
    // astro.config.mjs; the index name is read from there.
    loader: docKittyDocsLoader({ base: '.build/docs' }),
    schema: docKittyDocsSchema(),
  }),
  // The citation-catalog collections the consumer guide registers (step 4). The
  // site has no catalog entries yet (src/data/*.yaml are empty lists); registering them keeps the toolkit's
  // bibliography and tools surfaces well-defined.
  bibliography: defineCollection({
    loader: docKittyBibliographyLoader({ path: 'src/data/bibliography.yaml' }),
    schema: docKittyBibliographySchema(),
  }),
  tools: defineCollection({
    loader: docKittyToolsLoader({ path: 'src/data/tools.yaml' }),
    schema: docKittyToolsSchema(),
  }),
};
