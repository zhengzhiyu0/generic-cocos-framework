import { _decorator } from 'cc';
import { FrameworkLauncher } from '../core/FrameworkLauncher';
import type { FrameworkBootOptions } from '../core/FrameworkTypes';
import { createDefaultManagerRegistrations } from '../presets/createDefaultManagers';

const { ccclass } = _decorator;

@ccclass('AppLauncherTemplate')
export class AppLauncherTemplate extends FrameworkLauncher {
    protected buildBootOptions(): FrameworkBootOptions {
        return {
            managers: createDefaultManagerRegistrations({
                asset: {
                    preloadBundles: ['resources']
                },
                ui: {
                    uiRootName: 'UIRoot',
                    canvasNodeName: 'Canvas',
                    prefabBundle: 'resources',
                    prefabPathBuilder: (uiName) => `prefabs/ui/${uiName}`,
                    specialUI: {
                        loading: 'UILoad',
                        transition: 'UITransition',
                        inputBlock: 'UIBlockInput'
                    }
                },
                scene: {
                    defaultBundle: 'resources'
                }
            }),
            modules: [],
            startup: {
                persistentRoot: true,
                hiddenNodes: ['GameRoot'],
                startupUI: {
                    name: 'MainUI'
                },
                showHiddenNodesAfterBoot: false
            }
        };
    }
}
