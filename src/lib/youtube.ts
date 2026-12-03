export type PopularYouTubeVideo = {
  id: string;
  title: string;
  channelTitle: string;
  description: string;
  publishedAt: string;
  thumbnailUrl: string;
  viewCount: number;
  likeCount: number | null;
  commentCount: number | null;
};

type YouTubeItem = {
  id?: string;
  snippet?: {
    title?: string;
    channelTitle?: string;
    description?: string;
    publishedAt?: string;
    thumbnails?: {
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
  statistics?: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
};

type YouTubeResponse = {
  items?: YouTubeItem[];
  error?: {
    message?: string;
    errors?: Array<{ reason?: string }>;
  };
};

export async function fetchMyanmarPopularVideos(apiKey: string): Promise<PopularYouTubeVideo[]> {
  const url = new URL('https://www.googleapis.com/youtube/v3/videos');
  url.searchParams.set('part', 'snippet,statistics');
  url.searchParams.set('chart', 'mostPopular');
  url.searchParams.set('regionCode', 'MM');
  url.searchParams.set('maxResults', '25');
  url.searchParams.set('key', apiKey);

  const response = await fetch(url);
  const payload = await response.json() as YouTubeResponse;

  if (!response.ok) {
    const reason = payload.error?.errors?.[0]?.reason;
    if (reason === 'videoChartNotFound') {
      throw new Error('YouTube does not currently provide a most-popular chart for the MM region. Try a keyword search on YouTube instead.');
    }
    if (reason === 'quotaExceeded') {
      throw new Error('The YouTube API quota for this Google Cloud project has been reached. Try again after the quota resets.');
    }
    if (reason === 'keyInvalid' || reason === 'badRequest') {
      throw new Error('The API key was rejected. Check that YouTube Data API v3 is enabled and that the website/API restrictions allow this request.');
    }
    throw new Error(payload.error?.message || `YouTube API request failed (${response.status}).`);
  }

  return (payload.items ?? [])
    .filter((item): item is YouTubeItem & { id: string } => Boolean(item.id))
    .map((item) => ({
      id: item.id,
      title: item.snippet?.title ?? 'Untitled video',
      channelTitle: item.snippet?.channelTitle ?? 'Unknown channel',
      description: item.snippet?.description ?? '',
      publishedAt: item.snippet?.publishedAt ?? '',
      thumbnailUrl: item.snippet?.thumbnails?.medium?.url ?? item.snippet?.thumbnails?.default?.url ?? '',
      viewCount: Number(item.statistics?.viewCount ?? 0),
      likeCount: item.statistics?.likeCount === undefined ? null : Number(item.statistics.likeCount),
      commentCount: item.statistics?.commentCount === undefined ? null : Number(item.statistics.commentCount),
    }));
}

export function formatCount(value: number | null) {
  if (value === null) return '—';
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function getSessionYouTubeKey() {
  try {
    return window.sessionStorage.getItem('trendmm.youtube.apiKey') ?? '';
  } catch {
    return '';
  }
}

export function saveSessionYouTubeKey(key: string) {
  try {
    if (key.trim()) window.sessionStorage.setItem('trendmm.youtube.apiKey', key.trim());
    else window.sessionStorage.removeItem('trendmm.youtube.apiKey');
  } catch {
    // Private browsing modes can restrict session storage; the current page can still use in-memory state.
  }
}
