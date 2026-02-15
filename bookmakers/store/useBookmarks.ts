import { useContext } from 'react';
import { BookmarkContext } from './BookmarkContext';

export function useBookmarks() {
  const ctx = useContext(BookmarkContext);
  return {
    bookmarks: ctx.bookmarks,
    isLoading: ctx.isLoading,
    isInitialized: ctx.isInitialized,
    addBookmark: ctx.addBookmark,
    addBookmarkFromMetadata: ctx.addBookmarkFromMetadata,
    updateBookmark: ctx.updateBookmark,
    deleteBookmark: ctx.deleteBookmark,
    togglePin: ctx.togglePin,
    searchBookmarks: ctx.searchBookmarks,
    getAllTags: ctx.getAllTags,
    refreshData: ctx.refreshData,
  };
}
