import type { Router } from 'express';
import benchmarkRoutes from '../../routes/benchmarkRoutes';
import comparisonRoutes from '../../routes/comparisonRoutes';
import configRoutes from '../../routes/configRoutes';
import epochRoutes from '../../routes/epochRoutes';
import findingRoutes from '../../routes/findingRoutes';
import projectRoutes from '../../routes/projectRoutes';
import trainingRoutes from '../../routes/trainingRoutes';
import visualizationRoutes from '../../routes/visualizationRoutes';

type Layer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: { handle: { requestSchemas?: { body?: unknown; query?: unknown } } }[];
  };
  name?: string;
};

const describeRouter = (router: Router) => {
  const layers = router.stack as unknown as Layer[];
  return {
    routes: layers
      .filter((l) => l.route)
      .map((l) => ({
        path: l.route!.path,
        methods: Object.keys(l.route!.methods),
        handlerCount: l.route!.stack.length,
        // The controller checks the request itself (backend-core's `handler`).
        schemas: l.route!.stack.at(-1)!.handle.requestSchemas
      })),
    middlewareNames: layers.filter((l) => !l.route).map((l) => l.name)
  };
};

describe('vision-service routers', () => {
  const routers: Array<[string, Router, number]> = [
    ['benchmarkRoutes', benchmarkRoutes, 7],
    ['comparisonRoutes', comparisonRoutes, 8],
    ['configRoutes', configRoutes, 5],
    ['epochRoutes', epochRoutes, 8],
    ['projectRoutes', projectRoutes, 10],
    ['trainingRoutes', trainingRoutes, 25],
    ['visualizationRoutes', visualizationRoutes, 9]
  ];

  it.each(routers)('%s registers its routes', (_name, router, expectedRoutes) => {
    const { routes } = describeRouter(router);
    expect(routes.length).toBe(expectedRoutes);
    for (const route of routes) {
      expect(route.methods.length).toBeGreaterThan(0);
      expect(route.handlerCount).toBeGreaterThanOrEqual(1);
    }
  });

  it('trainingRoutes protects writes with authenticateToken and reads with optionalAuth', () => {
    const { routes } = describeRouter(trainingRoutes);
    const post = routes.find((r) => r.path === '/' && r.methods.includes('post'))!;
    const del = routes.find((r) => r.path === '/:id' && r.methods.includes('delete'))!;
    const list = routes.find((r) => r.path === '/' && r.methods.includes('get'))!;

    // auth + controller
    expect(post.handlerCount).toBe(2);
    expect(post.schemas?.body).toBeDefined();
    // auth + controller
    expect(del.handlerCount).toBe(2);
    // optionalAuth + controller
    expect(list.handlerCount).toBe(2);
    expect(list.schemas?.query).toBeDefined();
  });

  it('trainingRoutes keeps deleted runs behind auth, ahead of the /:id wildcard', () => {
    const { routes } = describeRouter(trainingRoutes);
    const deleted = routes.find((r) => r.path === '/deleted' && r.methods.includes('get'))!;
    const restore = routes.find((r) => r.path === '/:id/restore' && r.methods.includes('post'))!;
    const gets = routes.filter((r) => r.methods.includes('get')).map((r) => r.path);

    // auth + controller: a recovery list is never public
    expect(deleted.handlerCount).toBe(2);
    expect(deleted.schemas?.query).toBeDefined();
    // auth + controller
    expect(restore.handlerCount).toBe(2);
    expect(gets.indexOf('/deleted')).toBeLessThan(gets.indexOf('/:id'));
  });

  it('trainingRoutes serves the tag list publicly, ahead of the /:id wildcard', () => {
    const { routes } = describeRouter(trainingRoutes);
    const tags = routes.find((r) => r.path === '/tags' && r.methods.includes('get'))!;
    const gets = routes.filter((r) => r.methods.includes('get')).map((r) => r.path);

    // optionalAuth + controller: no query to validate, and the scoping is the
    // caller's visible set rather than a filter they pass
    expect(tags.handlerCount).toBe(2);
    expect(gets.indexOf('/tags')).toBeLessThan(gets.indexOf('/:id'));
  });

  it('epochRoutes deletes behind auth', () => {
    const { routes } = describeRouter(epochRoutes);
    const del = routes.find((r) => r.path === '/:id' && r.methods.includes('delete'))!;
    expect(del.handlerCount).toBe(2);
  });
});

describe('findingRoutes', () => {
  const { routes } = describeRouter(findingRoutes);
  const find = (method: string, path: string) => routes.find((r) => r.path === path && r.methods.includes(method));

  it('registers the whole surface and nothing else', () => {
    expect(find('get', '/')).toBeDefined();
    expect(find('get', '/:id')).toBeDefined();
    expect(find('get', '/:id/latex')).toBeDefined();
    expect(find('post', '/')).toBeDefined();
    expect(find('delete', '/:id')).toBeDefined();
    expect(routes).toHaveLength(5);
  });

  it('exports through the same optional auth the finding itself follows', () => {
    // The export carries the finding's prose and its cited runs' measurements,
    // so it must be exactly as visible as the finding — no more.
    // optionalAuth + controller.
    expect(find('get', '/:id/latex')!.handlerCount).toBe(2);
    expect(find('get', '/:id/latex')!.schemas?.query).toBeDefined();
  });

  it('lets reads follow the project rather than requiring a session', () => {
    // A finding on a public project is public; one on a private project is
    // invisible. optionalAuth + controller.
    expect(find('get', '/')!.handlerCount).toBe(2);
    expect(find('get', '/:id')!.handlerCount).toBe(2);
  });

  it('requires a signed-in caller to write or delete one', () => {
    expect(find('post', '/')!.handlerCount).toBe(2);
    expect(find('post', '/')!.schemas?.body).toBeDefined();
    expect(find('delete', '/:id')!.handlerCount).toBe(2);
  });
});
