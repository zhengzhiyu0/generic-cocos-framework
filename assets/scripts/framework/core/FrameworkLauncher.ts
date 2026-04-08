import { _decorator, Component, director } from 'cc';
import { FrameworkApp } from './FrameworkApp';
import { FrameworkEvent } from './FrameworkEvent';
import type { FrameworkBootOptions } from './FrameworkTypes';

const { ccclass } = _decorator;

@ccclass('FrameworkLauncher')
export class FrameworkLauncher extends Component {
    protected bootOptions: FrameworkBootOptions = {};

    private app: FrameworkApp | null = null;
    private canUpdate = false;

    protected buildBootOptions(): FrameworkBootOptions {
        return {};
    }

    protected async onBootCompleted(_app: FrameworkApp): Promise<void> {}

    protected async onBootFailed(error: unknown): Promise<void> {
        console.error('[FrameworkLauncher] Bootstrap failed:', error);
    }

    onLoad(): void {
        this.bootOptions = this.buildBootOptions();
        const startup = this.bootOptions.startup;

        this.setStartupNodesVisible(startup?.hiddenNodes ?? [], false);
        if (startup?.persistentRoot !== false) {
            director.addPersistRootNode(this.node);
        }
    }

    async start(): Promise<void> {
        this.app = FrameworkApp.getInstance();
        const startup = this.bootOptions.startup;

        try {
            await startup?.beforeManagers?.(this.app);
            await this.app.initializeManagers(this.bootOptions.managers ?? []);
            this.app.events?.emit(FrameworkEvent.AppManagersReady);

            await startup?.afterManagers?.(this.app);
            if (startup?.startupUI) {
                await this.app.ui?.openUI(startup.startupUI.name, startup.startupUI.params);
            }

            await this.app.initializeModules(this.bootOptions.modules ?? []);
            this.app.events?.emit(FrameworkEvent.AppModulesReady);

            await startup?.afterModules?.(this.app);
            if (startup?.showHiddenNodesAfterBoot) {
                this.setStartupNodesVisible(startup.hiddenNodes ?? [], true);
            }

            await this.onBootCompleted(this.app);
            this.canUpdate = true;
        } catch (error) {
            await this.onBootFailed(error);
        }
    }

    update(dt: number): void {
        if (this.canUpdate && this.app) {
            this.app.update(dt);
        }
    }

    onDestroy(): void {
        this.canUpdate = false;
        this.app?.shutdown();
        this.app = null;
    }

    private setStartupNodesVisible(nodeNames: string[], visible: boolean): void {
        if (nodeNames.length === 0) {
            return;
        }

        const scene = director.getScene();
        if (!scene) {
            return;
        }

        for (const nodeName of nodeNames) {
            const node = scene.getChildByName(nodeName);
            if (node) {
                node.active = visible;
            }
        }
    }
}
