import { create } from 'zustand'
import type { InboundOrder, InboundItem, OutboundOrder, OutboundItem, Inventory } from '../types'
import { getStorageService, generateId, getNow } from '../services/storageService'

function generateOrderNo(prefix: 'IN' | 'OUT'): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const dateStr = `${y}${m}${d}`
  const prefixFull = `${prefix}${dateStr}`

  const service = getStorageService()
  const table = prefix === 'IN' ? 'inbound_orders' : 'outbound_orders'
  const orders = service.getData(table)

  let maxSeq = 0
  for (const order of orders) {
    if (order.orderNo.startsWith(prefixFull)) {
      const seq = parseInt(order.orderNo.slice(prefixFull.length), 10)
      if (!isNaN(seq) && seq > maxSeq) {
        maxSeq = seq
      }
    }
  }

  const seq = String(maxSeq + 1).padStart(3, '0')
  return `${prefixFull}${seq}`
}

interface OrderState {
  inboundOrders: InboundOrder[]
  inboundItems: InboundItem[]
  outboundOrders: OutboundOrder[]
  outboundItems: OutboundItem[]
  loadInboundOrders: () => void
  createInboundOrder: (
    order: Omit<InboundOrder, 'id' | 'orderNo' | 'status' | 'createdAt'>,
    items: Omit<InboundItem, 'id' | 'orderId'>[]
  ) => void
  loadOutboundOrders: () => void
  createOutboundOrder: (
    order: Omit<OutboundOrder, 'id' | 'orderNo' | 'status' | 'createdAt'>,
    items: Omit<OutboundItem, 'id' | 'orderId'>[]
  ) => void
}

export const useOrderStore = create<OrderState>((set, get) => ({
  inboundOrders: [],
  inboundItems: [],
  outboundOrders: [],
  outboundItems: [],

  loadInboundOrders: () => {
    const service = getStorageService()
    const inboundOrders = service.getData('inbound_orders')
    const inboundItems = service.getData('inbound_items')
    set({ inboundOrders, inboundItems })
  },

  createInboundOrder: (order, items) => {
    const service = getStorageService()
    const orderNo = generateOrderNo('IN')
    const now = getNow()

    const newOrder: InboundOrder = {
      ...order,
      id: generateId(),
      orderNo,
      status: 'pending',
      createdAt: now,
    }

    const newItems: InboundItem[] = items.map((item) => ({
      ...item,
      id: generateId(),
      orderId: newOrder.id,
    }))

    const inventory = service.getData('inventory')
    const updatedInventory = [...inventory]

    for (const item of newItems) {
      const existing = updatedInventory.find(
        (inv) => inv.goodsId === item.goodsId && inv.locationId === item.locationId
      )
      if (existing) {
        existing.quantity += item.quantity
        existing.updatedAt = now
      } else {
        const newInv: Inventory = {
          id: generateId(),
          goodsId: item.goodsId,
          locationId: item.locationId,
          quantity: item.quantity,
          batchNo: item.batchNo,
          updatedAt: now,
        }
        updatedInventory.push(newInv)
      }
    }

    const inboundOrders = [...service.getData('inbound_orders'), newOrder]
    const inboundItems = [...service.getData('inbound_items'), ...newItems]

    service.setData('inbound_orders', inboundOrders)
    service.setData('inbound_items', inboundItems)
    service.setData('inventory', updatedInventory)

    set({ inboundOrders, inboundItems })
  },

  loadOutboundOrders: () => {
    const service = getStorageService()
    const outboundOrders = service.getData('outbound_orders')
    const outboundItems = service.getData('outbound_items')
    set({ outboundOrders, outboundItems })
  },

  createOutboundOrder: (order, items) => {
    const service = getStorageService()
    const orderNo = generateOrderNo('OUT')
    const now = getNow()

    const newOrder: OutboundOrder = {
      ...order,
      id: generateId(),
      orderNo,
      status: 'pending',
      createdAt: now,
    }

    const newItems: OutboundItem[] = items.map((item) => ({
      ...item,
      id: generateId(),
      orderId: newOrder.id,
    }))

    const inventory = service.getData('inventory')
    const updatedInventory = [...inventory]

    for (const item of newItems) {
      const existing = updatedInventory.find(
        (inv) => inv.goodsId === item.goodsId && inv.locationId === item.locationId
      )
      if (existing) {
        existing.quantity -= item.quantity
        existing.updatedAt = now
      }
    }

    const outboundOrders = [...service.getData('outbound_orders'), newOrder]
    const outboundItems = [...service.getData('outbound_items'), ...newItems]

    service.setData('outbound_orders', outboundOrders)
    service.setData('outbound_items', outboundItems)
    service.setData('inventory', updatedInventory)

    set({ outboundOrders, outboundItems })
  },
}))