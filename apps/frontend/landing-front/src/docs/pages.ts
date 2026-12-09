import type { MDXContent } from 'mdx/types';
import Overview from './content/overview.mdx';
import Quickstart from './content/quickstart.mdx';
import Authentication from './content/authentication.mdx';
import SendingResults from './content/sending-results.mdx';
import TestResultsAndBenchmarks from './content/test-results-and-benchmarks.mdx';
import Suites from './content/suites.mdx';
import EvaluatingModels from './content/evaluating-models.mdx';
import Eligibility from './content/eligibility.mdx';
import Publishing from './content/publishing.mdx';
import PredictionFrames from './content/prediction-frames.mdx';
import ErrorsAndLimits from './content/errors-and-limits.mdx';
import Assistants from './content/assistants.mdx';
import Architecture from './content/architecture.mdx';
import CallsAndNotifications from './content/calls-and-notifications.mdx';

export interface DocPage {
  /** The path under /docs; empty for the docs home. */
  slug: string;
  title: string;
  /** The line under the title, and the page's meta description. */
  description: string;
  Content: MDXContent;
}

export interface DocSection {
  title: string;
  pages: DocPage[];
}

/** The sidebar, in reading order: the "next" link on each page follows it. */
export const DOC_SECTIONS: DocSection[] = [
  {
    title: 'Get started',
    pages: [
      {
        slug: '',
        title: 'Integrate with Visin',
        description: 'Send training runs from your own scripts, read results back, and connect an assistant.',
        Content: Overview
      },
      {
        slug: 'quickstart',
        title: 'Quickstart',
        description: 'Send a training run from a script and see it charted. About ten minutes.',
        Content: Quickstart
      }
    ]
  },
  {
    title: 'Guides',
    pages: [
      {
        slug: 'authentication',
        title: 'Authentication',
        description: 'Which credential to use, what it can reach, and what the errors mean.',
        Content: Authentication
      },
      {
        slug: 'sending-results',
        title: 'Sending results',
        description: 'What an epoch can carry, which names the charts read, and what Visin finds by itself.',
        Content: SendingResults
      },
      {
        slug: 'test-results-and-benchmarks',
        title: 'Test results and benchmarks',
        description: 'Scores on held-out data by condition and class, and how fast a model runs.',
        Content: TestResultsAndBenchmarks
      },
      {
        slug: 'suites',
        title: 'Evaluation suites',
        description: 'Write down how a model is scored, so results on one suite version can be compared.',
        Content: Suites
      },
      {
        slug: 'evaluating-models',
        title: 'Evaluating models',
        description: "Record a checkpoint's results on a suite, check them first, and read the ranking.",
        Content: EvaluatingModels
      },
      {
        slug: 'eligibility',
        title: 'Why is my result unranked?',
        description: 'Every reason a result cannot be ranked, and how to fix each one.',
        Content: Eligibility
      },
      {
        slug: 'publishing',
        title: 'Publishing to a leaderboard',
        description: 'Put a ranked result on a public leaderboard, what becomes public, and how to take it back.',
        Content: Publishing
      },
      {
        slug: 'prediction-frames',
        title: 'Prediction frames',
        description: 'Store the images a run renders, and see them epoch by epoch.',
        Content: PredictionFrames
      },
      {
        slug: 'errors-and-limits',
        title: 'Errors, limits and pages',
        description: 'What a failed request answers, what to retry, how much you can send, and paging through lists.',
        Content: ErrorsAndLimits
      },
      {
        slug: 'assistants',
        title: 'Connecting an assistant',
        description: 'Let Claude or another MCP client read your runs, with only the access you choose.',
        Content: Assistants
      }
    ]
  },
  {
    title: 'Platform',
    pages: [
      {
        slug: 'architecture',
        title: 'Architecture',
        description:
          'How Visin is put together: the web apps, the services behind them, and how they talk to each other.',
        Content: Architecture
      },
      {
        slug: 'calls-and-notifications',
        title: 'Calls and notifications',
        description:
          'Chat notifications and one-to-one calls: what works with no setup, and how to make calls connect everywhere.',
        Content: CallsAndNotifications
      }
    ]
  }
];

/** Scalar's page, outside the guides' layout (see DocsApp). */
export const API_REFERENCE_PATH = '/docs/api';

/**
 * The specs the reference shows, bundled from the services by `npm run
 * openapi:bundle`. `apiUrl` names the config entry for the service's public
 * address, where "try it" sends requests; `basePath` is what its paths sit under.
 */
export const API_SPECS = [
  {
    slug: 'vision',
    title: 'Runs and results',
    url: '/openapi/vision.json',
    apiUrl: 'VISION_PUBLIC_URL',
    basePath: '/api'
  },
  { slug: 'dataset', title: 'Datasets', url: '/openapi/dataset.json', apiUrl: 'DATASET_PUBLIC_URL', basePath: '/api' },
  { slug: 'auth', title: 'API keys and OAuth', url: '/openapi/auth.json', apiUrl: 'AUTH_PUBLIC_URL', basePath: '' }
] as const;

export const DOC_PAGES = DOC_SECTIONS.flatMap((section) => section.pages);

export const docPath = (page: DocPage) => (page.slug ? `/docs/${page.slug}` : '/docs');

/** Where a page's Markdown lives in the repository, for "Edit this page". */
export const docSource = (page: DocPage) =>
  `apps/frontend/landing-front/src/docs/content/${page.slug || 'overview'}.mdx`;

export const findDocPage = (slug: string) => DOC_PAGES.find((page) => page.slug === slug);

export const sectionOf = (page: DocPage) => DOC_SECTIONS.find((section) => section.pages.includes(page));
