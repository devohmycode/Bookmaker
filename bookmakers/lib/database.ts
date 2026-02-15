import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import type { Bookmark, Collection } from '@/types/bookmark';
import { BOOKMARKS, COLLECTIONS } from '@/data/mock';

let db: SQLite.SQLiteDatabase;
let dbReadyResolve: () => void;
const dbReady = new Promise<void>((r) => { dbReadyResolve = r; });

export async function initDatabase(): Promise<void> {
  db = await SQLite.openDatabaseAsync('bookmakers.db');

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS collections (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      image TEXT,
      source TEXT DEFAULT '',
      sourceName TEXT DEFAULT '',
      tags TEXT DEFAULT '[]',
      stats TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT,
      collectionId TEXT,
      isPinned INTEGER DEFAULT 0,
      note TEXT,
      color TEXT,
      FOREIGN KEY (collectionId) REFERENCES collections(id) ON DELETE SET NULL
    );
  `);

  // Migration: add color column if missing
  try {
    await db.execAsync('ALTER TABLE bookmarks ADD COLUMN color TEXT');
  } catch {
    // column already exists
  }

  // Migration: add readingTime column if missing
  try {
    await db.execAsync('ALTER TABLE bookmarks ADD COLUMN readingTime INTEGER');
  } catch {
    // column already exists
  }

  // Seed mock data if table is empty
  const count = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM bookmarks'
  );
  if (count && count.count === 0) {
    for (const col of COLLECTIONS) {
      await db.runAsync(
        'INSERT INTO collections (id, name, createdAt) VALUES (?, ?, ?)',
        col.id,
        col.name,
        new Date().toISOString()
      );
    }
    for (const bm of BOOKMARKS) {
      await db.runAsync(
        'INSERT INTO bookmarks (id, url, title, description, image, source, sourceName, tags, stats, createdAt, collectionId, isPinned, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        bm.id,
        bm.url,
        bm.title,
        bm.description,
        bm.image ?? null,
        bm.source,
        bm.sourceName,
        JSON.stringify(bm.tags),
        bm.stats ? JSON.stringify(bm.stats) : null,
        bm.createdAt,
        bm.collectionId ?? null,
        bm.isPinned ? 1 : 0,
        bm.note ?? null
      );
    }
  }

  dbReadyResolve();
}

function rowToBookmark(row: any): Bookmark {
  return {
    id: row.id,
    url: row.url,
    title: row.title,
    description: row.description || '',
    image: row.image || undefined,
    source: row.source || '',
    sourceName: row.sourceName || '',
    tags: row.tags ? JSON.parse(row.tags) : [],
    stats: row.stats ? JSON.parse(row.stats) : undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt || undefined,
    collectionId: row.collectionId || undefined,
    isPinned: !!row.isPinned,
    note: row.note || undefined,
    color: row.color || undefined,
    readingTime: row.readingTime || undefined,
  };
}

function rowToCollection(row: any): Collection {
  return {
    id: row.id,
    name: row.name,
    bookmarkIds: [],
  };
}

// Bookmarks CRUD

export async function insertBookmark(
  bookmark: Omit<Bookmark, 'id' | 'createdAt'>
): Promise<Bookmark> {
  const id = Crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO bookmarks (id, url, title, description, image, source, sourceName, tags, stats, createdAt, updatedAt, collectionId, isPinned, note, color, readingTime) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    id,
    bookmark.url,
    bookmark.title,
    bookmark.description,
    bookmark.image ?? null,
    bookmark.source,
    bookmark.sourceName,
    JSON.stringify(bookmark.tags || []),
    bookmark.stats ? JSON.stringify(bookmark.stats) : null,
    createdAt,
    null,
    bookmark.collectionId ?? null,
    bookmark.isPinned ? 1 : 0,
    bookmark.note ?? null,
    bookmark.color ?? null,
    bookmark.readingTime ?? null
  );
  return { ...bookmark, id, createdAt, tags: bookmark.tags || [] };
}

export async function updateBookmark(
  id: string,
  updates: Partial<Bookmark>
): Promise<void> {
  const fields: string[] = [];
  const values: any[] = [];

  if (updates.title !== undefined) {
    fields.push('title = ?');
    values.push(updates.title);
  }
  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description);
  }
  if (updates.image !== undefined) {
    fields.push('image = ?');
    values.push(updates.image);
  }
  if (updates.tags !== undefined) {
    fields.push('tags = ?');
    values.push(JSON.stringify(updates.tags));
  }
  if (updates.stats !== undefined) {
    fields.push('stats = ?');
    values.push(JSON.stringify(updates.stats));
  }
  if (updates.collectionId !== undefined) {
    fields.push('collectionId = ?');
    values.push(updates.collectionId || null);
  }
  if (updates.isPinned !== undefined) {
    fields.push('isPinned = ?');
    values.push(updates.isPinned ? 1 : 0);
  }
  if (updates.note !== undefined) {
    fields.push('note = ?');
    values.push(updates.note);
  }
  if ('color' in updates) {
    fields.push('color = ?');
    values.push(updates.color || null);
  }

  if (fields.length === 0) return;

  fields.push('updatedAt = ?');
  values.push(new Date().toISOString());
  values.push(id);

  await db.runAsync(
    `UPDATE bookmarks SET ${fields.join(', ')} WHERE id = ?`,
    ...values
  );
}

export async function deleteBookmarkDb(id: string): Promise<void> {
  await db.runAsync('DELETE FROM bookmarks WHERE id = ?', id);
}

export async function getAllBookmarks(): Promise<Bookmark[]> {
  const rows = await db.getAllAsync(
    'SELECT * FROM bookmarks ORDER BY isPinned DESC, createdAt DESC'
  );
  return rows.map(rowToBookmark);
}

export async function getBookmarksByCollection(
  collectionId: string
): Promise<Bookmark[]> {
  const rows = await db.getAllAsync(
    'SELECT * FROM bookmarks WHERE collectionId = ? ORDER BY isPinned DESC, createdAt DESC',
    collectionId
  );
  return rows.map(rowToBookmark);
}

export async function getUncategorizedBookmarks(): Promise<Bookmark[]> {
  const rows = await db.getAllAsync(
    'SELECT * FROM bookmarks WHERE collectionId IS NULL ORDER BY isPinned DESC, createdAt DESC'
  );
  return rows.map(rowToBookmark);
}

export async function searchBookmarks(query: string): Promise<Bookmark[]> {
  const like = `%${query}%`;
  const rows = await db.getAllAsync(
    'SELECT * FROM bookmarks WHERE title LIKE ? OR description LIKE ? OR url LIKE ? OR tags LIKE ? ORDER BY isPinned DESC, createdAt DESC',
    like,
    like,
    like,
    like
  );
  return rows.map(rowToBookmark);
}

export async function getBookmarksWithoutReadingTime(): Promise<{ id: string; url: string }[]> {
  return db.getAllAsync<{ id: string; url: string }>(
    'SELECT id, url FROM bookmarks WHERE readingTime IS NULL'
  );
}

export async function updateReadingTime(id: string, readingTime: number): Promise<void> {
  await db.runAsync('UPDATE bookmarks SET readingTime = ? WHERE id = ?', readingTime, id);
}

// Collections CRUD

export async function insertCollection(name: string): Promise<Collection> {
  const id = Crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO collections (id, name, createdAt) VALUES (?, ?, ?)',
    id,
    name,
    createdAt
  );
  return { id, name, bookmarkIds: [] };
}

export async function updateCollectionDb(
  id: string,
  name: string
): Promise<void> {
  await db.runAsync('UPDATE collections SET name = ? WHERE id = ?', name, id);
}

export async function deleteCollectionDb(id: string): Promise<void> {
  await db.runAsync(
    'UPDATE bookmarks SET collectionId = NULL WHERE collectionId = ?',
    id
  );
  await db.runAsync('DELETE FROM collections WHERE id = ?', id);
}

// Settings

export async function getSetting(key: string): Promise<string | null> {
  await dbReady;
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    key
  );
  return row ? row.value : null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await dbReady;
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    key,
    value
  );
}

export async function getAllCollections(): Promise<Collection[]> {
  const cols = await db.getAllAsync<any>(
    'SELECT * FROM collections ORDER BY createdAt DESC'
  );
  const collections: Collection[] = [];
  for (const row of cols) {
    const col = rowToCollection(row);
    const bookmarks = await db.getAllAsync<any>(
      'SELECT id FROM bookmarks WHERE collectionId = ?',
      col.id
    );
    col.bookmarkIds = bookmarks.map((b: any) => b.id);
    collections.push(col);
  }
  return collections;
}
