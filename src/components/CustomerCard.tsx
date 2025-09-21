'use client'

import { useState } from 'react'
import { useCustomerStore } from '@/store/customerStore'
import { CustomerData } from '@/lib/supabase'

interface CustomerCardProps {
  customer: CustomerData
}

export default function CustomerCard({ customer }: CustomerCardProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const updateCouponStatus = useCustomerStore((state) => state.updateCouponStatus)

  const handleStatusChange = async (isUsed: boolean) => {
    setIsUpdating(true)
    try {
      await updateCouponStatus(customer.id, isUsed)
    } finally {
      setIsUpdating(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatPhone = (phone: string) => {
    return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{customer.name}</h3>
            <p className="text-gray-600 mt-1">{formatPhone(customer.phone_number)}</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            customer.is_used
              ? 'bg-green-100 text-green-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            {customer.is_used ? '사용완료' : '미사용'}
          </div>
        </div>

        <div className="space-y-2">
          <div>
            <span className="text-sm text-gray-500">추천 제품:</span>
            <p className="text-gray-900 font-medium">{customer.recommended_product}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">등록일:</span>
            <p className="text-gray-900">{formatDate(customer.created_at)}</p>
          </div>
        </div>

        <div className="flex space-x-3 pt-3 border-t border-gray-100">
          <button
            onClick={() => handleStatusChange(true)}
            disabled={isUpdating || customer.is_used}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              customer.is_used
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isUpdating ? '처리 중...' : '사용완료'}
          </button>
          <button
            onClick={() => handleStatusChange(false)}
            disabled={isUpdating || !customer.is_used}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              !customer.is_used
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-yellow-600 hover:bg-yellow-700 text-white'
            }`}
          >
            {isUpdating ? '처리 중...' : '미사용으로 변경'}
          </button>
        </div>
      </div>
    </div>
  )
}