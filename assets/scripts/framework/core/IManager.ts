export interface IManager {
    initialize(): Promise<void> | void;
    update(dt: number): void;
    onDestroy(): void;
}
