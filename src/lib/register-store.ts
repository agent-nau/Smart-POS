import type { DB as StoredDB, Sale as StoredSale, Held as StoredHeld } from '../types'
import { DB_KEY, loadDB as loadStoredDB, saveDB as saveStoredDB } from './storage'

export type Sale = StoredSale
export type Held = StoredHeld & { disc?: boolean; dineIn?: boolean }
export type DB = Omit<StoredDB, 'sales' | 'held'> & {
  stock: Record<number, number>
  sales: Sale[]
  held: Held[]
}
export const KEY = DB_KEY
export function loadDB(): DB {
  const db = loadStoredDB()
  return { ...db, stock: Object.fromEntries(db.items.map(item => [item.id, item.stock])) }
}
export function saveDB(db: DB): boolean {
  const { stock, ...stored } = db
  return saveStoredDB({ ...stored, items: stored.items.map(item => ({ ...item, stock: stock[item.id] ?? item.stock })) })
}
