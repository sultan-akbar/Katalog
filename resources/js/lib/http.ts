export async function ambilJson<T>(
    url: string,
    signal?: AbortSignal,
): Promise<{ ok: boolean; status: number; data: T | null }> {
    try {
        const res = await fetch(url, {
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
            credentials: 'same-origin',
            signal,
        });
        const data = res.headers.get('content-type')?.includes('json')
            ? ((await res.json()) as T)
            : null;
        return { ok: res.ok, status: res.status, data };
    } catch {
        return { ok: false, status: 0, data: null };
    }
}
