import { set, get, del } from 'idb-keyval';

export const blobStorage = {
    save: async (id: string, blob: Blob) => {
        try {
            await set(id, blob);
        } catch (error) {
            console.error('Failed to save blob to IndexedDB:', error);
        }
    },

    load: async (id: string): Promise<Blob | undefined> => {
        try {
            return await get(id);
        } catch (error) {
            console.error('Failed to load blob from IndexedDB:', error);
            return undefined;
        }
    },

    remove: async (id: string) => {
        try {
            await del(id);
        } catch (error) {
            console.error('Failed to delete blob from IndexedDB:', error);
        }
    }
};
