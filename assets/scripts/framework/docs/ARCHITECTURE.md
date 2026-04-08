# 架构说明

这套框架按“应用编排、基础服务、业务模块、UI、数据”分层。

## 总体关系

```text
FrameworkLauncher
  -> FrameworkApp
      -> managers
      -> modules
          -> gameplay / feature logic
      -> UI / Scene / Asset / Data / Config / Audio / Events
```

## 分层原则

### 1. `core`

职责：

- 规定应用级生命周期
- 定义 manager/module 的注册方式
- 统一 update 和销毁

不负责：

- 业务玩法
- 某个特定项目的场景名、资源名、规则

### 2. `managers`

职责：

- 提供基础能力
- 封装通用服务
- 被多个业务模块共享

不负责：

- 单个业务线的状态编排
- 某个具体玩法的状态机

### 3. `modules`

框架本身只提供 `BaseModule`，真正的业务模块由项目实现。

职责：

- 编排一条业务线
- 调用多个 manager
- 持有本业务的 store / manager / feature 状态

### 4. `ui`

UI 由项目自己实现，但统一遵循：

- 继承 `UIBase`
- 使用 `@UIConfig`
- 由 `UIManager` 管理打开与关闭

### 5. `docs / templates / presets`

- `docs`：说明如何接入和使用框架
- `templates`：给新项目提供样板
- `presets`：提供通用初始化组合，减少重复代码

## 推荐职责边界

### 应放在 manager 的内容

- 资源加载
- 音频播放
- 事件派发
- 配置读取
- 数据读写
- UI 打开关闭
- 场景切换

### 应放在 module 的内容

- 战斗流程
- 主界面流程
- 任务流程
- 关卡流程
- 养成逻辑

### 应放在 UI 的内容

- 展示逻辑
- 本界面的按钮事件
- 视图刷新
- 向 module/manager 发起请求

### 不建议放进框架层的内容

- 某个项目的配置字段
- 某个项目的排行榜规则
- 某个项目的角色属性结构
- 某个项目的地图/关卡设计

## 典型数据流

### 启动流

1. `FrameworkLauncher.start()`
2. 创建/获取 `FrameworkApp`
3. 初始化 managers
4. 打开 startup UI
5. 初始化 modules
6. 开启每帧 `update()`

### UI 打开流

1. 业务代码调用 `FrameworkApp.getInstance().ui?.openUI(name, params)`
2. `UIManager` 加载 prefab
3. 读取 `@UIConfig`
4. 把实例挂到对应层
5. 调用 `onInit(params)`
6. 调用 `onShow()`

### 模块驱动流

1. UI 收到点击
2. UI 调用 module 方法
3. module 调 manager 或 store
4. manager 完成基础能力调用
5. module 回写状态
6. UI 或事件系统触发刷新

## 为什么这样拆

- 方便替换单个基础能力而不影响业务层
- 新项目复用时只需要复制 `framework/`
- 业务代码不会继续污染通用层
- 便于后续增加网络层、红点系统、埋点系统等新 manager
