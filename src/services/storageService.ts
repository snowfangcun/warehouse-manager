import type {
  GoodsCategory,
  Goods,
  Warehouse,
  Location,
  Inventory,
  InboundOrder,
  InboundItem,
  OutboundOrder,
  OutboundItem,
  InventoryTask,
  InventoryRecord,
  StorageSchema,
} from '../types'

const STORAGE_KEY = 'warehouse_storage_schema'

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

export function getNow(): string {
  return new Date().toISOString()
}

function createSeedData(): StorageSchema {
  const now = getNow()

  const categories: GoodsCategory[] = [
    { id: 'cat_01', name: '电子设备', parentId: null, description: '各类电子设备及配件', createdAt: now },
    { id: 'cat_02', name: '办公用品', parentId: null, description: '日常办公消耗品', createdAt: now },
    { id: 'cat_03', name: '包装材料', parentId: null, description: '产品包装相关材料', createdAt: now },
    { id: 'cat_04', name: '五金工具', parentId: null, description: '五金件及维修工具', createdAt: now },
    { id: 'cat_05', name: '化工原料', parentId: null, description: '化工类原材料及辅料', createdAt: now },
  ]

  const goods: Goods[] = [
    { id: 'g_01', name: '笔记本电脑', categoryId: 'cat_01', sku: 'DZ-001', unit: '台', price: 5999, description: '14英寸轻薄本', createdAt: now, updatedAt: now },
    { id: 'g_02', name: '智能手机', categoryId: 'cat_01', sku: 'DZ-002', unit: '部', price: 3999, description: '5G全网通智能手机', createdAt: now, updatedAt: now },
    { id: 'g_03', name: 'A4打印纸', categoryId: 'cat_02', sku: 'BG-001', unit: '箱', price: 120, description: '70g A4复印纸 500张/包', createdAt: now, updatedAt: now },
    { id: 'g_04', name: '签字笔', categoryId: 'cat_02', sku: 'BG-002', unit: '支', price: 3.5, description: '0.5mm黑色中性笔', createdAt: now, updatedAt: now },
    { id: 'g_05', name: '瓦楞纸箱', categoryId: 'cat_03', sku: 'BZ-001', unit: '个', price: 8, description: '标准瓦楞纸箱 400x300x200mm', createdAt: now, updatedAt: now },
    { id: 'g_06', name: '气泡膜', categoryId: 'cat_03', sku: 'BZ-002', unit: '卷', price: 45, description: '防震气泡膜 50cm宽 100m长', createdAt: now, updatedAt: now },
    { id: 'g_07', name: '螺丝刀套装', categoryId: 'cat_04', sku: 'WJ-001', unit: '套', price: 68, description: '多功能螺丝刀套装 含20个批头', createdAt: now, updatedAt: now },
    { id: 'g_08', name: '活动扳手', categoryId: 'cat_04', sku: 'WJ-002', unit: '把', price: 35, description: '8寸活动扳手 铬钒钢材质', createdAt: now, updatedAt: now },
    { id: 'g_09', name: '工业酒精', categoryId: 'cat_05', sku: 'HG-001', unit: '桶', price: 180, description: '99.9%工业酒精 25L/桶', createdAt: now, updatedAt: now },
    { id: 'g_10', name: '清洁剂', categoryId: 'cat_05', sku: 'HG-002', unit: '瓶', price: 28, description: '多功能工业清洁剂 5L/瓶', createdAt: now, updatedAt: now },
  ]

  const warehouses: Warehouse[] = [
    { id: 'w_01', name: '主仓库', location: '上海市松江区', description: '公司主仓库，用于存放主要物料', totalLocations: 3, createdAt: now },
    { id: 'w_02', name: '备件仓库', location: '上海市浦东新区', description: '备件仓库，用于存放备用物料', totalLocations: 3, createdAt: now },
  ]

  const locations: Location[] = [
    { id: 'loc_01', warehouseId: 'w_01', code: 'A-01', status: 'active', capacity: 1000, description: '主仓库A区01号库位' },
    { id: 'loc_02', warehouseId: 'w_01', code: 'A-02', status: 'active', capacity: 2000, description: '主仓库A区02号库位' },
    { id: 'loc_03', warehouseId: 'w_01', code: 'A-03', status: 'active', capacity: 5000, description: '主仓库A区03号库位' },
    { id: 'loc_04', warehouseId: 'w_02', code: 'B-01', status: 'active', capacity: 800, description: '备件仓库B区01号库位' },
    { id: 'loc_05', warehouseId: 'w_02', code: 'B-02', status: 'active', capacity: 600, description: '备件仓库B区02号库位' },
    { id: 'loc_06', warehouseId: 'w_02', code: 'B-03', status: 'active', capacity: 400, description: '备件仓库B区03号库位' },
  ]

  const inventory: Inventory[] = [
    { id: 'inv_01', goodsId: 'g_01', locationId: 'loc_01', quantity: 50, batchNo: 'B20250501', updatedAt: now },
    { id: 'inv_02', goodsId: 'g_02', locationId: 'loc_01', quantity: 30, batchNo: 'B20250501', updatedAt: now },
    { id: 'inv_03', goodsId: 'g_03', locationId: 'loc_02', quantity: 200, batchNo: 'B20250415', updatedAt: now },
    { id: 'inv_04', goodsId: 'g_04', locationId: 'loc_02', quantity: 500, batchNo: 'B20250420', updatedAt: now },
    { id: 'inv_05', goodsId: 'g_05', locationId: 'loc_03', quantity: 1000, batchNo: 'B20250510', updatedAt: now },
    { id: 'inv_06', goodsId: 'g_06', locationId: 'loc_03', quantity: 300, batchNo: 'B20250510', updatedAt: now },
    { id: 'inv_07', goodsId: 'g_07', locationId: 'loc_04', quantity: 80, batchNo: 'B20250401', updatedAt: now },
    { id: 'inv_08', goodsId: 'g_08', locationId: 'loc_04', quantity: 60, batchNo: 'B20250401', updatedAt: now },
    { id: 'inv_09', goodsId: 'g_09', locationId: 'loc_05', quantity: 40, batchNo: 'B20250505', updatedAt: now },
    { id: 'inv_10', goodsId: 'g_10', locationId: 'loc_05', quantity: 25, batchNo: 'B20250505', updatedAt: now },
  ]

  const inboundOrders: InboundOrder[] = [
    { id: 'in_01', orderNo: 'RK20250501001', operator: '张三', status: 'completed', createdAt: '2026-05-01T09:00:00.000Z', remark: '电子设备到货' },
    { id: 'in_02', orderNo: 'RK20250505001', operator: '李四', status: 'completed', createdAt: '2026-05-05T10:30:00.000Z', remark: '办公用品补货' },
    { id: 'in_03', orderNo: 'RK20250510001', operator: '王五', status: 'pending', createdAt: '2026-05-10T14:00:00.000Z', remark: '包装材料采购入库' },
  ]

  const inboundItems: InboundItem[] = [
    { id: 'ini_01', orderId: 'in_01', goodsId: 'g_01', locationId: 'loc_01', quantity: 50, batchNo: 'B20250501' },
    { id: 'ini_02', orderId: 'in_01', goodsId: 'g_02', locationId: 'loc_01', quantity: 30, batchNo: 'B20250501' },
    { id: 'ini_03', orderId: 'in_02', goodsId: 'g_03', locationId: 'loc_02', quantity: 200, batchNo: 'B20250415' },
    { id: 'ini_04', orderId: 'in_02', goodsId: 'g_04', locationId: 'loc_02', quantity: 500, batchNo: 'B20250420' },
    { id: 'ini_05', orderId: 'in_03', goodsId: 'g_05', locationId: 'loc_03', quantity: 1000, batchNo: 'B20250510' },
    { id: 'ini_06', orderId: 'in_03', goodsId: 'g_06', locationId: 'loc_03', quantity: 300, batchNo: 'B20250510' },
  ]

  const outboundOrders: OutboundOrder[] = [
    { id: 'out_01', orderNo: 'CK20250508001', operator: '赵六', status: 'completed', createdAt: '2026-05-08T16:00:00.000Z', remark: '生产线领料' },
    { id: 'out_02', orderNo: 'CK20250512001', operator: '钱七', status: 'pending', createdAt: '2026-05-12T08:30:00.000Z', remark: '客户订单发货' },
  ]

  const outboundItems: OutboundItem[] = [
    { id: 'outi_01', orderId: 'out_01', goodsId: 'g_07', locationId: 'loc_04', quantity: 10 },
    { id: 'outi_02', orderId: 'out_01', goodsId: 'g_08', locationId: 'loc_04', quantity: 5 },
    { id: 'outi_03', orderId: 'out_02', goodsId: 'g_01', locationId: 'loc_01', quantity: 5 },
    { id: 'outi_04', orderId: 'out_02', goodsId: 'g_02', locationId: 'loc_01', quantity: 10 },
  ]

  const inventoryTasks: InventoryTask[] = []
  const inventoryRecords: InventoryRecord[] = []

  return {
    goods_categories: categories,
    goods,
    warehouses,
    locations,
    inventory,
    inbound_orders: inboundOrders,
    inbound_items: inboundItems,
    outbound_orders: outboundOrders,
    outbound_items: outboundItems,
    inventory_tasks: inventoryTasks,
    inventory_records: inventoryRecords,
  }
}

export class StorageService {
  private key: string

  constructor(key: string) {
    this.key = key
  }

  private getSchema(): StorageSchema | null {
    try {
      const raw = localStorage.getItem(this.key)
      if (!raw) return null
      return JSON.parse(raw) as StorageSchema
    } catch {
      return null
    }
  }

  private setSchema(schema: StorageSchema): void {
    localStorage.setItem(this.key, JSON.stringify(schema))
  }

  getData(): StorageSchema
  getData<K extends keyof StorageSchema>(key: K): StorageSchema[K]
  getData<K extends keyof StorageSchema>(key?: K): StorageSchema | StorageSchema[K] {
    const schema = this.getSchema()
    if (!schema) {
      if (key) {
        return [] as unknown as StorageSchema[K]
      }
      return {} as StorageSchema
    }
    if (key) {
      return schema[key]
    }
    return schema
  }

  setData(schema: StorageSchema): void
  setData<K extends keyof StorageSchema>(key: K, data: StorageSchema[K]): void
  setData<K extends keyof StorageSchema>(keyOrSchema: K | StorageSchema, data?: StorageSchema[K]): void {
    if (typeof keyOrSchema === 'object') {
      this.setSchema(keyOrSchema)
    } else if (data !== undefined) {
      const schema = this.getSchema()
      if (schema) {
        schema[keyOrSchema] = data
        this.setSchema(schema)
      }
    }
  }

  add<K extends keyof StorageSchema>(key: K, item: StorageSchema[K][number]): void {
    const schema = this.getSchema()
    if (schema) {
      const list = schema[key] as Array<StorageSchema[K][number]>
      list.push(item)
      this.setSchema(schema)
    }
  }

  update<K extends keyof StorageSchema>(key: K, id: string, updates: Partial<StorageSchema[K][number]>): void {
    const schema = this.getSchema()
    if (!schema) return
    const list = schema[key] as Array<{ id: string } & Partial<StorageSchema[K][number]>>
    const index = list.findIndex((item) => item.id === id)
    if (index !== -1) {
      list[index] = { ...list[index], ...updates } as typeof list[number]
      this.setSchema(schema)
    }
  }

  remove<K extends keyof StorageSchema>(key: K, id: string): void {
    const schema = this.getSchema()
    if (!schema) return
    const list = schema[key] as Array<{ id: string }>
    ;(schema[key] as unknown as Array<{ id: string }>) = list.filter((item) => item.id !== id)
    this.setSchema(schema)
  }
}

let storageInstance: StorageService | null = null

export function getStorageService(): StorageService {
  if (storageInstance) return storageInstance

  storageInstance = new StorageService(STORAGE_KEY)

  const existing = storageInstance.getData('goods_categories')
  if (!existing || existing.length === 0) {
    const seedData = createSeedData()
    for (const key of Object.keys(seedData) as (keyof StorageSchema)[]) {
      storageInstance.setData(key, seedData[key])
    }
  }

  return storageInstance
}