# Managers 使用说明

本篇是 `framework/managers` 的详细手册。每个 manager 都会说明：

- 解决什么问题
- 什么时候用
- 怎么初始化
- 常见调用方式
- 适合扩展什么

## `AssetManager`

文件：

- `managers/AssetManager.ts`

### 作用

- 加载 bundle
- 加载 prefab / asset / scene
- 做简单缓存
- 统一加载入口

### 初始化

```ts
new AssetManager({
    preloadBundles: ['resources', 'game'],
    maxRetries: 3,
    retryDelayMs: 300
})
```

### 常用方法

```ts
await app.assets?.loadBundle('resources');
await app.assets?.LoadAsset('resources', 'configs/game-config');
await app.assets?.loadPrefab('resources', 'prefabs/ui/UIMain');
await app.assets?.loadScene('resources', 'MainScene');
```

### 典型场景

- 打开 UI 前加载 prefab
- 切场景
- 加载配置表、贴图、音频

### 扩展建议

- 远程资源
- 资源引用计数
- bundle 卸载
- 更细的缓存策略

## `ConfigManager`

文件：

- `managers/ConfigManager.ts`

### 作用

- 统一读取 JSON 配置
- 缓存配置对象

### 初始化

```ts
new ConfigManager(app, {
    preload: [
        { key: 'game', path: 'configs/game-config', bundle: 'resources', required: true },
        { key: 'levels', path: 'configs/level-list', bundle: 'resources' }
    ]
})
```

### 常用方法

```ts
const gameConfig = app.config?.get('game');
await app.config?.loadJson('shop', 'configs/shop', 'resources');
app.config?.set('runtime', { debug: true });
```

### 典型场景

- 启动期预加载平衡参数
- 动态读取关卡表
- 运行时缓存某些临时配置

### 注意

- 它只负责“加载与缓存”，不负责复杂表结构转换
- 如果你有 CSV/二进制表，建议在项目层再封装一层

## `DataManager`

文件：

- `managers/DataManager.ts`

### 作用

- 注册数据 Store
- 自动加载本地存档
- 统一保存本地存档

### 定义 Store

```ts
import { BaseDataStore, RegisterDataStore } from './framework/managers/DataManager';

@RegisterDataStore('PlayerStore')
export class PlayerStore extends BaseDataStore {
    coins = 0;

    InitData(): void {
        this.coins = 100;
    }
}
```

### 获取和保存

```ts
const store = app.data?.getStore<PlayerStore>('PlayerStore');
store.coins += 10;
app.data?.saveAll();
```

### 行为说明

- `initialize()` 时自动注册所有 Store
- `initialize()` 时自动执行 `loadAll()`
- `saveAll()` 时统一写入 `localStorage`

### 适合放进 Store 的内容

- 玩家货币
- 装备状态
- 引导进度
- 关卡解锁信息

### 不适合

- 大量临时对象
- 场景节点引用
- 运行时 UI 状态

## `EventManager`

文件：

- `managers/EventManager.ts`

### 作用

- 提供简单的事件总线
- 解耦 UI、module、manager

### 常用方法

```ts
app.events?.on('player:dead', this.onPlayerDead, this, 'BattleModule');
app.events?.emit('player:dead', score);
app.events?.off('player:dead', this.onPlayerDead, this, 'BattleModule');
app.events?.clear('BattleModule');
```

### 建议

- 给业务事件单独定义事件常量文件
- `scope` 用于成组清理，很适合 module 销毁时使用

### 不建议

- 用事件总线替代所有直接调用
- 把所有状态同步都做成字符串事件

## `AudioManager`

文件：

- `managers/AudioManager.ts`

### 作用

- 统一播放音效和背景音乐
- 控制开关和音量

### 初始化

```ts
new AudioManager(app, {
    bundle: 'resources',
    rootPath: 'audio',
    musicVolume: 0.7,
    sfxVolume: 1,
    cooldownMs: 80
})
```

### 常用方法

```ts
await app.audio?.play('Click');
await app.audio?.playSFX('Jump');
await app.audio?.playBgm('MainBgm');
app.audio?.stopMusic();
app.audio?.setMusicEnabled(false);
app.audio?.setSFXVolume(0.5);
```

### 路径约定

默认会从：

```text
resources/audio/<name>
```

加载资源。

如果你的音乐和音效目录不同，可以提供：

- `musicPathBuilder`
- `sfxPathBuilder`

### 典型场景

- UI 按钮点击音
- 场景背景音乐
- 胜利/失败音效

## `UIBase`

文件：

- `managers/UIBase.ts`

### 作用

- 所有 UI 的基类
- 提供统一生命周期
- 提供 `closeMe()`

### 生命周期

```ts
await onInit(params)
onShow()
onHide()
onClose()
```

### 示例

```ts
@ccclass('UIShop')
@UIConfig('UIShop', UILayer.Second)
export class UIShop extends UIBase {
    async onInit(params: unknown): Promise<void> {
        await super.onInit(params);
    }

    onShow(): void {
        super.onShow();
    }

    onClose(): void {
        super.onClose();
    }
}
```

## `UIManager`

文件：

- `managers/UIManager.ts`

### 作用

- 打开 UI
- 关闭 UI
- 管理 UI 层级
- 管理 `UIRoot`
- 管理加载层、过渡层、输入阻断层

### 初始化

```ts
new UIManager(app, {
    uiRootName: 'UIRoot',
    canvasNodeName: 'Canvas',
    prefabBundle: 'resources',
    prefabPathBuilder: (uiName) => `prefabs/ui/${uiName}`,
    designWidth: 750,
    designHeight: 1334,
    specialUI: {
        loading: 'UILoad',
        transition: 'UITransition',
        inputBlock: 'UIBlockInput',
        tip: 'UITip'
    }
})
```

### 常用方法

```ts
await app.ui?.openUI('UIMain');
await app.ui?.openUI('UIShop', { tab: 'coin' });
app.ui?.closeUI('UIShop');
app.ui?.closeUI('UIShop', true);
app.ui?.closeAll();
app.ui?.closeExcept(['UILoad']);
app.ui?.showLoading();
app.ui?.hideLoading();
app.ui?.showTransition(() => {
    console.log('transition ready');
});
```

### 场景节点结构

建议：

```text
UIRoot
└── Canvas
    ├── layerBase
    ├── layerSecond
    ├── layerTip
    └── layerLoading
```

### 打不开 UI 时优先排查

- prefab 路径错误
- UI prefab 根节点没挂 `UIBase` 子类
- `@UIConfig` 名称不一致
- `UIRoot` 结构缺失

## `SceneFlowManager`

文件：

- `managers/SceneFlowManager.ts`

### 作用

- 把场景切换流程收敛到统一入口
- 在切场景前后做标准动作

### 初始化

```ts
new SceneFlowManager(app, {
    defaultBundle: 'resources',
    routes: {
        home: {
            sceneName: 'HomeScene',
            openUI: [{ name: 'UIHome' }]
        },
        battle: {
            sceneName: 'BattleScene',
            stopMusic: true,
            closeAllUI: true,
            openUI: [{ name: 'UIBattle' }]
        }
    }
})
```

### 常用方法

```ts
await app.scenes?.openRoute('home');

await app.scenes?.openScene({
    sceneName: 'ResultScene',
    bundle: 'resources',
    openUI: [{ name: 'UIResult', params: { score: 100 } }]
});
```

### 很适合做的事情

- 切场景前停音乐
- 切场景后自动开 UI
- 切场景前后发事件
- 给每个 route 写固定前后钩子

### 不建议

- 把复杂玩法状态切换也放进 scene manager

## `UIConstants`

文件：

- `managers/UIConstants.ts`

### 作用

- 定义 `UILayer`
- 定义默认层名字
- 定义 `UIManagerOptions`

### 用法

```ts
@UIConfig('UIMain', UILayer.Base)
```

或：

```ts
layerNames: {
    [UILayer.Base]: 'BaseLayer'
}
```
