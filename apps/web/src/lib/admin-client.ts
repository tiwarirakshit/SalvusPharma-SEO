'use client';
import { useCallback, useEffect, useState } from 'react';

export async function adminFetch<T = unknown>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const res = await fetch(`/admin/api/${path.replace(/^\//, '')}`, {
    ...init, headers: { 'Content-Type': 'application/json' }, body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
  });
  if (res.status === 401 && typeof window !== 'undefined') { window.location.assign(window.location.origin + '/admin/login'); throw new Error('Unauthorized'); }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error((Array.isArray(data?.message) ? data.message.join(', ') : data?.message) ?? `Request failed (${res.status})`);
  return data as T;
}

export function useAdminData<T>(path: string | null) {
  const [state, setState] = useState<{ data: T | null; error: string; loading: boolean }>({ data: null, error: '', loading: !!path });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    adminFetch<T>(path)
      .then((data) => live && setState({ data, error: '', loading: false }))
      .catch((e: Error) => live && setState({ data: null, error: e.message, loading: false }));
    return () => { live = false; };
  }, [path, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
