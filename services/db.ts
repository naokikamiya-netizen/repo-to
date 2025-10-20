const DB_NAME = 'GaitAnalysisDB';
const STORE_NAME = 'videos';
const DB_VERSION = 4; // Upped the version again for a final reset with the new logic.

let dbPromise: Promise<IDBDatabase> | null = null;

function getDb(): Promise<IDBDatabase> {
    if (!dbPromise) {
        dbPromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => {
                console.error('IndexedDB error:', request.error);
                reject('Error opening IndexedDB');
            };

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;
                // If the store already exists, remove it and create a new one.
                // This ensures a clean schema, correcting any previous issues.
                // NOTE: This will clear any previously stored videos.
                if (db.objectStoreNames.contains(STORE_NAME)) {
                    db.deleteObjectStore(STORE_NAME);
                }
                // Create a new object store without a keyPath, using out-of-line auto-incrementing keys.
                db.createObjectStore(STORE_NAME, { autoIncrement: true });
            };
        });
    }
    return dbPromise;
}

export async function addVideo(videoFile: File): Promise<IDBValidKey> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.add(videoFile);

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            console.error('Error adding video to IndexedDB:', request.error);
            reject('Failed to save video');
        };
    });
}

export async function getVideo(key: IDBValidKey): Promise<File | null> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(key);

        request.onsuccess = () => {
            resolve(request.result || null);
        };

        request.onerror = () => {
            console.error('Error getting video from IndexedDB:', request.error);
            reject('Failed to retrieve video');
        };
    });
}

export async function deleteVideo(key: IDBValidKey): Promise<void> {
    if (key === null || key === undefined) {
        console.warn('Attempted to delete video with invalid key:', key);
        return;
    }

    const db = await getDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        store.delete(key);

        transaction.oncomplete = () => {
            resolve();
        };

        transaction.onerror = () => {
            console.error('Error deleting video from IndexedDB:', transaction.error);
            reject('Failed to delete video');
        };
        
        transaction.onabort = () => {
            console.error('Delete transaction aborted:', transaction.error);
            reject('Transaction to delete video was aborted');
        };
    });
}

export async function clearVideos(): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.clear();

        request.onsuccess = () => {
            resolve();
        };

        request.onerror = () => {
            console.error('Error clearing videos from IndexedDB:', request.error);
            reject('Failed to clear videos');
        };
    });
}