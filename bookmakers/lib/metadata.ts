import { getLinkPreview } from 'link-preview-js';
import type { BookmarkStats } from '@/types/bookmark';

export interface UrlMetadata {
  url: string;
  title: string;
  description: string;
  image?: string;
  source: string;
  sourceName: string;
  stats?: BookmarkStats;
  readingTime?: number;
}

function detectSource(url: string): { source: string; sourceName: string } {
  try {
    const hostname = new URL(url).hostname.replace('www.', '');

    if (hostname.includes('github.com'))
      return { source: 'github', sourceName: 'GitHub' };
    if (hostname.includes('twitter.com') || hostname.includes('x.com'))
      return { source: 'twitter', sourceName: 'Twitter' };
    if (hostname.includes('youtube.com') || hostname.includes('youtu.be'))
      return { source: 'youtube', sourceName: 'YouTube' };
    if (hostname.includes('reddit.com'))
      return { source: 'reddit', sourceName: 'Reddit' };
    if (hostname.includes('stackoverflow.com'))
      return { source: 'stackoverflow', sourceName: 'Stack Overflow' };
    if (hostname.includes('medium.com'))
      return { source: 'medium', sourceName: 'Medium' };
    if (hostname.includes('dev.to'))
      return { source: 'devto', sourceName: 'DEV' };
    if (hostname.includes('linkedin.com'))
      return { source: 'linkedin', sourceName: 'LinkedIn' };

    const parts = hostname.split('.');
    const name = parts.length > 1 ? parts[parts.length - 2] : parts[0];
    return {
      source: hostname,
      sourceName: name.charAt(0).toUpperCase() + name.slice(1),
    };
  } catch {
    return { source: 'web', sourceName: 'Web' };
  }
}

async function fetchGithubStats(
  url: string
): Promise<BookmarkStats | undefined> {
  try {
    const match = url.match(/github\.com\/([^/]+)\/([^/\?#]+)/);
    if (!match) return undefined;
    const [, owner, repo] = match;
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}`
    );
    if (!response.ok) return undefined;
    const data = await response.json();
    const formatNum = (n: number) =>
      n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
    return {
      stars: formatNum(data.stargazers_count),
      forks: formatNum(data.forks_count),
      issues: data.open_issues_count,
      contributors: undefined,
    };
  } catch {
    return undefined;
  }
}

export async function estimateReadingTime(url: string): Promise<number | undefined> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; BookmarkBot/1.0)',
        Accept: 'text/html',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!response.ok) return undefined;
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) return undefined;
    const html = await response.text();
    // Strip scripts, styles, nav, footer, header then HTML tags
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<nav[\s\S]*?<\/nav>/gi, '')
      .replace(/<footer[\s\S]*?<\/footer>/gi, '')
      .replace(/<header[\s\S]*?<\/header>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z]+;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const wordCount = text.split(/\s+/).filter((w) => w.length > 1).length;
    if (wordCount < 50) return undefined; // too short, likely not an article
    const minutes = Math.max(1, Math.round(wordCount / 200));
    return minutes;
  } catch {
    clearTimeout(timer);
    return undefined;
  }
}

export async function fetchUrlMetadata(url: string): Promise<UrlMetadata> {
  const { source, sourceName } = detectSource(url);

  try {
    const [preview, readingTime] = await Promise.all([
      getLinkPreview(url, { timeout: 5000 }),
      estimateReadingTime(url),
    ]);

    let stats: BookmarkStats | undefined;
    if (source === 'github') {
      stats = await fetchGithubStats(url);
    }

    if ('title' in preview) {
      return {
        url,
        title: preview.title || url,
        description: preview.description || '',
        image:
          preview.images?.[0] ||
          (preview as any).favicons?.[0] ||
          undefined,
        source,
        sourceName,
        stats,
        readingTime,
      };
    }

    return { url, title: url, description: '', source, sourceName, stats, readingTime };
  } catch {
    return { url, title: url, description: '', source, sourceName };
  }
}
