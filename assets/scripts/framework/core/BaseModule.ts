import type { FrameworkApp } from './FrameworkApp';
import type { IManager } from './IManager';
import type { IModule } from './IModule';

export class BaseModule implements IModule {
    public moduleName = '';

    protected app: FrameworkApp;
    protected store: unknown = null;
    protected manager: IManager | null = null;

    constructor(app: FrameworkApp) {
        this.app = app;
    }

    initialize(): Promise<void> | void {}

    update(_dt: number): void {}

    onDestroy(): void {}

    getStore<T = unknown>(): T | null {
        return this.store as T | null;
    }

    getManager<T = unknown>(): T | null {
        return this.manager as T | null;
    }

    protected getApp(): FrameworkApp {
        return this.app;
    }

    protected setStore(store: unknown): void {
        this.store = store;
    }

    protected async initManager(manager: IManager, store: unknown = this.store): Promise<void> {
        this.manager = manager;
        this.store = store;
        await manager.initialize();
    }
}
