import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Product } from './productSlice'

export interface CartItem extends Product {
  cartItemId: string
  quantity: number
  selectedSize: string
  selectedColor: string
}

interface CartState {
  items: CartItem[]
  totalItems: number
  totalPrice: number
}

const loadCartFromStorage = (): CartItem[] => {
  try {
    const raw = localStorage.getItem('cart')
    if (!raw) return []
    return JSON.parse(raw) as CartItem[]
  } catch (e) {
    return []
  }
}

const saveCartToStorage = (items: CartItem[]) => {
  try {
    localStorage.setItem('cart', JSON.stringify(items))
  } catch (e) {
    // ignore
  }
}

const initialItems = typeof window !== 'undefined' ? loadCartFromStorage() : []

const initialState: CartState = {
  items: initialItems,
  totalItems: initialItems.reduce((s, i) => s + i.quantity, 0),
  totalPrice: initialItems.reduce((s, i) => s + i.price * i.quantity, 0),
}

const calculateTotals = (items: CartItem[]) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return { totalItems, totalPrice }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (
      state,
      action: PayloadAction<{
        product: Product
        quantity: number
        selectedSize: string
        selectedColor: string
      }>
    ) => {
      const { product, quantity, selectedSize, selectedColor } = action.payload
      const existingItem = state.items.find(
        (item) =>
          item.id === product.id &&
          item.selectedSize === selectedSize &&
          item.selectedColor === selectedColor
      )

      if (existingItem) {
        existingItem.quantity += quantity
      } else {
        state.items.push({
          ...product,
          cartItemId: `${product.id}-${Date.now()}`,
          quantity,
          selectedSize,
          selectedColor,
        })
      }

      const { totalItems, totalPrice } = calculateTotals(state.items)
      state.totalItems = totalItems
      state.totalPrice = totalPrice
      saveCartToStorage(state.items)
    },

    updateQuantity: (
      state,
      action: PayloadAction<{
        cartItemId: string
        quantity: number
      }>
    ) => {
      const { cartItemId, quantity } = action.payload
      const item = state.items.find((i) => i.cartItemId === cartItemId)
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter((i) => i.cartItemId !== cartItemId)
        } else {
          item.quantity = quantity
        }
      }

      const { totalItems, totalPrice } = calculateTotals(state.items)
      state.totalItems = totalItems
      state.totalPrice = totalPrice
      saveCartToStorage(state.items)
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.cartItemId !== action.payload)
      const { totalItems, totalPrice } = calculateTotals(state.items)
      state.totalItems = totalItems
      state.totalPrice = totalPrice
      saveCartToStorage(state.items)
    },

    clearCart: (state) => {
      state.items = []
      state.totalItems = 0
      state.totalPrice = 0
      saveCartToStorage(state.items)
    },
  },
})

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions
export default cartSlice.reducer
