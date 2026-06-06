# FlowCraft 低代码平台

FlowCraft 是一个基于 React + TypeScript 的 PC 端低代码搭建器示例。当前重点能力是通过可视化拖拽配置一个「搜索表单联动指标卡片与数据表格」的页面，并支持数据模型切换、Schema 编辑、模型预览和独立预览页。

项目不是一个静态展示页，而是一个可编辑的低代码工作台：左侧拖拽组件，中间画布编排，右侧配置属性，顶部切换数据模型、查看模型、编辑 Schema，并可打开预览态验证搜索表单和表格联动。

## 技术栈

- React 19
- TypeScript
- Vite
- Less
- Ant Design
- Monaco Editor
- lucide-react
- ESLint

## 功能概览

- 组件面板：按「布局组件」和「表单控件」分组展示可拖拽组件。
- 画布编排：布局组件支持拖拽到画布并按拖入顺序插入。
- 画布排序：画布中的组件支持拖拽手柄调整上下顺序，并提供插入指示器。
- 表单插槽：表单容器内可以拖入输入框、下拉框等筛选项。
- 插槽排序：表单容器内的表单项支持拖拽调整顺序。
- 自动滚动：拖拽组件时靠近画布滚动区域顶部或底部会自动滚动。
- 图层面板：使用 Ant Design Tree 展示当前组件层级。
- 属性配置：选中组件后可在右侧配置标题、筛选字段、表格列、指标等。
- 数据模型：内置客户经营模型、订单履约模型，支持模型切换。
- 模型预览：可查看当前模型的字段、筛选项、指标和样例数据。
- Schema 编辑：使用 Monaco Editor 在模态框中编辑 JSON Schema，保存前有谨慎修改提醒。
- 独立预览：点击「预览」会新开页面，表单搜索联动指标与表格展示。
- 表格分页：数据超过 10 条时自动显示分页。

## 快速开始

```bash
npm install
npm run dev
```

默认 Vite 会启动本地开发服务，终端会输出类似：

```bash
Local: http://localhost:5173/
```

如果端口被占用，Vite 会自动尝试下一个端口。

## 常用命令

```bash
# 启动开发服务
npm run dev

# 类型检查并打包
npm run build

# 运行 ESLint
npm run lint

# 预览生产构建产物
npm run preview
```

## 目录结构

```text
lowcode-platform
├── public/                 # 静态资源
├── src/
│   ├── components/         # 编辑器与渲染组件
│   ├── data/               # 组件注册表与数据模型
│   ├── utils/              # 数据处理、格式化、存储、拖拽滚动工具
│   ├── App.tsx             # 应用入口与编辑器主状态
│   ├── App.less            # 主样式
│   ├── index.css           # 全局基础样式
│   ├── main.tsx            # React 挂载入口
│   └── types.ts            # 核心类型定义
├── eslint.config.ts        # ESLint 配置
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 配置
└── package.json
```

## 核心模块说明

### `src/App.tsx`

编辑器主容器，负责维护低代码页面的核心状态：

- `elements`：当前画布组件树。
- `selectedId`：当前选中的组件 ID。
- `modelId`：当前数据模型 ID。
- `schema`：由 `modelId` 和 `elements` 组合出的预览 Schema。

主要职责：

- 插入布局组件。
- 向表单容器插入表单控件。
- 更新选中组件属性。
- 删除、复制、重置组件。
- 顶层组件排序。
- 表单插槽内部排序。
- 切换数据模型并重映射组件配置。
- 保存 Schema 到本地并打开预览页。

### `src/components/BuilderCanvas.tsx`

编辑态画布组件，负责：

- 接收左侧布局组件拖入。
- 渲染画布中的顶层组件。
- 通过拖拽手柄调整顶层组件顺序。
- 展示清晰的释放位置指示器。
- 拖拽靠近滚动边界时触发自动滚动。

当前拖拽排序使用自定义 pointer/mouse 事件实现，避免表单控件、Ant Design 组件和原生 HTML5 drag 行为互相干扰。

### `src/components/ElementRenderer.tsx`

低代码组件统一渲染器。根据 `element.type` 分发到不同渲染块：

- `searchForm`：搜索表单容器。
- `textInput`：文本筛选控件。
- `selectInput`：枚举筛选控件。
- `stats`：指标卡片。
- `dataTable`：数据表格。

搜索表单容器内部提供一个 slot，可以拖入表单控件，也可以拖动已有表单项调整顺序。

### `src/components/PropertiesPanel.tsx`

右侧属性面板。根据当前选中组件的类型展示可配置项，例如：

- 表单容器标题、按钮文案。
- 输入框/下拉框绑定的数据字段、标签、占位文案。
- 指标卡片展示哪些指标。
- 表格展示哪些字段列。

### `src/components/LayersPanel.tsx`

图层面板，使用 Ant Design Tree 渲染组件树。表单容器下的输入框、下拉框会作为子节点展示。

### `src/components/SchemaEditorModal.tsx`

Schema 编辑模态框，使用 Monaco Editor 编辑 JSON。

保存逻辑会校验：

- JSON 格式必须正确。
- Schema 必须包含 `modelId`。
- Schema 必须包含 `elements` 数组。

保存前会弹出二次确认，提醒谨慎修改。

### `src/components/PreviewPage.tsx`

独立预览页。编辑器点击「预览」时，会将当前 Schema 写入本地存储，并打开 `/preview`。

预览页会：

- 读取本地保存的 Schema。
- 根据 `modelId` 找到数据模型。
- 渲染配置好的组件树。
- 让表单输入实时联动指标卡片和表格数据。

## 组件体系

组件定义集中在 `src/data/componentRegistry.ts`。

当前内置组件：

| 类型 | 名称 | 作用域 | 说明 |
| --- | --- | --- | --- |
| `searchForm` | 表单容器 | layout | 承载输入框、下拉框等筛选控件 |
| `dataTable` | 数据表格 | layout | 选择维度和指标作为表格列 |
| `stats` | 指标卡片 | layout | 选择模型指标进行聚合展示 |
| `textInput` | 输入框 | formControl | 文本筛选控件，只能拖入表单容器 |
| `selectInput` | 下拉框 | formControl | 枚举筛选控件，只能拖入表单容器 |

组件配置结构：

```ts
export type ComponentConfig = {
  type: ComponentType
  name: string
  description: string
  icon: LucideIcon
  defaults: ElementProps
  scope: 'layout' | 'formControl'
}
```

画布节点结构：

```ts
export type LowcodeElement = {
  id: string
  type: ComponentType
  props: ElementProps
  children?: LowcodeElement[]
}
```

其中：

- `layout` 组件可以拖到画布。
- `formControl` 组件只能拖入 `searchForm` 的插槽。
- `children` 用于表达表单容器内的筛选控件层级。

## 数据模型

数据模型定义集中在 `src/data/dataModels.ts`。

当前内置模型：

- `customer`：客户经营模型。
- `order`：订单履约模型。

数据模型结构：

```ts
export type DataModel = {
  id: string
  name: string
  description: string
  primaryKey: string
  fields: DataField[]
  filters: FilterField[]
  metrics: MetricDefinition[]
  records: DataRecord[]
}
```

### 字段 `fields`

字段用于描述表格可展示的列，区分维度和指标：

```ts
export type DataField = {
  key: string
  label: string
  kind: 'dimension' | 'measure'
  dataType: 'string' | 'number' | 'date'
}
```

### 筛选项 `filters`

筛选项用于驱动搜索表单控件：

```ts
export type FilterField = {
  key: string
  label: string
  control: 'text' | 'select'
  placeholder?: string
  options?: string[]
}
```

### 指标 `metrics`

指标用于驱动指标卡片展示：

```ts
export type MetricDefinition = {
  key: string
  label: string
  aggregation: 'count' | 'sum' | 'average'
  field?: string
  format?: 'number' | 'currency' | 'percent'
}
```

## 搜索联动逻辑

搜索联动主要由 `src/utils/modelData.ts` 处理。

基本流程：

1. 预览页维护 `searchValues`。
2. 表单控件变化时调用 `onSearchChange`。
3. `filterRecords(model, searchValues)` 过滤模型记录。
4. 指标卡片基于过滤后的数据聚合。
5. 表格基于过滤后的数据展示。

也就是说，搜索表单、指标卡片、表格共享同一份过滤结果。

## Schema 结构

预览 Schema 类型定义在 `src/types.ts`：

```ts
export type PreviewSchema = {
  app: string
  version: string
  modelId: string
  elements: LowcodeElement[]
}
```

示例：

```json
{
  "app": "客户管理查询页",
  "version": "1.0.0",
  "modelId": "customer",
  "elements": [
    {
      "id": "searchForm-1",
      "type": "searchForm",
      "props": {
        "title": "查询条件",
        "submitText": "查询",
        "resetText": "重置"
      },
      "children": [
        {
          "id": "textInput-1",
          "type": "textInput",
          "props": {
            "field": "customer",
            "label": "客户名称",
            "placeholder": "输入关键词"
          }
        }
      ]
    }
  ]
}
```

注意：Schema 编辑器保存时会直接覆盖当前画布结构。修改时请确保：

- `modelId` 能在 `dataModels` 中找到。
- `elements` 是数组。
- 组件 `type` 属于已注册组件。
- 表格列、指标、筛选字段对应当前数据模型中的 key。

## 拖拽设计

项目中存在两类拖拽：

### 从组件面板拖入

使用原生 HTML5 Drag and Drop：

- 布局组件拖入画布。
- 表单控件拖入表单容器 slot。
- 根据落点计算插入位置。

### 已有组件排序

使用自定义 pointer/mouse 事件：

- 顶层画布组件通过左上角手柄拖动排序。
- 表单 slot 内部控件通过左侧手柄拖动排序。
- 拖拽时展示释放位置指示器。
- 拖拽靠近 `.pc-frame` 上下边缘时自动滚动。

自动滚动逻辑位于：

```text
src/utils/autoScroll.ts
```

## 如何新增数据模型

在 `src/data/dataModels.ts` 中向 `dataModels` 数组追加一个对象：

```ts
{
  id: 'product',
  name: '商品分析模型',
  description: '商品、品类、状态、价格与库存',
  primaryKey: 'sku',
  fields: [
    { key: 'sku', label: 'SKU', kind: 'dimension', dataType: 'string' },
    { key: 'name', label: '商品名称', kind: 'dimension', dataType: 'string' },
    { key: 'price', label: '价格', kind: 'measure', dataType: 'number' }
  ],
  filters: [
    { key: 'name', label: '商品名称', control: 'text', placeholder: '输入商品名称' }
  ],
  metrics: [
    { key: 'productCount', label: '商品数', aggregation: 'count', format: 'number' }
  ],
  records: []
}
```

新增后，顶部「数据模型」下拉框会自动出现该模型。

## 如何新增组件

新增组件通常需要改动四处：

1. 在 `src/types.ts` 扩展 `ComponentType`。
2. 在 `src/data/componentRegistry.ts` 注册组件配置。
3. 在 `src/components/ElementRenderer.tsx` 增加渲染分支。
4. 在 `src/components/PropertiesPanel.tsx` 增加属性配置项。

如果是表单控件，请将 `scope` 设置为 `formControl`，并确认它只能拖入表单容器。

## 样式说明

主样式文件：

```text
src/App.less
```

项目只面向 PC 端，布局最小宽度为工作台体验服务。当前样式目标是：

- 信息密度适合后台搭建器。
- 操作区边界清晰。
- 组件插入位置明确。
- Ant Design 控件高度统一。
- 表单 Input 与 Select 在预览态保持一致高度。

## 本地存储

预览 Schema 通过 `src/utils/storage.ts` 写入浏览器本地存储。点击「预览」时：

1. 当前编辑器 Schema 被保存。
2. 新页面打开 `/preview`。
3. 预览页读取保存的 Schema 并渲染。

这适合本地演示。生产环境中可以替换为后端接口保存和读取 Schema。

## 已知说明

- 该项目当前是前端原型，不包含后端保存接口。
- 数据模型使用本地 mock 数据。
- Monaco Editor 和 Ant Design 会让生产包体较大，`npm run build` 时 Vite 可能提示 chunk size warning，这不影响运行。
- 当前主要支持 PC 端，不针对移动端做响应式适配。

## 推荐后续扩展

- 接入后端 Schema 保存、发布和版本管理。
- 为组件增加更细的属性协议和校验。
- 增加撤销、重做能力。
- 增加组件复制到表单 slot 内部的能力。
- 支持更多表单控件，如日期范围、数字区间、多选。
- 支持图表组件，与数据模型指标联动。
- 引入更完整的物料协议，进一步向低代码引擎演进。
