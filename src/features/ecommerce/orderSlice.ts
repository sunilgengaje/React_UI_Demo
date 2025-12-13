import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { CartItem } from './cartSlice'

export interface Address {
  id: string
  name: string
  phone: string
  email: string
  street: string
  city: string
  state: string
  zipCode: string
  country: string
  isDefault: boolean
}

export interface OrderItem {
  id: string
  name: string
  price: number
  quantity: number
  selectedSize: string
  selectedColor: string
  image: string
}

export interface Order {
  orderId: string
  userId: string
  items: OrderItem[]
  subtotal: number
  tax: number
  shipping: number
  total: number
  shippingAddress: Address
  paymentMethod: string
  paymentStatus: 'pending' | 'completed' | 'failed'
  orderStatus: 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  createdAt: string
  estimatedDelivery: string
}

interface OrderState {
  orders: Order[]
  currentOrder: Order | null
  userAddresses: Address[]
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  userAddresses: [
    {
      id: '1',
      name: 'Home',
      phone: '9876543210',
      email: 'user@example.com',
      street: '123 Main Street, Apt 4B',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001',
      country: 'India',
      isDefault: true,
    },
  ],
}

const generateOrderId = () => {
  return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
}

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    addAddress: (state, action: PayloadAction<Address>) => {
      if (action.payload.isDefault) {
        state.userAddresses.forEach((addr) => (addr.isDefault = false))
      }
      state.userAddresses.push(action.payload)
    },

    updateAddress: (state, action: PayloadAction<Address>) => {
      const index = state.userAddresses.findIndex((addr) => addr.id === action.payload.id)
      if (index !== -1) {
        if (action.payload.isDefault) {
          state.userAddresses.forEach((addr) => (addr.isDefault = false))
        }
        state.userAddresses[index] = action.payload
      }
    },

    setDefaultAddress: (state, action: PayloadAction<string>) => {
      state.userAddresses.forEach((addr) => {
        addr.isDefault = addr.id === action.payload
      })
    },

    createOrder: (
      state,
      action: PayloadAction<{
        items: CartItem[]
        shippingAddress: Address
        paymentMethod: string
        paymentStatus?: 'pending' | 'completed' | 'failed'
      }>
    ) => {
      const { items, shippingAddress, paymentMethod, paymentStatus = 'completed' } = action.payload
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      const tax = Math.round(subtotal * 0.18) // 18% GST
      const shipping = subtotal > 500 ? 0 : 99 // Free shipping over 500

      const orderItems: OrderItem[] = items.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        image: item.image,
      }))

      const order: Order = {
        orderId: generateOrderId(),
        userId: 'user-123', // Will be replaced with actual user ID from auth
        items: orderItems,
        subtotal,
        tax,
        shipping,
        total: subtotal + tax + shipping,
        shippingAddress,
        paymentMethod,
        paymentStatus,
        orderStatus: paymentStatus === 'completed' ? 'confirmed' : 'processing',
        createdAt: new Date().toISOString(),
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      }

      state.orders.push(order)
      state.currentOrder = order
    },

    setCurrentOrder: (state, action: PayloadAction<Order | null>) => {
      state.currentOrder = action.payload
    },
    setOrderStatus: (state, action: PayloadAction<{ orderId: string; status: Order['orderStatus'] }>) => {
      const ord = state.orders.find((o) => o.orderId === action.payload.orderId)
      if (ord) {
        ord.orderStatus = action.payload.status
      }
    },
  },
})

export const { addAddress, updateAddress, setDefaultAddress, createOrder, setCurrentOrder, setOrderStatus } =
  orderSlice.actions
export default orderSlice.reducer
