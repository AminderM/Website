import { useEffect, useState } from 'react';

// Shapes of the files written by scripts/build-blog.js into /blog-data/.
export interface ArticleSummary {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated: string | null;
  author: string;
  image: string | null;
  imageAlt: string | null;
  tags: string[];
  readingMinutes: number;
}
export interface Article extends ArticleSummary {
  html: string;
}

type State<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'missing' } | { status: 'error' };

export function useBlogJson<T>(url: string): State<T> {
  const [state, setState] = useState<State<T>>({ status: 'loading' });
  useEffect(() => {
    let alive = true;
    setState({ status: 'loading' });
    fetch(url, { headers: { Accept: 'application/json' } })
      .then(async r => {
        const type = r.headers.get('content-type') || '';
        if (r.status === 404 || !type.includes('json')) return alive && setState({ status: 'missing' });
        if (!r.ok) throw new Error(String(r.status));
        const data = (await r.json()) as T;
        if (alive) setState({ status: 'ready', data });
      })
      .catch(() => alive && setState({ status: 'error' }));
    return () => { alive = false; };
  }, [url]);
  return state;
}

/** "1 December 2026" — dates are calendar days, so format in UTC. */
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-CA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
