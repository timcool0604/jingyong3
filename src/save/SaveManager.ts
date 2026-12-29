import type { PlayerProgress, QuestSnapshot } from '../systems/QuestManager';
import type { PlayerSnapshot } from '../systems/PlayerState';
import type { WorldSnapshot } from '../systems/WorldManager';

export interface SaveData {
  version: 1;
  dataVersion?: 1;
  scene: 'VillageScene';
  savedAt: string;
  player: {
    x: number;
    y: number;
  };
  quests: QuestSnapshot;
  playerProgress: PlayerProgress;
  playerState?: PlayerSnapshot;
  world?: WorldSnapshot;
}

const DATABASE_NAME = 'jy3-remake';
const DATABASE_VERSION = 1;
const STORE_NAME = 'saves';
const SAVE_KEY = 'autosave';
const FALLBACK_KEY = 'jy3-remake-autosave';

export class SaveManager {
  static async save(data: SaveData): Promise<void> {
    try {
      const database = await this.openDatabase();
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, 'readwrite');
        transaction.objectStore(STORE_NAME).put(data, SAVE_KEY);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB 写入失败'));
        transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB 写入中止'));
      });
    } catch (error) {
      console.warn('IndexedDB 不可用，改用 localStorage 保存。', error);
      window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(data));
    }
  }

  static async load(): Promise<SaveData | null> {
    try {
      const database = await this.openDatabase();
      const result = await new Promise<SaveData | undefined>((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, 'readonly');
        const request = transaction.objectStore(STORE_NAME).get(SAVE_KEY);
        request.onsuccess = () => resolve(request.result as SaveData | undefined);
        request.onerror = () => reject(request.error ?? new Error('IndexedDB 读取失败'));
      });
      return result ?? this.loadFallback();
    } catch (error) {
      console.warn('IndexedDB 不可用，改用 localStorage 读取。', error);
      return this.loadFallback();
    }
  }

  private static loadFallback(): SaveData | null {
    const raw = window.localStorage.getItem(FALLBACK_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SaveData;
    } catch {
      return null;
    }
  }

  private static openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('当前浏览器不支持 IndexedDB'));
        return;
      }
      const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('IndexedDB 打开失败'));
    });
  }
}





