import type { Item, StoreInfo } from '../types'

export const MENU: Item[] = [
  { id: 1, code: '101', name: 'Tapsilog', alt: 'beef tapa', price: 120, cat: 'Silog', unit: 'pc', stock: 30 },
  { id: 2, code: '102', name: 'Longsilog', alt: 'longganisa', price: 95, cat: 'Silog', unit: 'pc', stock: 30 },
  { id: 3, code: '103', name: 'Tocilog', alt: 'tocino', price: 99, cat: 'Silog', unit: 'pc', stock: 30 },
  { id: 4, code: '104', name: 'Bangsilog', alt: 'bangus milkfish', price: 110, cat: 'Silog', unit: 'pc', stock: 25 },
  { id: 5, code: '105', name: 'Chicken Adobo', alt: 'manok', price: 105, cat: 'Ulam', unit: 'pc', stock: 25 },
  { id: 6, code: '106', name: 'Pork Sinigang', alt: 'baboy sabaw', price: 140, cat: 'Ulam', unit: 'pc', stock: 20 },
  { id: 7, code: '107', name: 'Kare-Kare', alt: 'oxtail', price: 185, cat: 'Ulam', unit: 'pc', stock: 15 },
  { id: 8, code: '108', name: 'Lechon Kawali', alt: 'pork crispy', price: 150, cat: 'Ulam', unit: 'pc', stock: 20 },
  { id: 9, code: '109', name: 'Pancit Canton', price: 85, cat: 'Pansit', unit: 'pc', stock: 25 },
  { id: 10, code: '110', name: 'Pancit Bihon', price: 80, cat: 'Pansit', unit: 'pc', stock: 25 },
  { id: 11, code: '111', name: 'Lugaw with Egg', alt: 'goto', price: 55, cat: 'Pansit', unit: 'pc', stock: 30 },
  { id: 12, code: '112', name: 'Halo-Halo', price: 90, cat: 'Panghimagas', unit: 'pc', stock: 20 },
  { id: 13, code: '113', name: 'Leche Flan', price: 60, cat: 'Panghimagas', unit: 'pc', stock: 12 },
  { id: 14, code: '114', name: 'Turon (2 pcs)', alt: 'saging banana', price: 35, cat: 'Panghimagas', unit: 'pc', stock: 40 },
  { id: 15, code: '115', name: 'Extra Rice', alt: 'kanin', price: 20, cat: 'Add-ons', unit: 'pc', stock: 100 },
  { id: 16, code: '116', name: "Sago't Gulaman", price: 35, cat: 'Inumin', unit: 'pc', stock: 40 },
  { id: 17, code: '117', name: 'Iced Tea', price: 40, cat: 'Inumin', unit: 'pc', stock: 40 },
  { id: 18, code: '118', name: 'Buko Juice', alt: 'coconut', price: 45, cat: 'Inumin', unit: 'pc', stock: 30 },
  { id: 19, code: '119', name: 'Coke Mismo', price: 25, cat: 'Inumin', unit: 'pc', stock: 48 },
  { id: 20, code: '120', name: 'Bottled Water', alt: 'tubig', price: 20, cat: 'Inumin', unit: 'pc', stock: 60 },
  { id: 21, code: '121', name: 'Bigas', alt: 'rice', price: 55, cat: 'Sari-sari', unit: 'kg', stock: 80 },
  { id: 22, code: '122', name: 'Asukal', alt: 'sugar', price: 85, cat: 'Sari-sari', unit: 'kg', stock: 40 },
  { id: 23, code: '123', name: 'Asin', alt: 'salt', price: 30, cat: 'Sari-sari', unit: 'kg', stock: 20 },
  { id: 24, code: '124', name: 'Itlog', alt: 'egg', price: 10, cat: 'Sari-sari', unit: 'pc', stock: 90 },
  { id: 25, code: '125', name: 'Mantika (500 ml)', alt: 'cooking oil', price: 62, cat: 'Sari-sari', unit: 'pc', stock: 24 },
  { id: 26, code: '126', name: 'Sardinas', alt: 'sardines', price: 24, cat: 'Sari-sari', unit: 'pc', stock: 36 },
  { id: 27, code: '127', name: 'Instant Noodles', alt: 'mami', price: 16, cat: 'Sari-sari', unit: 'pc', stock: 60 },
  { id: 28, code: '128', name: 'Kape Sachet', alt: 'coffee', price: 9, cat: 'Sari-sari', unit: 'pc', stock: 100 },
]

export const DEFAULT_STORE: StoreInfo = {
  name: 'Smart POS',
  address: 'Lagay ang address dito',
  phone: '',
  footer: 'Salamat po! Balik po ulit.',
}

export const ALL_CATEGORIES = ['Lahat', ...Array.from(new Set(MENU.map((m) => m.cat)))]
