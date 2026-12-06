import { ApiError } from './apiClient';
import { logError } from './logError';

const pushError = vi.fn();

beforeEach(() => {
  pushError.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  window.__visinObservabilityV1 = { faro: { api: { pushError } } as never };
});

afterEach(() => {
  delete window.__visinObservabilityV1;
  vi.restoreAllMocks();
});

describe('logError', () => {
  it('logs the failure and sends it to monitoring', () => {
    const error = new Error('boom');
    logError('Saving failed:', error);

    expect(console.error).toHaveBeenCalledWith('Saving failed:', error);
    expect(pushError).toHaveBeenCalledWith(error);
  });

  it('reports a server fault but only logs a refusal', () => {
    logError('Delete failed:', new ApiError(403, 'No access'));
    expect(pushError).not.toHaveBeenCalled();

    logError('Delete failed:', new ApiError(502, 'Bad gateway'));
    expect(pushError).toHaveBeenCalledTimes(1);
  });

  it('reports a success that could not be read, which is a misconfiguration and not a refusal', () => {
    logError('Load failed:', new ApiError(200, 'Expected JSON from /api but received text/html.'));
    expect(pushError).toHaveBeenCalledTimes(1);
  });

  it('reports the message where there is no Error to send', () => {
    logError('Never loaded');
    logError('Odd rejection:', 'a string');

    expect(console.error).toHaveBeenNthCalledWith(1, 'Never loaded');
    expect(pushError.mock.calls.map(([error]) => (error as Error).message)).toEqual(['Never loaded', 'Odd rejection:']);
  });

  it('only logs where monitoring is not running', () => {
    delete window.__visinObservabilityV1;
    expect(() => logError('Saving failed:', new Error('boom'))).not.toThrow();
    expect(pushError).not.toHaveBeenCalled();
  });
});
