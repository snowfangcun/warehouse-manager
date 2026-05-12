import { create } from 'zustand'
import type { Inventory, InventoryTask, InventoryRecord } from '../types'
import { getStorageService, generateId, getNow } from '../services/storageService'

function generateTaskNo(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const dateStr = `${y}${m}${d}`
  const prefix = `PD${dateStr}`

  const service = getStorageService()
  const tasks = service.getData('inventory_tasks')

  let maxSeq = 0
  for (const task of tasks) {
    if (task.taskNo.startsWith(prefix)) {
      const seq = parseInt(task.taskNo.slice(prefix.length), 10)
      if (!isNaN(seq) && seq > maxSeq) {
        maxSeq = seq
      }
    }
  }

  const seq = String(maxSeq + 1).padStart(3, '0')
  return `${prefix}${seq}`
}

interface InventoryState {
  inventoryList: Inventory[]
  inventoryTasks: InventoryTask[]
  inventoryRecords: InventoryRecord[]
  loadInventory: () => void
  loadTasks: () => void
  createTask: (task: Omit<InventoryTask, 'id' | 'taskNo' | 'status' | 'createdAt' | 'completedAt'>) => void
  startTask: (id: string) => void
  completeTask: (id: string) => void
  addRecord: (record: Omit<InventoryRecord, 'id' | 'difference' | 'status'>) => void
  loadRecordsByTask: (taskId: string) => void
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  inventoryList: [],
  inventoryTasks: [],
  inventoryRecords: [],

  loadInventory: () => {
    const service = getStorageService()
    const inventoryList = service.getData('inventory')
    set({ inventoryList })
  },

  loadTasks: () => {
    const service = getStorageService()
    const inventoryTasks = service.getData('inventory_tasks')
    set({ inventoryTasks })
  },

  createTask: (task) => {
    const newTask: InventoryTask = {
      ...task,
      id: generateId(),
      taskNo: generateTaskNo(),
      status: 'pending',
      createdAt: getNow(),
      completedAt: '',
    }
    const service = getStorageService()
    const inventoryTasks = [...service.getData('inventory_tasks'), newTask]
    service.setData('inventory_tasks', inventoryTasks)
    set({ inventoryTasks })
  },

  startTask: (id) => {
    const service = getStorageService()
    const inventoryTasks = service.getData('inventory_tasks').map((t) =>
      t.id === id ? { ...t, status: 'in_progress' as const } : t
    )
    service.setData('inventory_tasks', inventoryTasks)
    set({ inventoryTasks })
  },

  completeTask: (id) => {
    const now = getNow()
    const service = getStorageService()
    const inventoryTasks = service.getData('inventory_tasks').map((t) =>
      t.id === id ? { ...t, status: 'completed' as const, completedAt: now } : t
    )
    service.setData('inventory_tasks', inventoryTasks)
    set({ inventoryTasks })
  },

  addRecord: (record) => {
    const difference = record.actualQuantity - record.systemQuantity
    const status = difference === 0 ? 'matched' : 'mismatched'
    const newRecord: InventoryRecord = {
      ...record,
      id: generateId(),
      difference,
      status,
    }
    const service = getStorageService()
    const inventoryRecords = [...service.getData('inventory_records'), newRecord]
    service.setData('inventory_records', inventoryRecords)
    set({ inventoryRecords })
  },

  loadRecordsByTask: (taskId) => {
    const service = getStorageService()
    const allRecords = service.getData('inventory_records')
    const inventoryRecords = allRecords.filter((r) => r.taskId === taskId)
    set({ inventoryRecords })
  },
}))