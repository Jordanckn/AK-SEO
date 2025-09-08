export type RetryOptions = {
  retries?: number;
  baseDelayMs?: number;
};

export async function withRetry<T>(fn: () => Promise<T>, opts: RetryOptions = {}): Promise<T> {
  const { retries = 2, baseDelayMs = 400 } = opts;
  let attempt = 0;
  let lastErr: unknown;
  while (attempt <= retries) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      if (attempt === retries) break;
      const backoff = baseDelayMs * Math.pow(2, attempt);
      await new Promise(res => setTimeout(res, backoff));
      attempt++;
    }
  }
  throw lastErr;
}

export async function withTimeout<T>(p: Promise<T>, timeoutMs = 6000): Promise<T> {
  let to: any;
  const timeout = new Promise<never>((_, rej) => {
    to = setTimeout(() => rej(new Error('Timeout')), timeoutMs);
  });
  try {
    return await Promise.race([p, timeout]);
  } finally {
    clearTimeout(to);
  }
}

export async function retryWithTimeout<T>(fn: () => Promise<T>, opts?: RetryOptions & { timeoutMs?: number }): Promise<T> {
  const timeoutMs = opts?.timeoutMs ?? 7000;
  return withRetry(() => withTimeout(fn(), timeoutMs), opts);
}

