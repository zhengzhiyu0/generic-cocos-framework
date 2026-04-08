# Templates 使用说明

`framework/templates` 不是让你直接上线使用的代码，而是样板。

正确思路是：

1. 复制模板
2. 改成你的项目名字
3. 放到项目自己的业务目录
4. 再逐步补业务逻辑

## `AppLauncherTemplate`

文件：

- `templates/AppLauncherTemplate.ts`

作用：

- 给你一份最小可运行的启动器写法

适合做什么：

- 新项目第一版启动脚手架
- 对照 `FrameworkLauncher` 的标准用法

不建议：

- 保持模板类名不改直接长期使用

## `FeatureStoreTemplate`

文件：

- `templates/FeatureStoreTemplate.ts`

作用：

- 示例如何定义一个可持久化 Store

你应该替换的内容：

- Store 名称
- 字段结构
- 默认值

## `FeatureModuleTemplate`

文件：

- `templates/FeatureModuleTemplate.ts`

作用：

- 示例如何写一个继承 `BaseModule` 的业务模块

重点看：

- 如何通过 `app.data` 获取 store
- 如何调用 `saveAll()`
- 如何封装 feature 级别方法

## `FeatureUIViewTemplate`

文件：

- `templates/FeatureUIViewTemplate.ts`

作用：

- 示例如何写一个最小 UI 类

重点看：

- `@UIConfig`
- `onInit / onShow / onClose`
- 如何继承 `UIBase`

## 推荐落地流程

以一个新功能 `Shop` 为例：

1. 复制 `FeatureStoreTemplate.ts` 为 `ShopStore.ts`
2. 复制 `FeatureModuleTemplate.ts` 为 `ShopModule.ts`
3. 复制 `FeatureUIViewTemplate.ts` 为 `UIShop.ts`
4. 把类名、注册名、字段和按钮逻辑改成自己的
5. 再把 `ShopModule` 注册到启动器里
