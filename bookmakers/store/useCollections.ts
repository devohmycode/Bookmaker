import { useContext } from 'react';
import { BookmarkContext } from './BookmarkContext';

export function useCollections() {
  const ctx = useContext(BookmarkContext);
  return {
    collections: ctx.collections,
    isLoading: ctx.isLoading,
    addCollection: ctx.addCollection,
    updateCollection: ctx.updateCollection,
    deleteCollection: ctx.deleteCollection,
  };
}
