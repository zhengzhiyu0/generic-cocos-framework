# Core 使用说明

本篇说明 `framework/core` 下每个核心类型的职责和典型用法。

## `FrameworkApp`

文件：

- `core/FrameworkApp.ts`

作用：

- 全局应用入口
- 持有 managers 和 modules
- 统一初始化、更新、销毁

### 常用方法

```ts
const app = FrameworkApp.getInstance();

app.registerManager('AssetManager', manager);
app.registerModule('GamePlayModule', module);

await app.initializeManagers(registrations);
await app.initializeModules(registrations);

app.update(dt);
app.shutdown();
```

### 常用快捷访问

```ts
app.assets
app.audio
app.config
app.data
app.events
app.scenes
app.ui
```

### 适用场景

- 在任何模块或系统中获取统一入口
- 需要访问共享 manager 时

### 不建议

- 在业务代码里把 `FrameworkApp` 当作“超级全局仓库”乱塞自定义字段

## `FrameworkLauncher`

文件：

- `core/FrameworkLauncher.ts`

作用：

- 约束启动顺序
- 把启动期需要做的事情集中在一处

### 必须重写的方法

```ts
protected buildBootOptions(): FrameworkBootOptions
```

### 可选重写的方法

```ts
protected async onBootCompleted(app: FrameworkApp): Promise<void>
protected async onBootFailed(error: unknown): Promise<void>
```

### 使用建议

- 每个项目只保留一个主启动器
- 不要在多个节点上同时挂多个 `FrameworkLauncher`
- 场景级初始化尽量通过 `startup` 配置和 module 完成

## `BaseModule`

文件：

- `core/BaseModule.ts`

作用：

- 给业务模块提供统一基类
- 封装 `app`、`store`、`manager` 三个常见引用

### 可用能力

```ts
this.getApp()
this.getStore<T>()
this.getManager<T>()
this.setStore(store)
await this.initManager(manager, store)
```

### 典型写法

```ts
export class InventoryModule extends BaseModule {
    constructor(app: FrameworkApp) {
        super(app);
        this.moduleName = 'InventoryModule';
    }

    initialize(): void {
        const store = this.getApp().data?.getStore<InventoryStore>('InventoryStore') ?? null;
        this.setStore(store);
    }
}
```

### 什么时候应该继承它

- 你的模块会访问 `FrameworkApp`
- 你的模块会依赖一个 store
- 你的模块会编排多个 manager

## `IManager`

文件：

- `core/IManager.ts`

统一接口：

```ts
initialize(): Promise<void> | void
update(dt: number): void
onDestroy(): void
```

说明：

- 所有 manager 都要实现这个接口
- manager 可以同步初始化，也可以异步初始化

## `IModule`

文件：

- `core/IModule.ts`

统一接口：

```ts
moduleName: string
initialize(): Promise<void> | void
update(dt: number): void
onDestroy(): void
getStore<T = unknown>(): T | null
getManager<T = unknown>(): T | null
```

说明：

- 所有业务模块都应满足这个接口
- 通常直接继承 `BaseModule` 即可，不建议手写重复样板

## `FrameworkEvent`

文件：

- `core/FrameworkEvent.ts`

作用：

- 提供框架内的公共事件名常量

已定义事件包括：

- `AppManagersReady`
- `AppModulesReady`
- `SceneWillChange`
- `SceneChanged`
- `UIOpened`
- `UIClosed`
- `InputTap`
- `ConfigLoaded`

建议：

- 项目自己的业务事件不要直接加进 `FrameworkEvent`
- 业务事件放到项目自己的 `GameEvent` 或 `FeatureEvent` 文件中

## `FrameworkTypes`

文件：

- `core/FrameworkTypes.ts`

作用：

- 定义 boot 配置结构
- 定义 manager/module 注册项

最重要的两个类型：

```ts
ManagerRegistration
ModuleRegistration
```

以及：

```ts
FrameworkBootOptions
```

这是你在 `FrameworkLauncher.buildBootOptions()` 里最常打交道的类型。
