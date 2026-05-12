## 1. 架构设计

```mermaid
graph TD
    A["展示层 (React + TypeScript)"] --> B["状态管理层 (Zustand)"]
    B --> C["数据访问层 (localStorage)"]
    A --> D["路由层 (React Router)"]
    D --> A
    C --> E["本地持久化"]
    subgraph F["UI组件库"]
        G["Ant Design 组件"]
        H["ECharts 图表"]
        I["自定义业务组件"]
    end
    A --> F
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite
- **UI 组件库**：Ant Design 5.x（成熟的企业级组件库，适合后台管理系统）
- **状态管理**：Zustand（轻量、简洁的状态管理方案）
- **路由**：React Router v6
- **图表**：ECharts（可视化报表）
- **数据持久化**：localStorage（模拟数据库，无需后端服务）
- **初始化工具**：Vite
- **包管理器**：pnpm

## 3. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 仪表盘 | 库存概览与出入库动态 |
| `/goods` | 货物管理 | 货物类别与货物列表管理 |
| `/warehouse` | 仓库管理 | 仓库与库位管理 |
| `/inbound` | 入库管理 | 新增入库与入库记录 |
| `/inbound/new` | 新增入库单 | 入库操作表单 |
| `/outbound` | 出库管理 | 新增出库与出库记录 |
| `/outbound/new` | 新增出库单 | 出库操作表单 |
| `/inventory` | 盘点管理 | 盘点任务与录入 |
| `/reports` | 查询统计 | 库存查询、流水与报表 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    GoodsCategory {
        string id PK
        string name
        string parentId FK
        string description
        string createdAt
    }
    Goods {
        string id PK
        string name
        string categoryId FK
        string sku
        string unit
        number price
        string description
        string createdAt
        string updatedAt
    }
    Warehouse {
        string id PK
        string name
        string location
        string description
        number totalLocations
        string createdAt
    }
    Location {
        string id PK
        string warehouseId FK
        string code
        string status
        number capacity
        string description
    }
    Inventory {
        string id PK
        string goodsId FK
        string locationId FK
        number quantity
        string batchNo
        string updatedAt
    }
    InboundOrder {
        string id PK
        string orderNo
        string operator
        string status
        string createdAt
        string remark
    }
    InboundItem {
        string id PK
        string orderId FK
        string goodsId FK
        string locationId FK
        number quantity
        string batchNo
    }
    OutboundOrder {
        string id PK
        string orderNo
        string operator
        string status
        string createdAt
        string remark
    }
    OutboundItem {
        string id PK
        string orderId FK
        string goodsId FK
        string locationId FK
        number quantity
    }
    InventoryTask {
        string id PK
        string taskNo
        string warehouseId FK
        string status
        string assignee
        string createdAt
        string completedAt
    }
    InventoryRecord {
        string id PK
        string taskId FK
        string locationId FK
        string goodsId FK
        number systemQuantity
        number actualQuantity
        number difference
        string status
        string remark
    }

    GoodsCategory ||--o{ Goods : "包含"
    Warehouse ||--o{ Location : "包含"
    Location ||--o{ Inventory : "存放"
    Goods ||--o{ Inventory : "库存"
    InboundOrder ||--o{ InboundItem : "包含明细"
    OutboundOrder ||--o{ OutboundItem : "包含明细"
    InventoryTask ||--o{ InventoryRecord : "包含记录"
    Goods ||--o{ InboundItem : "关联"
    Goods ||--o{ OutboundItem : "关联"
    Location ||--o{ InboundItem : "关联"
    Location ||--o{ OutboundItem : "关联"
    Location ||--o{ InventoryRecord : "关联"
    Goods ||--o{ InventoryRecord : "关联"
```

### 4.2 数据存储方案

所有数据存储在 localStorage 中，通过封装的 `StorageService` 提供 CRUD 操作，以 JSON 序列化方式存储。每个数据表对应一个 localStorage key。

```typescript
interface StorageSchema {
  goods_categories: GoodsCategory[]
  goods: Goods[]
  warehouses: Warehouse[]
  locations: Location[]
  inventory: Inventory[]
  inbound_orders: InboundOrder[]
  inbound_items: InboundItem[]
  outbound_orders: OutboundOrder[]
  outbound_items: OutboundItem[]
  inventory_tasks: InventoryTask[]
  inventory_records: InventoryRecord[]
}
```

## 5. 项目目录结构

```
warehouse-manager/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.tsx                  # 入口文件
│   ├── App.tsx                   # 根组件
│   ├── routes.tsx                # 路由配置
│   ├── types/                    # TypeScript 类型定义
│   │   └── index.ts
│   ├── stores/                   # Zustand 状态管理
│   │   ├── goodsStore.ts
│   │   ├── warehouseStore.ts
│   │   ├── inventoryStore.ts
│   │   └── orderStore.ts
│   ├── services/                 # 数据服务层
│   │   └── storageService.ts
│   ├── components/               # 通用组件
│   │   ├── Layout/
│   │   ├── StatCard/
│   │   └── ...
│   ├── pages/                    # 页面组件
│   │   ├── Dashboard/
│   │   ├── Goods/
│   │   ├── Warehouse/
│   │   ├── Inbound/
│   │   ├── Outbound/
│   │   ├── Inventory/
│   │   └── Reports/
│   └── utils/                    # 工具函数
│       └── index.ts
```