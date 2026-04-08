import { sys } from 'cc';
import type { IManager } from '../core/IManager';

export class BaseDataStore {
    InitData(): void {}

    serialize(): string {
        return JSON.stringify(this);
    }

    deserialize(data: string): void {
        Object.assign(this, JSON.parse(data));
    }
}

interface DataStoreInfo {
    ctor: new () => BaseDataStore;
    instance: BaseDataStore | null;
}

export interface DataManagerOptions {
    storageKeyPrefix?: string;
}

const dataStoreRegistry: Array<{ key: string; ctor: new () => BaseDataStore }> = [];

export function RegisterDataStore(key: string) {
    return function <T extends new () => BaseDataStore>(constructor: T): T {
        dataStoreRegistry.push({ key, ctor: constructor });
        return constructor;
    };
}

export class DataManager implements IManager {
    private readonly dataStores = new Map<string, DataStoreInfo>();
    private readonly storageKeyPrefix: string;

    constructor(options: DataManagerOptions = {}) {
        this.storageKeyPrefix = options.storageKeyPrefix ?? 'FRAMEWORK_DATA_';
    }

    initialize(): void {
        for (const { key, ctor } of dataStoreRegistry) {
            if (!this.dataStores.has(key)) {
                this.dataStores.set(key, { ctor, instance: null });
            }
        }

        this.loadAll();
    }

    update(_dt: number): void {}

    onDestroy(): void {
        this.dataStores.clear();
    }

    getStore<T extends BaseDataStore>(key: string): T {
        const info = this.dataStores.get(key);
        if (!info) {
            throw new Error(`DataStore "${key}" is not registered.`);
        }

        if (!info.instance) {
            info.instance = new info.ctor();
            info.instance.InitData();
        }

        return info.instance as T;
    }

    loadAll(): void {
        for (const [key, info] of this.dataStores) {
            if (!info.instance) {
                info.instance = new info.ctor();
                info.instance.InitData();
            }

            const savedData = this.getStorageData(this.storageKeyPrefix + key);
            if (savedData) {
                try {
                    info.instance.deserialize(savedData);
                } catch (error) {
                    console.error(`[DataManager] Failed to deserialize store "${key}"`, error);
                }
            }
        }
    }

    saveAll(): void {
        for (const [key, info] of this.dataStores) {
            if (!info.instance) {
                continue;
            }

            this.setStorageData(this.storageKeyPrefix + key, info.instance.serialize());
        }
    }

    clearAll(): void {
        for (const key of this.dataStores.keys()) {
            this.removeStorageData(this.storageKeyPrefix + key);
        }
    }

    private setStorageData(key: string, value: string): void {
        sys.localStorage.setItem(key, value);
    }

    private getStorageData(key: string): string | null {
        return sys.localStorage.getItem(key);
    }

    private removeStorageData(key: string): void {
        sys.localStorage.removeItem(key);
    }
}
