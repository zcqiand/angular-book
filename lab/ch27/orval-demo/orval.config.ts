import { defineConfig } from 'orval';

export default defineConfig({
  contracts: {
    input: {
      target: './openapi.yaml',
      filters: { mode: 'exclude', tags: ['internal'] },
    },
    output: {
      workspace: './src/api',
      target: './endpoints',
      schemas: './model',
      mode: 'tags-split',
      client: 'angular',
      clean: true,
    },
  },
});
