# 快速开始

这篇文档的目标是让你在一个新项目里 15-30 分钟内跑通这套框架。

## 1. 放置目录

把 `framework/` 整个目录复制到目标项目：

```text
assets/
  scripts/
    framework/
```

复制后主要代码路径应为：

- `assets/scripts/framework/core`
- `assets/scripts/framework/managers`
- `assets/scripts/framework/components`
- `assets/scripts/framework/presets`
- `assets/scripts/framework/templates`
- `assets/scripts/framework/docs`

## 2. 创建启动器

在你的首个场景里创建一个启动节点，例如：

- `Bootstrap`
- `GameLauncher`

然后挂一个你自己的启动脚本，并继承 `FrameworkLauncher`。

示例：

```ts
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
```

## 3. 准备最小 UI 结构

场景里至少建议有这一套结构：

```text
UIRoot
└── Canvas
    ├── layerBase
    ├── layerSecond
    ├── layerTip
    └── layerLoading
```

如果你没有手工建这些节点，`UIManager` 也能按默认配置补建，但编辑器里直接准备好会更稳定。

## 4. 创建第一个 UI

UI 类继承 `UIBase`，并使用 `@UIConfig()`。

```ts
import { _decorator } from 'cc';
import { UIBase, UIConfig } from './framework/managers/UIBase';
import { UILayer } from './framework/managers/UIManager';

const { ccclass } = _decorator;

@ccclass('UIMain')
@UIConfig('UIMain', UILayer.Base)
export class UIMain extends UIBase {
    async onInit(params: unknown): Promise<void> {
        await super.onInit(params);
        console.log('UIMain params:', params);
    }
}
```

对应 prefab 默认路径：

```text
assets/resources/prefabs/ui/UIMain.prefab
```

如果你使用别的路径，请修改 `prefabPathBuilder`。

## 5. 打开 UI

在任何业务代码里都可以通过 `FrameworkApp` 获取统一入口：

```ts
import { FrameworkApp } from './framework/core/FrameworkApp';

async function openMainUI() {
    await FrameworkApp.getInstance().ui?.openUI('UIMain', { from: 'boot' });
}
```

## 6. 添加业务模块

业务模块应该继承 `BaseModule`，不要把复杂业务塞进 manager。

```ts
import { BaseModule } from './framework/core/BaseModule';
import type { FrameworkApp } from './framework/core/FrameworkApp';

export class GamePlayModule extends BaseModule {
    constructor(app: FrameworkApp) {
        super(app);
        this.moduleName = 'GamePlayModule';
    }

    initialize(): void {
        console.log('GamePlayModule initialized');
    }
}
```

注册到启动器：

```ts
modules: [
    {
        name: 'GamePlayModule',
        create: (app) => new GamePlayModule(app)
    }
]
```

## 7. 常见第一批接入项

- 把 `framework/` 复制到目标项目 `assets/scripts/`
- 建 `GameLauncher`
- 建 `UIRoot`
- 建首个 UI prefab
- 配好 `resources` bundle 路径
- 确认 `startupUI.name` 能成功打开

## 8. 建议第二批接入项

- 增加 `DataStore`
- 增加一个业务 `Module`
- 把场景跳转改用 `SceneFlowManager`
- 把输入事件改用 `InputBridge + EventManager`
- 把音频播放统一改用 `AudioManager`

## 9. 快速排错

如果首个 UI 打不开，优先检查：

- prefab 路径是否与 `prefabPathBuilder` 一致
- prefab 根节点是否挂了 `UIBase` 子类
- `@UIConfig` 名称是否和 `openUI()` 传入名称一致
- 场景里是否有 `UIRoot`，或者 `autoCreateRoot` 是否被禁用
