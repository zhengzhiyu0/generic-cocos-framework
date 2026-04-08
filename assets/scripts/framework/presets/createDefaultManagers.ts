import type { ManagerRegistration } from '../core/FrameworkTypes';
import { AssetManager, type AssetManagerOptions } from '../managers/AssetManager';
import { AudioManager, type AudioManagerOptions } from '../managers/AudioManager';
import { ConfigManager, type ConfigManagerOptions } from '../managers/ConfigManager';
import { DataManager, type DataManagerOptions } from '../managers/DataManager';
import { EventManager } from '../managers/EventManager';
import { SceneFlowManager, type SceneFlowManagerOptions } from '../managers/SceneFlowManager';
import { UIManager, type UIManagerOptions } from '../managers/UIManager';

export interface DefaultManagerPresetOptions {
    asset?: AssetManagerOptions;
    config?: ConfigManagerOptions;
    data?: DataManagerOptions;
    ui?: UIManagerOptions;
    audio?: AudioManagerOptions;
    scene?: SceneFlowManagerOptions;
    includeSceneFlowManager?: boolean;
}

export function createDefaultManagerRegistrations(
    options: DefaultManagerPresetOptions = {}
): ManagerRegistration[] {
    const registrations: ManagerRegistration[] = [
        {
            name: 'AssetManager',
            create: () => new AssetManager(options.asset)
        },
        {
            name: 'ConfigManager',
            create: (app) => new ConfigManager(app, options.config)
        },
        {
            name: 'EventManager',
            create: () => new EventManager()
        },
        {
            name: 'DataManager',
            create: () => new DataManager(options.data)
        },
        {
            name: 'UIManager',
            create: (app) => new UIManager(app, options.ui)
        },
        {
            name: 'AudioManager',
            create: (app) => new AudioManager(app, options.audio)
        }
    ];

    if (options.includeSceneFlowManager !== false) {
        registrations.push({
            name: 'SceneFlowManager',
            create: (app) => new SceneFlowManager(app, options.scene)
        });
    }

    return registrations;
}
