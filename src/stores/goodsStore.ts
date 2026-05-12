import { create } from 'zustand'
import type { GoodsCategory, Goods } from '../types'
import { getStorageService, generateId, getNow } from '../services/storageService'

interface GoodsState {
  categories: GoodsCategory[]
  goodsList: Goods[]
  loadCategories: () => void
  addCategory: (category: Omit<GoodsCategory, 'id' | 'createdAt'>) => void
  updateCategory: (id: string, data: Partial<GoodsCategory>) => void
  removeCategory: (id: string) => void
  loadGoods: () => void
  addGoods: (goods: Omit<Goods, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateGoods: (id: string, data: Partial<Goods>) => void
  removeGoods: (id: string) => void
}

export const useGoodsStore = create<GoodsState>((set, get) => ({
  categories: [],
  goodsList: [],

  loadCategories: () => {
    const service = getStorageService()
    const categories = service.getData('goods_categories')
    set({ categories })
  },

  addCategory: (category) => {
    const newCategory: GoodsCategory = {
      ...category,
      id: generateId(),
      createdAt: getNow(),
    }
    const service = getStorageService()
    const categories = [...service.getData('goods_categories'), newCategory]
    service.setData('goods_categories', categories)
    set({ categories })
  },

  updateCategory: (id, data) => {
    const service = getStorageService()
    const categories = service.getData('goods_categories').map((c) =>
      c.id === id ? { ...c, ...data } : c
    )
    service.setData('goods_categories', categories)
    set({ categories })
  },

  removeCategory: (id) => {
    const service = getStorageService()
    const categories = service.getData('goods_categories').filter((c) => c.id !== id)
    service.setData('goods_categories', categories)
    set({ categories })
  },

  loadGoods: () => {
    const service = getStorageService()
    const goodsList = service.getData('goods')
    set({ goodsList })
  },

  addGoods: (goods) => {
    const now = getNow()
    const newGoods: Goods = {
      ...goods,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    }
    const service = getStorageService()
    const goodsList = [...service.getData('goods'), newGoods]
    service.setData('goods', goodsList)
    set({ goodsList })
  },

  updateGoods: (id, data) => {
    const now = getNow()
    const service = getStorageService()
    const goodsList = service.getData('goods').map((g) =>
      g.id === id ? { ...g, ...data, updatedAt: now } : g
    )
    service.setData('goods', goodsList)
    set({ goodsList })
  },

  removeGoods: (id) => {
    const service = getStorageService()
    const goodsList = service.getData('goods').filter((g) => g.id !== id)
    service.setData('goods', goodsList)
    set({ goodsList })
  },
}))