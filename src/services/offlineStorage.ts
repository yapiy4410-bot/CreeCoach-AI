import { StoredCV, CoverLetter, OfflineStorageStats } from '../types';

const DB_NAME = 'CareerCoachIA_DB';
const DB_VERSION = 2;

export class OfflineStorageService {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDB(): Promise<IDBDatabase> {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return Promise.reject(new Error('IndexedDB non supporté par cet environnement'));
    }

    if (!this.dbPromise) {
      this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
          const db = (event.target as IDBOpenDBRequest).result;

          // Store for CVs & CV Analyses
          if (!db.objectStoreNames.contains('cv_analyses')) {
            const cvStore = db.createObjectStore('cv_analyses', { keyPath: 'id' });
            cvStore.createIndex('createdAt', 'createdAt', { unique: false });
            cvStore.createIndex('userId', 'userId', { unique: false });
          }

          // Store for Cover Letters
          if (!db.objectStoreNames.contains('cover_letters')) {
            const clStore = db.createObjectStore('cover_letters', { keyPath: 'id' });
            clStore.createIndex('createdAt', 'createdAt', { unique: false });
            clStore.createIndex('jobTitle', 'jobTitle', { unique: false });
          }

          // Store for Offline Action Queue (e.g. pending syncs)
          if (!db.objectStoreNames.contains('sync_queue')) {
            db.createObjectStore('sync_queue', { keyPath: 'id', autoIncrement: true });
          }

          // Delete legacy music_tracks store if present from earlier versions
          if (db.objectStoreNames.contains('music_tracks')) {
            try {
              db.deleteObjectStore('music_tracks');
            } catch (e) {
              console.warn('[IndexedDB] Cleaned legacy music store');
            }
          }
        };

        request.onsuccess = () => {
          resolve(request.result);
        };

        request.onerror = () => {
          console.error('[IndexedDB] Erreur lors de l\'ouverture de la base:', request.error);
          reject(request.error);
        };
      });
    }

    return this.dbPromise;
  }

  // ==========================================
  // HELPER: EXACT BYTE SIZE CALCULATION
  // ==========================================
  calculateExactBytes(item: any): number {
    try {
      if (item === undefined || item === null) return 0;
      if (typeof item === 'string') {
        return new TextEncoder().encode(item).length;
      }
      return new TextEncoder().encode(JSON.stringify(item)).length;
    } catch {
      return 0;
    }
  }

  // ==========================================
  // CV & ANALYSES STORAGE
  // ==========================================
  async saveCVOffline(cv: StoredCV): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction('cv_analyses', 'readwrite');
        const store = tx.objectStore('cv_analyses');
        const req = store.put(cv);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.warn('[IndexedDB Fallback] Sauvegarde dans localStorage:', e);
      try {
        const existing = this.getLocalFallback<StoredCV[]>('careercoach_offline_cvs') || [];
        const filtered = existing.filter(c => c.id !== cv.id);
        localStorage.setItem('careercoach_offline_cvs', JSON.stringify([cv, ...filtered]));
      } catch (err) {
        console.error('Échec sauvegarde local storage', err);
      }
    }
  }

  async getAllCVsOffline(): Promise<StoredCV[]> {
    try {
      const db = await this.getDB();
      return new Promise<StoredCV[]>((resolve, reject) => {
        const tx = db.transaction('cv_analyses', 'readonly');
        const store = tx.objectStore('cv_analyses');
        const req = store.getAll();
        req.onsuccess = () => {
          const list = (req.result as StoredCV[]) || [];
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      return this.getLocalFallback<StoredCV[]>('careercoach_offline_cvs') || [];
    }
  }

  async deleteCVOffline(id: string): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction('cv_analyses', 'readwrite');
        const store = tx.objectStore('cv_analyses');
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      const existing = this.getLocalFallback<StoredCV[]>('careercoach_offline_cvs') || [];
      localStorage.setItem('careercoach_offline_cvs', JSON.stringify(existing.filter(c => c.id !== id)));
    }
  }

  // ==========================================
  // COVER LETTERS STORAGE
  // ==========================================
  async saveCoverLetterOffline(letter: CoverLetter): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction('cover_letters', 'readwrite');
        const store = tx.objectStore('cover_letters');
        const req = store.put(letter);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      try {
        const existing = this.getLocalFallback<CoverLetter[]>('careercoach_offline_cover_letters') || [];
        const filtered = existing.filter(l => l.id !== letter.id);
        localStorage.setItem('careercoach_offline_cover_letters', JSON.stringify([letter, ...filtered]));
      } catch (err) {
        console.error('Échec sauvegarde lettre de motivation hors-ligne', err);
      }
    }
  }

  async getAllCoverLettersOffline(): Promise<CoverLetter[]> {
    try {
      const db = await this.getDB();
      return new Promise<CoverLetter[]>((resolve, reject) => {
        const tx = db.transaction('cover_letters', 'readonly');
        const store = tx.objectStore('cover_letters');
        const req = store.getAll();
        req.onsuccess = () => {
          const list = (req.result as CoverLetter[]) || [];
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      return this.getLocalFallback<CoverLetter[]>('careercoach_offline_cover_letters') || [];
    }
  }

  async deleteCoverLetterOffline(id: string): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction('cover_letters', 'readwrite');
        const store = tx.objectStore('cover_letters');
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      const existing = this.getLocalFallback<CoverLetter[]>('careercoach_offline_cover_letters') || [];
      localStorage.setItem('careercoach_offline_cover_letters', JSON.stringify(existing.filter(l => l.id !== id)));
    }
  }

  // ==========================================
  // EXACT STATS & STORAGE MEASUREMENT
  // ==========================================
  async getOfflineStats(): Promise<OfflineStorageStats> {
    const isIndexedDbSupported = typeof window !== 'undefined' && !!window.indexedDB;
    let cvs: StoredCV[] = [];
    let letters: CoverLetter[] = [];

    try {
      cvs = await this.getAllCVsOffline();
      letters = await this.getAllCoverLettersOffline();
    } catch (e) {
      console.warn('[IndexedDB] Erreur lecture données pour calcul espace', e);
    }

    // 1. Calculate EXACT bytes used by CVs
    let cvsBytes = 0;
    for (const cv of cvs) {
      cvsBytes += this.calculateExactBytes(cv);
    }

    // 2. Calculate EXACT bytes used by Cover Letters
    let lettersBytes = 0;
    for (const lettr of letters) {
      lettersBytes += this.calculateExactBytes(lettr);
    }

    // 3. Calculate EXACT bytes used by local storage app keys
    let localConfigBytes = 0;
    if (typeof localStorage !== 'undefined') {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith('careercoach_') || key.startsWith('app_'))) {
            const val = localStorage.getItem(key) || '';
            localConfigBytes += this.calculateExactBytes(key) + this.calculateExactBytes(val);
          }
        }
      } catch (e) {
        console.warn('Erreur calcul localStorage bytes', e);
      }
    }

    const exactIndexedDBBytes = cvsBytes + lettersBytes;
    const exactLocalStorageBytes = localConfigBytes;
    const totalExactBytes = exactIndexedDBBytes + exactLocalStorageBytes;

    let quotaBytes: number | undefined;
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        quotaBytes = estimate.quota;
      } catch (e) {
        // non-blocking
      }
    }

    return {
      cvAnalysesCount: cvs.length,
      coverLettersCount: letters.length,
      exactIndexedDBBytes,
      exactLocalStorageBytes,
      totalExactBytes,
      totalEstimatedBytes: totalExactBytes,
      quotaBytes,
      isIndexedDbSupported,
      lastSyncedAt: new Date().toISOString(),
      itemsBreakdown: {
        cvsBytes,
        lettersBytes,
        localConfigBytes,
      },
    };
  }

  // ==========================================
  // EXPORT & IMPORT BACKUPS
  // ==========================================
  async exportOfflineBackup(): Promise<string> {
    const cvs = await this.getAllCVsOffline();
    const coverLetters = await this.getAllCoverLettersOffline();

    const data = {
      app: 'CareerCoach IA',
      exportedAt: new Date().toISOString(),
      version: '2.0.0',
      cvs,
      coverLetters,
    };

    return JSON.stringify(data, null, 2);
  }

  async importOfflineBackup(jsonData: string): Promise<{ success: boolean; importedCount: number }> {
    try {
      const parsed = JSON.parse(jsonData);
      let count = 0;

      if (Array.isArray(parsed.cvs)) {
        for (const cv of parsed.cvs) {
          await this.saveCVOffline(cv);
          count++;
        }
      }

      if (Array.isArray(parsed.coverLetters)) {
        for (const cl of parsed.coverLetters) {
          await this.saveCoverLetterOffline(cl);
          count++;
        }
      }

      return { success: true, importedCount: count };
    } catch (e) {
      console.error('Erreur importation données hors-ligne:', e);
      throw new Error('Format de fichier JSON de sauvegarde invalide.');
    }
  }

  async clearAllOfflineStorage(): Promise<void> {
    try {
      const db = await this.getDB();
      const stores = ['cv_analyses', 'cover_letters', 'sync_queue'];
      for (const s of stores) {
        if (db.objectStoreNames.contains(s)) {
          const tx = db.transaction(s, 'readwrite');
          tx.objectStore(s).clear();
        }
      }
      localStorage.removeItem('careercoach_offline_cvs');
      localStorage.removeItem('careercoach_offline_cover_letters');
      localStorage.removeItem('careercoach_offline_summary');
    } catch (e) {
      console.warn('Erreur vidage IndexedDB', e);
    }
  }

  private getLocalFallback<T>(key: string): T | null {
    try {
      const str = localStorage.getItem(key);
      return str ? JSON.parse(str) : null;
    } catch {
      return null;
    }
  }
}

export const offlineStorage = new OfflineStorageService();

