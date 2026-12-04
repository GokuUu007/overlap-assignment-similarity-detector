import type { AssignmentDataset, RawSubmissionInput } from '../../types/similarity';

export interface SavedComparison {
  id: string;
  userId: string;
  dataset: AssignmentDataset;
  reviewThreshold: number;
  minWordThreshold: number;
  boilerplateEnabled: boolean;
  boilerplateText: string;
  reviewedPairIds: string[];
}

const DATABASE_NAME = 'overlap-local-data';
const DATABASE_VERSION = 1;
const STORE_NAME = 'saved-comparisons';
const USER_INDEX = 'userId';

let databasePromise: Promise<IDBDatabase> | null = null;

export function appendSubmissionsToDataset(
  dataset: AssignmentDataset,
  submissions: RawSubmissionInput[]
): AssignmentDataset {
  return {
    ...dataset,
    submissions: [...dataset.submissions, ...submissions],
  };
}

function openDatabase(): Promise<IDBDatabase> {
  if (!('indexedDB' in window)) {
    return Promise.reject(new Error('This browser does not support saving comparisons on this device.'));
  }

  if (!databasePromise) {
    const opening = new Promise<IDBDatabase>((resolve, reject) => {
      const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex(USER_INDEX, 'userId', { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Could not open local comparison storage.'));
      request.onblocked = () => reject(new Error('Local comparison storage is blocked by another browser tab.'));
    });
    const pending = opening.catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
    databasePromise = pending;
    return pending;
  }

  return databasePromise;
}

function runTransaction<T>(
  mode: IDBTransactionMode,
  requestForStore: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDatabase().then(
    (database) =>
      new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, mode);
        const request = requestForStore(transaction.objectStore(STORE_NAME));

        transaction.oncomplete = () => resolve(request.result);
        transaction.onerror = () =>
          reject(transaction.error ?? new Error('Could not access local comparison storage.'));
        transaction.onabort = () =>
          reject(transaction.error ?? new Error('Local comparison storage transaction was aborted.'));
      })
  );
}

export async function loadSavedComparisons(userId: string): Promise<SavedComparison[]> {
  return runTransaction('readonly', (store) =>
    store.index(USER_INDEX).getAll(userId) as IDBRequest<SavedComparison[]>
  );
}

export async function saveComparison(comparison: SavedComparison): Promise<void> {
  await runTransaction('readwrite', (store) => store.put(comparison));
}
