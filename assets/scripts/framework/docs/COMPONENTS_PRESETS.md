# Components 与 Presets

## `InputBridge`

文件：

- `components/InputBridge.ts`

### 作用

- 把 Cocos 输入事件桥接到 `EventManager`
- 让输入处理不直接耦合到具体 UI 或玩法组件

### 默认行为

- 监听 `TOUCH_START`
- 发出 `FrameworkEvent.InputTap`

### 挂载方式

把它挂到任意常驻节点或当前场景输入节点上。

### 可配置项

```ts
touchStartEventName = FrameworkEvent.InputTap
emitTouchMove = false
```

### 接收示例

```ts
app.events?.on(FrameworkEvent.InputTap, this.onTap, this, 'GamePlayModule');
```

### 适合场景

- 全屏点击类玩法
- 手势/点击统一接入层
- 让输入从组件逻辑里抽离出来

## `createDefaultManagerRegistrations`

文件：

- `presets/createDefaultManagers.ts`

### 作用

- 快速生成一套常用 managers 注册项
- 减少每个项目都手写同样的注册代码

### 使用示例

```ts
managers: createDefaultManagerRegistrations({
    asset: {
        preloadBundles: ['resources']
    },
    config: {
        preload: [
            { key: 'game', path: 'configs/game-config', required: true }
        ]
    },
    ui: {
        uiRootName: 'UIRoot',
        canvasNodeName: 'Canvas',
        prefabBundle: 'resources',
        prefabPathBuilder: (uiName) => `prefabs/ui/${uiName}`
    },
    audio: {
        rootPath: 'audio'
    },
    scene: {
        defaultBundle: 'resources'
    }
})
```

### 默认会注册哪些 manager

- `AssetManager`
- `ConfigManager`
- `EventManager`
- `DataManager`
- `UIManager`
- `AudioManager`
- `SceneFlowManager`

### 可选项

如果不想启用 `SceneFlowManager`：

```ts
createDefaultManagerRegistrations({
    includeSceneFlowManager: false
})
```

### 什么时候不用它

- 你的项目需要非常定制化的 managers 顺序
- 你有自己的 manager 子类实现
- 你不想使用这套默认命名
