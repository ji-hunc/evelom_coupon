'use client'

import { useState, useEffect } from 'react'
import { useCustomerStore } from '@/store/customerStore'

export default function SearchBar() {
  const [inputValue, setInputValue] = useState('')
  const { searchQuery, setSearchQuery, fetchCustomers } = useCustomerStore()

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (inputValue !== searchQuery) {
        setSearchQuery(inputValue)
        fetchCustomers(1)
      }
    }, 300)

    return () => clearTimeout(debounceTimer)
  }, [inputValue, searchQuery, setSearchQuery, fetchCustomers])

  const handleClear = () => {
    setInputValue('')
    setSearchQuery('')
    fetchCustomers(1)
  }

  return (
    <div className="mb-6">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg
            className="h-5 w-5 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base"
          placeholder="이름, 전화번호로 검색..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        {inputValue && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <button
              onClick={handleClear}
              className="text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
      {searchQuery && (
        <p className="mt-2 text-sm text-gray-600">
          <span className="font-medium">&apos;{searchQuery}&apos;</span> 검색 결과
        </p>
      )}
    </div>
  )
}