import React, { createContext, useCallback, useEffect, useState } from 'react';
import type { Bookmark, Collection } from '@/types/bookmark';
import type { UrlMetadata } from '@/lib/metadata';
import { fetchUrlMetadata, estimateReadingTime } from '@/lib/metadata';
import * as db from '@/lib/database';

interface BookmarkContextType {
  bookmarks: Bookmark[];
  collections: Collection[];
  isLoading: boolean;
  isInitialized: boolean;
  addBookmark: (url: string, collectionId?: string) => Promise<Bookmark>;
  addBookmarkFromMetadata: (
    metadata: UrlMetadata,
    collectionId?: string,
    tags?: string[],
    note?: string,
    color?: string
  ) => Promise<Bookmark>;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => Promise<void>;
  deleteBookmark: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  addCollection: (name: string) => Promise<Collection>;
  updateCollection: (id: string, name: string) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;
  searchBookmarks: (query: string) => Promise<Bookmark[]>;
  getAllTags: () => string[];
  refreshData: () => Promise<void>;
}

export const BookmarkContext = createContext<BookmarkContextType>(
  {} as BookmarkContextType
);

export function BookmarkProvider({ children }: { children: React.ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  const refreshData = useCallback(async () => {
    const [bms, cols] = await Promise.all([
      db.getAllBookmarks(),
      db.getAllCollections(),
    ]);
    setBookmarks(bms);
    setCollections(cols);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await db.initDatabase();
        await refreshData();
      } finally {
        setIsLoading(false);
        setIsInitialized(true);
      }
      // Backfill reading time for existing bookmarks (background)
      try {
        const missing = await db.getBookmarksWithoutReadingTime();
        for (const { id, url } of missing) {
          const rt = await estimateReadingTime(url);
          if (rt) {
            await db.updateReadingTime(id, rt);
          }
        }
        if (missing.length > 0) {
          await refreshData();
        }
      } catch {
        // silent — non-critical
      }
    })();
  }, [refreshData]);

  const addBookmark = useCallback(
    async (url: string, collectionId?: string) => {
      const metadata = await fetchUrlMetadata(url);
      const bookmark = await db.insertBookmark({
        url: metadata.url,
        title: metadata.title,
        description: metadata.description,
        image: metadata.image,
        source: metadata.source,
        sourceName: metadata.sourceName,
        stats: metadata.stats,
        tags: [],
        isPinned: false,
        collectionId,
        readingTime: metadata.readingTime,
      });
      await refreshData();
      return bookmark;
    },
    [refreshData]
  );

  const addBookmarkFromMetadata = useCallback(
    async (
      metadata: UrlMetadata,
      collectionId?: string,
      tags?: string[],
      note?: string,
      color?: string
    ) => {
      const bookmark = await db.insertBookmark({
        url: metadata.url,
        title: metadata.title,
        description: metadata.description,
        image: metadata.image,
        source: metadata.source,
        sourceName: metadata.sourceName,
        stats: metadata.stats,
        tags: tags || [],
        isPinned: false,
        collectionId,
        note,
        color,
        readingTime: metadata.readingTime,
      });
      await refreshData();
      return bookmark;
    },
    [refreshData]
  );

  const updateBookmarkAction = useCallback(
    async (id: string, updates: Partial<Bookmark>) => {
      await db.updateBookmark(id, updates);
      await refreshData();
    },
    [refreshData]
  );

  const deleteBookmarkAction = useCallback(
    async (id: string) => {
      await db.deleteBookmarkDb(id);
      await refreshData();
    },
    [refreshData]
  );

  const togglePin = useCallback(
    async (id: string) => {
      const bm = bookmarks.find((b) => b.id === id);
      if (!bm) return;
      await db.updateBookmark(id, { isPinned: !bm.isPinned });
      await refreshData();
    },
    [bookmarks, refreshData]
  );

  const addCollectionAction = useCallback(
    async (name: string) => {
      const col = await db.insertCollection(name);
      await refreshData();
      return col;
    },
    [refreshData]
  );

  const updateCollectionAction = useCallback(
    async (id: string, name: string) => {
      await db.updateCollectionDb(id, name);
      await refreshData();
    },
    [refreshData]
  );

  const deleteCollectionAction = useCallback(
    async (id: string) => {
      await db.deleteCollectionDb(id);
      await refreshData();
    },
    [refreshData]
  );

  const searchBookmarksAction = useCallback(async (query: string) => {
    if (!query.trim()) return [];
    return db.searchBookmarks(query);
  }, []);

  const getAllTags = useCallback(() => {
    const tagSet = new Set<string>();
    bookmarks.forEach((b) => b.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [bookmarks]);

  return (
    <BookmarkContext.Provider
      value={{
        bookmarks,
        collections,
        isLoading,
        isInitialized,
        addBookmark,
        addBookmarkFromMetadata,
        updateBookmark: updateBookmarkAction,
        deleteBookmark: deleteBookmarkAction,
        togglePin,
        addCollection: addCollectionAction,
        updateCollection: updateCollectionAction,
        deleteCollection: deleteCollectionAction,
        searchBookmarks: searchBookmarksAction,
        getAllTags,
        refreshData,
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}
