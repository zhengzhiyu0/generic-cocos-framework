import type { FrameworkApp } from './FrameworkApp';
import type { IManager } from './IManager';
import type { IModule } from './IModule';

export type FrameworkHook = (app: FrameworkApp) => Promise<void> | void;

export interface ManagerRegistration<T extends IManager = IManager> {
    name: string;
    create: (app: FrameworkApp) => T;
    autoInitialize?: boolean;
}

export interface ModuleRegistration<T extends IModule = IModule> {
    name: string;
    create: (app: FrameworkApp) => T;
    autoInitialize?: boolean;
}

export interface StartupUIConfig {
    name: string;
    params?: unknown;
}

export interface StartupConfig {
    persistentRoot?: boolean;
    hiddenNodes?: string[];
    startupUI?: StartupUIConfig | null;
    showHiddenNodesAfterBoot?: boolean;
    beforeManagers?: FrameworkHook;
    afterManagers?: FrameworkHook;
    afterModules?: FrameworkHook;
}

export interface FrameworkBootOptions {
    managers?: ManagerRegistration[];
    modules?: ModuleRegistration[];
    startup?: StartupConfig;
}
