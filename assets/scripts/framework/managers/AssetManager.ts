import { assetManager, Asset, AssetManager as CocosAssetManager, director, instantiate, Node, Prefab } from 'cc';
import type { IManager } from '../core/IManager';

export interface AssetManagerOptions {
    preloadBundles?: string[];
    maxRetries?: number;
    retryDelayMs?: number;
}

export class AssetManager implements IManager {
    private readonly bundles = new Map<string, CocosAssetManager.Bundle>();
    private readonly assetsCache = new Map<string, Asset>();

    constructor(private readonly options: AssetManagerOptions = {}) {}

    async initialize(): Promise<void> {
        for (const bundleName of this.options.preloadBundles ?? []) {
            await this.loadBundle(bundleName);
        }
    }

    update(_dt: number): void {}

    onDestroy(): void {
        this.assetsCache.clear();
        this.bundles.clear();
    }

    async loadBundle(bundleName: string): Promise<CocosAssetManager.Bundle> {
        const cached = this.bundles.get(bundleName);
        if (cached) {
            return cached;
        }

        return new Promise((resolve, reject) => {
            assetManager.loadBundle(bundleName, (error, bundle) => {
                if (error || !bundle) {
                    reject(error ?? new Error(`Failed to load bundle "${bundleName}"`));
                    return;
                }

                this.bundles.set(bundleName, bundle);
                resolve(bundle);
            });
        });
    }

    async LoadBundle(bundleName: string): Promise<CocosAssetManager.Bundle> {
        return this.loadBundle(bundleName);
    }

    getBundle(bundleName: string): CocosAssetManager.Bundle | null {
        return this.bundles.get(bundleName) ?? null;
    }

    async LoadAsset<T extends Asset>(
        bundleName: string,
        assetPath: string,
        type?: any,
        maxRetries: number = this.options.maxRetries ?? 3
    ): Promise<T | null> {
        const cacheKey = `${bundleName}:${assetPath}`;
        const cached = this.assetsCache.get(cacheKey);
        if (cached) {
            return cached as T;
        }

        const bundle = await this.loadBundle(bundleName);
        let lastError: unknown = null;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const asset = await new Promise<T>((resolve, reject) => {
                    bundle.load(assetPath, type, (error, loadedAsset) => {
                        if (error || !loadedAsset) {
                            reject(error ?? new Error(`Asset "${assetPath}" not found`));
                            return;
                        }

                        resolve(loadedAsset as T);
                    });
                });

                this.assetsCache.set(cacheKey, asset);
                return asset;
            } catch (error) {
                lastError = error;
                if (attempt < maxRetries) {
                    await this.delay((this.options.retryDelayMs ?? 300) * attempt);
                }
            }
        }

        console.error(`[AssetManager] LoadAsset failed: ${bundleName}/${assetPath}`, lastError);
        return null;
    }

    async loadPrefab(bundleName: string, prefabPath: string): Promise<Prefab | null> {
        return this.LoadAsset<Prefab>(bundleName, prefabPath, Prefab);
    }

    instantiate(prefab: Prefab): Node | null {
        if (!prefab) {
            return null;
        }

        return instantiate(prefab);
    }

    async loadScene(bundleName: string, sceneName: string): Promise<void> {
        const bundle = await this.loadBundle(bundleName);
        await new Promise<void>((resolve, reject) => {
            bundle.loadScene(sceneName, (error) => {
                if (error) {
                    reject(error);
                    return;
                }

                director.loadScene(sceneName, (loadError) => {
                    if (loadError) {
                        reject(loadError);
                        return;
                    }

                    resolve();
                });
            });
        });
    }

    clearCache(bundleName: string, assetPath: string): void {
        this.assetsCache.delete(`${bundleName}:${assetPath}`);
    }

    clearAllCache(): void {
        this.assetsCache.clear();
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
