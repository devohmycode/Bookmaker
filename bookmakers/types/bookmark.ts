export interface BookmarkStats {
  contributors?: number;
  issues?: number;
  stars?: string;
  forks?: string;
}

export interface Bookmark {
  id: string;
  url: string;
  title: string;
  description: string;
  image?: string;
  source: string;
  sourceName: string;
  tags: string[];
  stats?: BookmarkStats;
  createdAt: string;
  updatedAt?: string;
  collectionId?: string;
  isPinned: boolean;
  note?: string;
  color?: string;
  readingTime?: number;
}

export const BOOKMARK_COLORS = [
  '#5BC0EB', // default blue
  '#2BBAA0', // teal
  '#3B82F6', // blue
  '#8B5CF6', // purple
  '#F43F5E', // rose
  '#F59E0B', // amber
  '#22C55E', // green
  '#EC4899', // pink
  '#6366F1', // indigo
  '#EF4444', // red
  '#14B8A6', // cyan
  '#A855F7', // violet
];

export interface Collection {
  id: string;
  name: string;
  bookmarkIds: string[];
}
