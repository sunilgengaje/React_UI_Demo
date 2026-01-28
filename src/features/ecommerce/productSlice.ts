import { createSlice, type PayloadAction, createAsyncThunk } from '@reduxjs/toolkit'
import { getProducts as fetchProductsApi } from '../../api/products.api';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  purchasePrice: number;
  discount: number;
  description?: string;
  barcode: string;
  color?: string;
  is_set?: boolean;
  sizes?: string[];
  setCount?: number;
  sizeQuantities?: Record<string, number>;
  image?: string;
}
interface ProductState {
  products: Product[];
  categories: string[];
  selectedCategory: string;
  loading: boolean;
  error: string | null;
}

export const fetchProducts = createAsyncThunk<Product[], void, { rejectValue: string }>(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchProductsApi();
      return data as Product[];
    } catch (err: any) {
      return rejectWithValue(err?.message || 'Failed to fetch products');
    }
  }
);

const initialState: ProductState = {
  products: [
    {
      id: '1',
      name: 'Casual Summer Dress',
      category: 'Casual Wear',
      price: 1299,
      originalPrice: 2499,
      discount: 48,
      image: '🌸',
      description: 'Lightweight and comfortable summer dress perfect for casual outings',
      rating: 4.5,
      reviews: 128,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      colors: ['White', 'Blue', 'Pink'],
    },
    {
      id: '2',
      name: 'Elegant Party Gown',
      category: 'Party Wear',
      price: 4499,
      originalPrice: 7999,
      discount: 44,
      image: '👗',
      description: 'Stunning party gown with elegant embroidery and perfect fit',
      rating: 4.8,
      reviews: 89,
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Black', 'Gold', 'Red'],
    },
    {
      id: '3',
      name: 'Beach Cover-up',
      category: 'Beach Wear',
      price: 799,
      originalPrice: 1599,
      discount: 50,
      image: '🏖️',
      description: 'Perfect beach cover-up for summer vacation',
      rating: 4.3,
      reviews: 156,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Turquoise', 'Yellow', 'Orange'],
    },
    {
      id: '4',
      name: 'Ethnic Saree',
      category: 'Ethnic Wear',
      price: 3599,
      originalPrice: 5999,
      discount: 40,
      image: '🎀',
      description: 'Traditional ethnic saree with beautiful patterns',
      rating: 4.7,
      reviews: 204,
      sizes: ['Free Size'],
      colors: ['Maroon', 'Green', 'Navy'],
    },
    {
      id: '5',
      name: 'Office Blazer',
      category: 'Casual Wear',
      price: 2299,
      originalPrice: 4599,
      discount: 50,
      image: '💼',
      description: 'Professional office blazer for work wear',
      rating: 4.6,
      reviews: 92,
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Black', 'Navy', 'Gray'],
    },
    {
      id: '6',
      name: 'Silk Evening Dress',
      category: 'Party Wear',
      price: 5999,
      originalPrice: 9999,
      discount: 40,
      image: '✨',
      description: 'Luxurious silk evening dress for special occasions',
      rating: 4.9,
      reviews: 67,
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Maroon', 'Purple', 'Emerald'],
    },
    {
      id: '7',
      name: 'Denim Jacket',
      category: 'Casual Wear',
      price: 1599,
      originalPrice: 3199,
      discount: 50,
      image: '🧥',
      description: 'Classic denim jacket for everyday wear',
      rating: 4.4,
      reviews: 234,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Blue', 'Black', 'Gray'],
    },
    {
      id: '8',
      name: 'Tropical Swimsuit',
      category: 'Beach Wear',
      price: 1099,
      originalPrice: 2199,
      discount: 50,
      image: '🩱',
      description: 'Stylish swimsuit perfect for beach and pool',
      rating: 4.2,
      reviews: 178,
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Tropical', 'Navy', 'Black'],
    },
    {
      id: '9',
      name: 'Lehenga Set',
      category: 'Ethnic Wear',
      price: 4999,
      originalPrice: 8999,
      discount: 44,
      image: '🪗',
      description: 'Beautiful lehenga set with traditional design',
      rating: 4.8,
      reviews: 145,
      sizes: ['Free Size', 'S', 'M', 'L'],
      colors: ['Red', 'Pink', 'Green'],
    },
    {
      id: '10',
      name: 'Formal Jumpsuit',
      category: 'Party Wear',
      price: 3299,
      originalPrice: 6599,
      discount: 50,
      image: '👠',
      description: 'Sophisticated formal jumpsuit for events',
      rating: 4.7,
      reviews: 98,
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['Black', 'Navy', 'White'],
    },
    {
      id: '11',
      name: 'Printed Shirt',
      category: 'Casual Wear',
      price: 899,
      originalPrice: 1799,
      discount: 50,
      image: '👕',
      description: 'Trendy printed casual shirt for everyday wear',
      rating: 4.3,
      reviews: 312,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Multi', 'White', 'Black'],
    },
    {
      id: '12',
      name: 'Resort Wear Dress',
      category: 'Beach Wear',
      price: 2199,
      originalPrice: 4399,
      discount: 50,
      image: '🏝️',
      description: 'Perfect resort wear dress for vacation',
      rating: 4.6,
      reviews: 109,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Floral', 'Striped', 'Solid'],
    },
  ],
  categories: ['All', 'Casual Wear', 'Party Wear', 'Beach Wear', 'Ethnic Wear'],
  selectedCategory: 'All',
  loading: false,
  error: null,
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSelectedCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload
    },
    updateProduct: (state, action: PayloadAction<Product>) => {
      const index = state.products.findIndex((p) => p.id === action.payload.id)
      if (index !== -1) {
        state.products[index] = action.payload
      }
    },

    removeProduct: (state, action: PayloadAction<string>) => {
      state.products = state.products.filter((p) => p.id !== action.payload)
    },
    addProduct: (state, action: PayloadAction<Product>) => {
      state.products.push(action.payload)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action: PayloadAction<Product[]>) => {
        state.products = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch products';
      });
  },
})

export const { setSelectedCategory, updateProduct, removeProduct, addProduct } = productSlice.actions
export default productSlice.reducer
