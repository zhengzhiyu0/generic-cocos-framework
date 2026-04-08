import type { AssetManager } from '../managers/AssetManager';
import type { AudioManager } from '../managers/AudioManager';
import type { ConfigManager } from '../managers/ConfigManager';
import type { DataManager } from '../managers/DataManager';
import type { EventManager } from '../managers/EventManager';
import type { SceneFlowManager } from '../managers/SceneFlowManager';
import type { UIManager } from '../managers/UIManager';
import type { ManagerRegistration, ModuleRegistration } from './FrameworkTypes';
import type { IManager } from './IManager';
import type { IModule } from './IModule';

export class FrameworkApp {
    private static instance: FrameworkApp | null = null;

    private readonly managers = new Map<string, IManager>();
    private readonly modules = new Map<string, IModule>();
    private readonly initializedManagers = new Set<string>();
    private readonly initializedModules = new Set<string>();

    public static getInstance(): FrameworkApp {
        if (!this.instance) {
            this.instance = new FrameworkApp();
        }
        return this.instance;
    }

    public registerManager(name: string, manager: IManager): void {
        if (this.managers.has(name)) {
            console.warn(`[FrameworkApp] Manager "${name}" already exists. Skip duplicate registration.`);
            return;
        }

        this.managers.set(name, manager);
    }

    public registerModule(name: string, module: IModule): void {
        if (this.modules.has(name)) {
            console.warn(`[FrameworkApp] Module "${name}" already exists. Skip duplicate registration.`);
            return;
        }

        if (!module.moduleName) {
            module.moduleName = name;
        }

        this.modules.set(name, module);
    }

    public async initializeManagers(registrations: ManagerRegistration[] = []): Promise<void> {
        for (const registration of registrations) {
            if (!this.managers.has(registration.name)) {
                this.registerManager(registration.name, registration.create(this));
            }

            if (registration.autoInitialize === false || this.initializedManagers.has(registration.name)) {
                continue;
            }

            const manager = this.managers.get(registration.name);
            if (!manager) {
                continue;
            }

            await manager.initialize();
            this.initializedManagers.add(registration.name);
        }
    }

    public async initializeModules(registrations: ModuleRegistration[] = []): Promise<void> {
        for (const registration of registrations) {
            if (!this.modules.has(registration.name)) {
                this.registerModule(registration.name, registration.create(this));
            }

            if (registration.autoInitialize === false || this.initializedModules.has(registration.name)) {
                continue;
            }

            const module = this.modules.get(registration.name);
            if (!module) {
                continue;
            }

            await module.initialize();
            this.initializedModules.add(registration.name);
        }
    }

    public update(dt: number): void {
        for (const manager of this.managers.values()) {
            manager.update(dt);
        }

        for (const module of this.modules.values()) {
            module.update(dt);
        }
    }

    public shutdown(): void {
        for (const module of this.modules.values()) {
            module.onDestroy();
        }

        for (const manager of this.managers.values()) {
            manager.onDestroy();
        }

        this.modules.clear();
        this.managers.clear();
        this.initializedModules.clear();
        this.initializedManagers.clear();
    }

    public getManager<T extends IManager>(name: string): T | null {
        return (this.managers.get(name) as T) ?? null;
    }

    public getModule<T extends IModule>(name: string): T | null {
        return (this.modules.get(name) as T) ?? null;
    }

    public get assets(): AssetManager | null {
        return this.getManager<AssetManager>('AssetManager');
    }

    public get audio(): AudioManager | null {
        return this.getManager<AudioManager>('AudioManager');
    }

    public get config(): ConfigManager | null {
        return this.getManager<ConfigManager>('ConfigManager');
    }

    public get data(): DataManager | null {
        return this.getManager<DataManager>('DataManager');
    }

    public get events(): EventManager | null {
        return this.getManager<EventManager>('EventManager');
    }

    public get scenes(): SceneFlowManager | null {
        return this.getManager<SceneFlowManager>('SceneFlowManager');
    }

    public get ui(): UIManager | null {
        return this.getManager<UIManager>('UIManager');
    }
}
