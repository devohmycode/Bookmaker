import type { Bookmark, Collection } from '@/types/bookmark';

export const BOOKMARKS: Bookmark[] = [
  {
    id: '1',
    url: 'https://github.com/musistudio/claude-code-router',
    title: 'GitHub - musistudio/claude-code-router: Use Claude Code as the foundation for coding infrastructure, allowing you to decide how to interact with the model while enjoying updates from Anthropic.',
    description: 'Use Claude Code as the foundation for coding infrastructure, allowing you to decide how to interact with the model while enjoying updates from Anthropic. - musistudio/claude-code-router',
    image: 'https://repository-images.githubusercontent.com/musistudio/claude-code-router',
    source: 'github',
    sourceName: 'GitHub',
    tags: ['claude', 'github'],
    stats: {
      contributors: 22,
      issues: 466,
      stars: '18k',
      forks: '1k',
    },
    createdAt: '2026-02-13T12:00:00Z',
    collectionId: 'github',
    isPinned: false,
  },
];

export const COLLECTIONS: Collection[] = [
  {
    id: 'github',
    name: 'GitHub',
    bookmarkIds: ['1'],
  },
];
