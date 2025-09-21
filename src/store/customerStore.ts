import { create } from 'zustand'
import { supabase, CustomerData } from '@/lib/supabase'

interface CustomerState {
  customers: CustomerData[]
  currentPage: number
  totalPages: number
  totalCount: number
  searchQuery: string
  isLoading: boolean
  error: string | null
  fetchCustomers: (page?: number) => Promise<void>
  updateCouponStatus: (id: string, isUsed: boolean) => Promise<void>
  setSearchQuery: (query: string) => void
  setCurrentPage: (page: number) => void
}

const ITEMS_PER_PAGE = 10

export const useCustomerStore = create<CustomerState>((set, get) => ({
  customers: [],
  currentPage: 1,
  totalPages: 0,
  totalCount: 0,
  searchQuery: '',
  isLoading: false,
  error: null,

  fetchCustomers: async (page = 1) => {
    set({ isLoading: true, error: null })

    try {
      const { searchQuery } = get()
      const from = (page - 1) * ITEMS_PER_PAGE
      const to = from + ITEMS_PER_PAGE - 1

      console.log('Fetching customers from Supabase...')

      let query = supabase
        .from('customer_coupons')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to)

      if (searchQuery) {
        const searchTerm = searchQuery.trim()
        if (searchTerm) {
          // 이름 또는 전화번호에서 검색
          query = query.or(`name.ilike.%${searchTerm}%,phone_number.ilike.%${searchTerm}%`)
        }
      }

      const { data, error, count } = await query

      console.log('Supabase response:', { data, error, count })

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }

      set({
        customers: data || [],
        currentPage: page,
        totalCount: count || 0,
        totalPages: Math.ceil((count || 0) / ITEMS_PER_PAGE),
        isLoading: false,
      })
    } catch (error) {
      console.error('Failed to fetch customers:', error)
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch customers',
        isLoading: false,
      })
    }
  },

  updateCouponStatus: async (id: string, isUsed: boolean) => {
    try {
      const { error } = await supabase
        .from('customer_coupons')
        .update({ is_used: isUsed })
        .eq('id', id)

      if (error) throw error

      set((state) => ({
        customers: state.customers.map((customer) =>
          customer.id === id ? { ...customer, is_used: isUsed } : customer
        ),
      }))
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update coupon status',
      })
    }
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query, currentPage: 1 })
  },

  setCurrentPage: (page: number) => {
    set({ currentPage: page })
  },
}))