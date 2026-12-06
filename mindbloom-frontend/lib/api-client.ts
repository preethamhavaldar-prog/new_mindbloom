// Small browser-side helper for calling the MindBloom API.
export type ApiResult<T> = { ok: boolean; status: number; data: T | null; error?: string };

export async function api<T = any>(clientId: string, path: string, init: { method?: string; body?: unknown } = {}): Promise<ApiResult<T>> {
  try {
    const response = await fetch(path, {
      method: init.method || 'GET',
      headers: { 'Content-Type': 'application/json', 'x-client-id': clientId },
      body: init.body === undefined ? undefined : JSON.stringify(init.body)
    });
    const data = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, data, error: response.ok ? undefined : (data?.error || 'Request failed.') };
  } catch {
    return { ok: false, status: 0, data: null, error: 'Could not reach the server. Check that it is running.' };
  }
}
