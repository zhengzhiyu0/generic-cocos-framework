# Framework Docs

这套文档是 `framework/` 目录的正式使用说明，目标是让你把整个 `framework` 目录复制到别的 Cocos Creator 3.8 项目 `assets/scripts/` 后，可以按文档直接接入。

推荐复制后的目标结构：

```text
assets/
  scripts/
    framework/
      components/
      core/
      docs/
      managers/
      presets/
      templates/
```

## 阅读顺序

1. [GETTING_STARTED.md](./GETTING_STARTED.md)
   先完成最小接入，跑通启动器、管理器注册和首个 UI。
2. [ARCHITECTURE.md](./ARCHITECTURE.md)
   了解整套框架的职责边界，避免把业务继续写回框架层。
3. [CORE.md](./CORE.md)
   了解 `FrameworkApp`、`FrameworkLauncher`、`BaseModule` 这些核心类型怎么用。
4. [MANAGERS.md](./MANAGERS.md)
   这是最重要的使用手册，逐个说明各 manager 的职责、配置项和典型调用方式。
5. [COMPONENTS_PRESETS.md](./COMPONENTS_PRESETS.md)
   说明 `InputBridge` 和默认 managers 注册预设的用法。
6. [TEMPLATES.md](./TEMPLATES.md)
   说明模板文件的用途，以及你在新项目里应该如何从模板落地成自己的代码。
7. [MIGRATION.md](./MIGRATION.md)
   当你要把旧项目迁移到这套框架时，按这里的步骤操作。

## 这套框架解决什么问题

- 把 Cocos 项目的启动流程固定下来
- 把基础能力拆到 manager 层
- 把玩法和业务编排拆到 module 层
- 给 UI、资源、配置、场景切换、数据存储提供统一入口
- 减少每个新项目都从零手搓启动骨架

## 这套框架不负责什么

- 具体玩法逻辑
- 具体场景资源
- 具体 UI prefab
- 具体配置表定义
- 网络层、账号系统、多人同步
- 针对某个项目的特殊状态机

## 建议约束

- `framework/` 只放通用能力，不放项目专属逻辑。
- 你的业务代码尽量放到项目自己的 `modules/`、`gameplay/`、`ui/`、`stores/` 目录。
- 如果发现某段代码只能被一个项目使用，就不要放回框架。
