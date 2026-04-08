import type { FrameworkApp } from '../core/FrameworkApp';
import { FrameworkEvent } from '../core/FrameworkEvent';
import type { IManager } from '../core/IManager';

export interface SceneOpenUIConfig {
    name: string;
    params?: unknown;
}

export interface SceneRouteConfig {
    sceneName: string;
    bundle?: string;
    stopMusic?: boolean;
    closeAllUI?: boolean;
    closeExcept?: string[];
    openUI?: SceneOpenUIConfig[];
    beforeLoad?: (app: FrameworkApp) => Promise<void> | void;
    afterLoad?: (app: FrameworkApp) => Promise<void> | void;
}

export interface SceneFlowManagerOptions {
    defaultBundle?: string;
    routes?: Record<string, SceneRouteConfig>;
}

export class SceneFlowManager implements IManager {
    private readonly routes = new Map<string, SceneRouteConfig>();
    private sceneLoading = false;

    constructor(
        private readonly app: FrameworkApp,
        private readonly options: SceneFlowManagerOptions = {}
    ) {}

    initialize(): void {
        const routeMap = this.options.routes ?? {};
        for (const routeName of Object.keys(routeMap)) {
            const routeConfig = routeMap[routeName];
            if (routeConfig) {
                this.routes.set(routeName, routeConfig);
            }
        }
    }

    update(_dt: number): void {}

    onDestroy(): void {
        this.routes.clear();
        this.sceneLoading = false;
    }

    registerRoute(routeName: string, config: SceneRouteConfig): void {
        this.routes.set(routeName, config);
    }

    getRoute(routeName: string): SceneRouteConfig | null {
        return this.routes.get(routeName) ?? null;
    }

    async openRoute(routeName: string): Promise<boolean> {
        const route = this.routes.get(routeName);
        if (!route) {
            console.error(`[SceneFlowManager] Route "${routeName}" is not registered.`);
            return false;
        }

        return this.openScene(route);
    }

    async openScene(route: SceneRouteConfig): Promise<boolean> {
        if (this.sceneLoading) {
            return false;
        }

        this.sceneLoading = true;
        try {
            this.app.events?.emit(FrameworkEvent.SceneWillChange, route);
            await route.beforeLoad?.(this.app);

            if (route.stopMusic) {
                this.app.audio?.stopMusic();
            }

            await this.app.assets?.loadScene(route.bundle ?? this.options.defaultBundle ?? 'resources', route.sceneName);
            this.app.ui?.refreshRoot();

            if (route.closeAllUI) {
                this.app.ui?.closeAll();
            } else if (route.closeExcept && route.closeExcept.length > 0) {
                this.app.ui?.closeExcept(route.closeExcept);
            }

            if (route.openUI && route.openUI.length > 0) {
                for (const uiConfig of route.openUI) {
                    await this.app.ui?.openUI(uiConfig.name, uiConfig.params);
                }
            }

            await route.afterLoad?.(this.app);
            this.app.events?.emit(FrameworkEvent.SceneChanged, route);
            return true;
        } catch (error) {
            console.error('[SceneFlowManager] openScene failed:', error);
            return false;
        } finally {
            this.sceneLoading = false;
        }
    }
}
