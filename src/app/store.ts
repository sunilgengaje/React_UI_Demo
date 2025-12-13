// src/app/store.ts
import { configureStore } from '@reduxjs/toolkit'
import { useDispatch } from 'react-redux'
import uiReducer from '../features/ui/uiSlice'
import authReducer from '../features/auth/authSlice'

import productReducer from '../features/ecommerce/productSlice'
import cartReducer from '../features/ecommerce/cartSlice'
import orderReducer from '../features/ecommerce/orderSlice'

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    orders: orderReducer,
  },
  // optionally add middleware + devTools config
  devTools: import.meta.env.DEV,
})

// Type helpers
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch = () => useDispatch<AppDispatch>()
