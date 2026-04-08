export interface IModule {
    moduleName: string;
    initialize(): Promise<void> | void;
    update(dt: number): void;
    onDestroy(): void;
    getStore<T = unknown>(): T | null;
    getManager<T = unknown>(): T | null;
}
