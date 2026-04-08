# 迁移指南

这份文档说明如何把旧项目逐步迁到这套框架。

## 一、迁移原则

- 先迁框架层，再迁业务层
- 一次只替换一类能力
- 不要在同一轮里同时重写 UI、场景切换、玩法状态机

## 二、推荐迁移顺序

### 阶段 1：接入框架骨架

先做这些：

- 复制 `framework/` 到目标项目 `assets/scripts/`
- 新建 `GameLauncher`
- 用 `createDefaultManagerRegistrations()` 跑通 managers
- 准备 `UIRoot`

目标：

- 项目能正常启动
- 能打开一个最小 UI

### 阶段 2：迁移 UI 系统

把旧项目 UI 改成：

- 继承 `UIBase`
- 使用 `@UIConfig`
- 通过 `UIManager.openUI()` 打开

目标：

- 原本散落的 UI 打开逻辑归一

### 阶段 3：迁移存档

把旧项目里的本地存档字段逐步迁到 `BaseDataStore`。

目标：

- 保存路径统一
- 读取方式统一

### 阶段 4：迁移场景切换

把直接 `director.loadScene()` 的地方逐步改成 `SceneFlowManager`。

目标：

- 场景跳转前后流程可控

### 阶段 5：迁移输入与事件

把全局输入和跨系统通信整理到：

- `InputBridge`
- `EventManager`

目标：

- 减少 UI、玩法、组件之间的直接硬引用

## 三、从旧代码映射到新结构

### 旧的全局单例入口

迁移到：

- `FrameworkApp`

### 旧的资源工具类

迁移到：

- `AssetManager`

### 旧的本地存档管理

迁移到：

- `DataManager + BaseDataStore`

### 旧的 UI 工具类

迁移到：

- `UIBase + UIManager`

### 旧的切场景工具

迁移到：

- `SceneFlowManager`

## 四、最容易踩坑的地方

### 1. UI 名和 prefab 名不一致

症状：

- `openUI()` 找不到 prefab
- UI 能加载但拿不到正确组件

检查：

- `@UIConfig('UIMain', ...)`
- `openUI('UIMain')`
- prefab 路径

### 2. `UIRoot` 结构不一致

症状：

- UI 打开后层级错乱
- 加载层 / 提示层不生效

### 3. 数据 Store 没注册

症状：

- `getStore()` 报错

检查：

- Store 是否加了 `@RegisterDataStore('StoreName')`

### 4. 把业务继续写回 manager

症状：

- manager 越来越大
- 业务逻辑难测、难迁移

解决：

- manager 只留基础能力
- 业务转 module

## 五、迁移检查清单

- `framework/` 已复制到 `assets/scripts/`
- 启动器节点已挂载
- managers 已注册
- 至少一个 UI 能正常打开
- store 能正常读写
- scene route 能正常切换
- 输入事件能正常转发
- 音频可播放

## 六、建议最终结构

```text
assets/
  scripts/
    framework/
    gameplay/
    modules/
    stores/
    ui/
```

业务目录保持独立，`framework/` 不要和业务目录混写。
