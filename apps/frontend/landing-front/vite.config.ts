import { defineFrontConfig } from '@visin/frontend-core/vite';
import mdx from '@mdx-js/rollup';
import remarkGfm from 'remark-gfm';
import rehypeShiki from '@shikijs/rehype';
import type { ShikiTransformer } from 'shiki';

/**
 * Docs code blocks are highlighted here, at build time, so the browser gets
 * coloured HTML and no highlighter. The language and an optional
 * ```python title="train.py"``` title ride along as data attributes for the
 * page's CodeBlock to label the block with.
 */
const codeBlockMeta: ShikiTransformer = {
  pre(node) {
    node.properties['data-language'] = this.options.lang;
    const title = /title="([^"]+)"/.exec(this.options.meta?.__raw ?? '')?.[1];
    if (title) node.properties['data-title'] = title;
  }
};

export default defineFrontConfig({
  root: import.meta.dirname,
  port: 3000,
  plugins: [
    {
      enforce: 'pre' as const,
      ...mdx({
        remarkPlugins: [remarkGfm],
        rehypePlugins: [[rehypeShiki, { theme: 'github-dark-default', transformers: [codeBlockMeta] }]]
      })
    }
  ],
  react: { include: /\.(mdx|jsx|tsx)$/ },
  // Floor set just below current coverage so CI catches regressions;
  // ratchet these up as more tests are added.
  thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
  overrides: {
    // Pre-bundled when the dev server starts. Found only when /docs/api first
    // asks for it, Vite would optimize it then and reload the page mid-load.
    optimizeDeps: {
      include: ['@scalar/api-reference-react']
    },
    build: {
      // No error stacks are collected from the landing page.
      sourcemap: false,
      // Split, unlike the federated fronts: the API reference brings 300 KB of
      // CSS with global rules, which must load with its page and not the landing page.
      cssCodeSplit: true
    }
  }
});
