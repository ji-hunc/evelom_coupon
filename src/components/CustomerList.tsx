'use client'

import { useEffect } from 'react'
import { useCustomerStore } from '@/store/customerStore'
import { useAuthStore } from '@/store/authStore'
import SearchBar from './SearchBar'
import Pagination from './Pagination'
import CustomerCard from './CustomerCard'
import SessionManager from './SessionManager'

export default function CustomerList() {
  const {
    customers,
    totalPages,
    totalCount,
    isLoading,
    error,
    fetchCustomers,
  } = useCustomerStore()

  const logout = useAuthStore((state) => state.logout)

  useEffect(() => {
    fetchCustomers(1)
  }, [])

  if (isLoading && customers.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">고객 정보를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SessionManager />
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">쿠폰 관리</h1>
            <p className="text-gray-600 mt-1">총 {totalCount}명의 고객 (10명씩 표시)</p>
          </div>
          <button
            onClick={logout}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            로그아웃
          </button>
        </div>

        <SearchBar />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <div className="font-medium">데이터 로드 오류:</div>
            <div className="text-sm mt-1">{error}</div>
            <div className="text-xs mt-2 text-red-600">
              콘솔(F12)에서 자세한 오류를 확인하세요.
            </div>
          </div>
        )}

        <div className="space-y-4 mb-6">
          {customers.map((customer) => (
            <CustomerCard key={customer.id} customer={customer} />
          ))}
        </div>

        {customers.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              {error ? '데이터를 불러올 수 없습니다.' : '고객 정보가 없습니다.'}
            </p>
          </div>
        )}

        {totalPages > 1 && <Pagination />}

        {isLoading && customers.length > 0 && (
          <div className="fixed bottom-4 right-4 bg-white rounded-full p-3 shadow-lg">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>
    </div>
  )
}