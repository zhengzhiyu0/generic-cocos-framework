import { _decorator } from 'cc';
import { FrameworkLauncher } from './framework/core/FrameworkLauncher';
import type { FrameworkBootOptions } from './framework/core/FrameworkTypes';
import { createDefaultManagerRegistrations } from './framework/presets/createDefaultManagers';

const { ccclass } = _decorator;

@ccclass('GameLauncher')
export class GameLauncher extends FrameworkLauncher {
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
                    name: 'UIMain'
                }
            }
        };
    }
}