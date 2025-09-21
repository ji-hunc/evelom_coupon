'use client'

import { useAuthStore } from '@/store/authStore'
import LoginForm from '@/components/LoginForm'
import CustomerList from '@/components/CustomerList'

export default function Home() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  if (!isAuthenticated) {
    return <LoginForm />
  }

  return <CustomerList />
}
