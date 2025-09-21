'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'

export default function SessionManager() {
  const { isAuthenticated, logout, checkTokenValidity, isTokenExpired, expiresAt } = useAuthStore()
  const [timeLeft, setTimeLeft] = useState<string>('')

  useEffect(() => {
    if (!isAuthenticated) return

    // 5분마다 토큰 유효성 검사
    const validityInterval = setInterval(async () => {
      if (isTokenExpired()) {
        logout()
        return
      }

      const isValid = await checkTokenValidity()
      if (!isValid) {
        logout()
      }
    }, 5 * 60 * 1000) // 5분

    // 남은 시간 표시 업데이트
    const timeInterval = setInterval(() => {
      if (!expiresAt) {
        setTimeLeft('')
        return
      }

      const remaining = expiresAt - Date.now()
      if (remaining <= 0) {
        setTimeLeft('만료됨')
        logout()
        return
      }

      const hours = Math.floor(remaining / (1000 * 60 * 60))
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000)

      if (hours > 0) {
        setTimeLeft(`${hours}시간 ${minutes}분`)
      } else if (minutes > 0) {
        setTimeLeft(`${minutes}분 ${seconds}초`)
      } else {
        setTimeLeft(`${seconds}초`)
      }

      // 1분 남았을 때 경고
      if (remaining <= 60 * 1000 && remaining > 59 * 1000) {
        alert('세션이 1분 후에 만료됩니다. 계속 사용하시려면 새로고침 후 다시 로그인해주세요.')
      }
    }, 1000)

    return () => {
      clearInterval(validityInterval)
      clearInterval(timeInterval)
    }
  }, [isAuthenticated, logout, checkTokenValidity, isTokenExpired, expiresAt])

  // 세션 관리만 하고 UI는 표시하지 않음
  return null
}