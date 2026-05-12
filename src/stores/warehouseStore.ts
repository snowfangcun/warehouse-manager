import { create } from 'zustand'
import type { Warehouse, Location } from '../types'
import { getStorageService, generateId, getNow } from '../services/storageService'

interface WarehouseState {
  warehouses: Warehouse[]
  locations: Location[]
  loadWarehouses: () => void
  addWarehouse: (warehouse: Omit<Warehouse, 'id' | 'createdAt'>) => void
  updateWarehouse: (id: string, data: Partial<Warehouse>) => void
  removeWarehouse: (id: string) => void
  loadLocations: () => void
  addLocation: (location: Omit<Location, 'id'>) => void
  updateLocation: (id: string, data: Partial<Location>) => void
  removeLocation: (id: string) => void
}

export const useWarehouseStore = create<WarehouseState>((set, get) => ({
  warehouses: [],
  locations: [],

  loadWarehouses: () => {
    const service = getStorageService()
    const warehouses = service.getData('warehouses')
    set({ warehouses })
  },

  addWarehouse: (warehouse) => {
    const newWarehouse: Warehouse = {
      ...warehouse,
      id: generateId(),
      createdAt: getNow(),
    }
    const service = getStorageService()
    const warehouses = [...service.getData('warehouses'), newWarehouse]
    service.setData('warehouses', warehouses)
    set({ warehouses })
  },

  updateWarehouse: (id, data) => {
    const service = getStorageService()
    const warehouses = service.getData('warehouses').map((w) =>
      w.id === id ? { ...w, ...data } : w
    )
    service.setData('warehouses', warehouses)
    set({ warehouses })
  },

  removeWarehouse: (id) => {
    const service = getStorageService()
    const warehouses = service.getData('warehouses').filter((w) => w.id !== id)
    service.setData('warehouses', warehouses)
    set({ warehouses })
  },

  loadLocations: () => {
    const service = getStorageService()
    const locations = service.getData('locations')
    set({ locations })
  },

  addLocation: (location) => {
    const newLocation: Location = {
      ...location,
      id: generateId(),
    }
    const service = getStorageService()
    const locations = [...service.getData('locations'), newLocation]
    service.setData('locations', locations)
    set({ locations })
  },

  updateLocation: (id, data) => {
    const service = getStorageService()
    const locations = service.getData('locations').map((l) =>
      l.id === id ? { ...l, ...data } : l
    )
    service.setData('locations', locations)
    set({ locations })
  },

  removeLocation: (id) => {
    const service = getStorageService()
    const locations = service.getData('locations').filter((l) => l.id !== id)
    service.setData('locations', locations)
    set({ locations })
  },
}))