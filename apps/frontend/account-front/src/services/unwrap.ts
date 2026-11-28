import type { ApiResponse } from '../types';

/** The payload of the `{ success, data }` envelope every service answers with. */
export const unwrap = <T>(response: ApiResponse<T>): T => response.data;
