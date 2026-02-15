import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import * as db from '@/lib/database';

export interface BookmarkDisplaySettings {
  showThumbnail: boolean;
  limitThumbnailHeight: boolean;
  showTags: boolean;
  maxTags: number;
  showCreatedAt: boolean;
  showTitle: boolean;
  titleMaxLines: number;
  showSubtitle: boolean;
  subtitleMaxLines: number;
  showSiteName: boolean;
  showTimeIcons: boolean;
  showPinIcon: boolean;
  showNote: boolean;
  noteMaxLines: number;
  showReadingTime: boolean;
}

export const DEFAULT_DISPLAY: BookmarkDisplaySettings = {
  showThumbnail: true,
  limitThumbnailHeight: true,
  showTags: true,
  maxTags: 4,
  showCreatedAt: true,
  showTitle: true,
  titleMaxLines: 2,
  showSubtitle: true,
  subtitleMaxLines: 2,
  showSiteName: true,
  showTimeIcons: true,
  showPinIcon: true,
  showNote: true,
  noteMaxLines: 3,
  showReadingTime: true,
};

interface BookmarkDisplayContextValue {
  settings: BookmarkDisplaySettings;
  update: <K extends keyof BookmarkDisplaySettings>(key: K, value: BookmarkDisplaySettings[K]) => Promise<void>;
  reset: () => Promise<void>;
  isLoading: boolean;
}

const Ctx = createContext<BookmarkDisplayContextValue>({
  settings: DEFAULT_DISPLAY,
  update: async () => {},
  reset: async () => {},
  isLoading: true,
});

const DB_KEY = 'bookmarkDisplay';

export function BookmarkDisplayProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<BookmarkDisplaySettings>(DEFAULT_DISPLAY);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const raw = await db.getSetting(DB_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          setSettings({ ...DEFAULT_DISPLAY, ...parsed });
        } catch {}
      }
      setIsLoading(false);
    })();
  }, []);

  const persist = useCallback(async (next: BookmarkDisplaySettings) => {
    await db.setSetting(DB_KEY, JSON.stringify(next));
  }, []);

  const update = useCallback(async <K extends keyof BookmarkDisplaySettings>(
    key: K,
    value: BookmarkDisplaySettings[K],
  ) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      persist(next);
      return next;
    });
  }, [persist]);

  const reset = useCallback(async () => {
    setSettings(DEFAULT_DISPLAY);
    await persist(DEFAULT_DISPLAY);
  }, [persist]);

  const value = useMemo(() => ({ settings, update, reset, isLoading }), [settings, update, reset, isLoading]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBookmarkDisplay() {
  return useContext(Ctx);
}
