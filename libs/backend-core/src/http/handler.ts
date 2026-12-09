import type { NextFunction, Request, Response } from 'express';
import type { z, ZodType } from 'zod';
import { BadRequestError } from '../errors/HttpError';
import { formatZodError, validatedWith, type RequestSchemas } from '../middleware/validate';

const RESPONSE = Symbol('response');

/** What a handler returns when the answer is more than its data: another status or a message. */
export interface HandlerResponse<T = unknown> {
  readonly [RESPONSE]: true;
  data?: T;
  status: number;
  message?: string;
}

/** An answer with options. A handler that only has data returns the data itself. */
export function respond<T>(data: T, { status = 200, message }: { status?: number; message?: string } = {}) {
  return { [RESPONSE]: true as const, data, status, message };
}

/** A 201 with the thing that was made. */
export const created = <T>(data: T, message?: string) => respond(data, { status: 201, message });

/** A 204 with no body. */
export const noContent = (): HandlerResponse<never> => ({ [RESPONSE]: true, status: 204 });

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

/** Where one page of a numbered list sits, the shape every paged list answers with. */
export const paginationOf = ({ page, limit, total }: Omit<Pagination, 'pages'>): Pagination => ({
  page,
  limit,
  total,
  pages: Math.ceil(total / limit)
});

type Parsed<S> = S extends ZodType ? z.output<S> : undefined;

export interface HandlerInput<B, Q, P> {
  body: Parsed<B>;
  query: Parsed<Q>;
  params: Parsed<P>;
  req: Request;
  /** For what is not a JSON answer (a stream, a header). Once sent, the return value is ignored. */
  res: Response;
}

export interface HandlerSchemas<B, Q, P> {
  body?: B;
  query?: Q;
  params?: P;
}

/**
 * A route handler made by `handler`, which carries its schemas for the OpenAPI drift test. Mount it directly (Express 5
 * passes a rejection to `errorHandler`); wrapping it would hide the schemas.
 */
export type Handler = ((req: Request, res: Response, next?: NextFunction) => Promise<void>) & {
  readonly requestSchemas?: RequestSchemas;
};

function send(res: Response, result: unknown): void {
  if (res.headersSent) return;
  const response =
    typeof result === 'object' && result !== null && RESPONSE in result
      ? (result as HandlerResponse)
      : { status: 200, data: result, message: undefined };
  if (response.status === 204) {
    res.status(204).end();
    return;
  }
  const body = {
    success: true,
    ...(response.message === undefined ? {} : { message: response.message }),
    ...(response.data === undefined ? {} : { data: response.data })
  };
  (response.status === 200 ? res : res.status(response.status)).json(body);
}

function read(req: Request, part: 'body' | 'query' | 'params', schema: ZodType | undefined): unknown {
  if (!schema) return undefined;
  // A route that already ran `validateRequest` with this schema has parsed it: parsing a transformed value again
  // would not be the same.
  if (validatedWith(req, part, schema)) return req[part];
  const result = schema.safeParse(req[part]);
  if (!result.success) throw new BadRequestError(formatZodError(result.error));
  return result.data;
}

/**
 * A controller: checks and types the request with its schemas, and sends what `fn` returns. Plain data becomes
 * `{ success: true, data }`; `created`, `noContent` and `respond` say more. Thrown `HttpError`s go to `errorHandler`.
 */
export function handler<
  B extends ZodType | undefined = undefined,
  Q extends ZodType | undefined = undefined,
  P extends ZodType | undefined = undefined
>(schemas: HandlerSchemas<B, Q, P>, fn: (input: HandlerInput<B, Q, P>) => unknown): Handler {
  const run = async (req: Request, res: Response): Promise<void> => {
    const input = {
      body: read(req, 'body', schemas.body),
      query: read(req, 'query', schemas.query),
      params: read(req, 'params', schemas.params),
      req,
      res
    } as HandlerInput<B, Q, P>;
    send(res, await fn(input));
  };
  return Object.assign(run, { requestSchemas: schemas as RequestSchemas });
}
