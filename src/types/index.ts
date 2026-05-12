export interface GoodsCategory {
  id: string
  name: string
  parentId: string | null
  description: string
  createdAt: string
}

export interface Goods {
  id: string
  name: string
  categoryId: string
  sku: string
  unit: string
  price: number
  description: string
  createdAt: string
  updatedAt: string
}

export interface Warehouse {
  id: string
  name: string
  location: string
  description: string
  totalLocations: number
  createdAt: string
}

export interface Location {
  id: string
  warehouseId: string
  code: string
  status: 'active' | 'inactive' | 'full'
  capacity: number
  description: string
}

export interface Inventory {
  id: string
  goodsId: string
  locationId: string
  quantity: number
  batchNo: string
  updatedAt: string
}

export interface InboundOrder {
  id: string
  orderNo: string
  operator: string
  status: 'pending' | 'completed'
  createdAt: string
  remark: string
}

export interface InboundItem {
  id: string
  orderId: string
  goodsId: string
  locationId: string
  quantity: number
  batchNo: string
}

export interface OutboundOrder {
  id: string
  orderNo: string
  operator: string
  status: 'pending' | 'completed'
  createdAt: string
  remark: string
}

export interface OutboundItem {
  id: string
  orderId: string
  goodsId: string
  locationId: string
  quantity: number
}

export interface InventoryTask {
  id: string
  taskNo: string
  warehouseId: string
  status: 'pending' | 'in_progress' | 'completed'
  assignee: string
  createdAt: string
  completedAt: string
}

export interface InventoryRecord {
  id: string
  taskId: string
  locationId: string
  goodsId: string
  systemQuantity: number
  actualQuantity: number
  difference: number
  status: 'pending' | 'matched' | 'mismatched'
  remark: string
}

export interface StorageSchema {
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