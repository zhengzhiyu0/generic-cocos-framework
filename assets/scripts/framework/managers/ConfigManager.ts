import { JsonAsset } from 'cc';
import type { FrameworkApp } from '../core/FrameworkApp';
import { FrameworkEvent } from '../core/FrameworkEvent';
import type { IManager } from '../core/IManager';

export interface ConfigPreloadItem {
    key: string;
    path: string;
    bundle?: string;
    required?: boolean;
}

export interface ConfigManagerOptions {
    preload?: ConfigPreloadItem[];
}

export class ConfigManager implements IManager {
    private readonly configs = new Map<string, unknown>();

    constructor(
        private readonly app: FrameworkApp,
        private readonly options: ConfigManagerOptions = {}
    ) {}

    async initialize(): Promise<void> {
        for (const item of this.options.preload ?? []) {
            await this.loadJson(item.key, item.path, item.bundle ?? 'resources', item.required ?? false);
        }
    }

    update(_dt: number): void {}

    onDestroy(): void {
        this.configs.clear();
    }

    async loadJson<T = unknown>(
        key: string,
        path: string,
        bundleName: string = 'resources',
        required: boolean = false
    ): Promise<T | null> {
        const asset = await this.app.assets?.LoadAsset<JsonAsset>(bundleName, path, JsonAsset);
        if (!asset) {
            if (required) {
                throw new Error(`[ConfigManager] Required config missing: ${bundleName}/${path}`);
            }
            return null;
        }

        this.configs.set(key, asset.json as T);
        this.app.events?.emit(FrameworkEvent.ConfigLoaded, key, asset.json);
        return asset.json as T;
    }

    set<T = unknown>(key: string, value: T): void {
        this.configs.set(key, value);
    }

    get<T = unknown>(key: string): T | null {
        return (this.configs.get(key) as T) ?? null;
    }

    has(key: string): boolean {
        return this.configs.has(key);
    }

    remove(key: string): void {
        this.configs.delete(key);
    }
}
