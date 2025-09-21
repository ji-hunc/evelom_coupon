import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

// 간단한 rate limiting 저장소 (프로덕션에서는 Redis 등 사용)
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>()

export async function POST(request: Request) {
  try {
    const { password } = await request.json()
    const clientIP = request.headers.get('x-forwarded-for') || 'unknown'

    // Rate limiting 체크 (5분간 5회 시도 제한)
    const now = Date.now()
    const attempts = loginAttempts.get(clientIP)

    if (attempts && attempts.count >= 5 && now - attempts.lastAttempt < 5 * 60 * 1000) {
      return NextResponse.json(
        { success: false, message: '너무 많은 로그인 시도입니다. 5분 후에 다시 시도해주세요.' },
        { status: 429 }
      )
    }

    // 비밀번호 검증
    const isValid = password === process.env.STAFF_PASSWORD

    if (isValid) {
      // 로그인 성공 시 시도 기록 초기화
      loginAttempts.delete(clientIP)

      // JWT 토큰 생성 (2시간 만료)
      const token = jwt.sign(
        {
          authenticated: true,
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + (2 * 60 * 60) // 2시간
        },
        process.env.JWT_SECRET!
      )

      return NextResponse.json({ success: true, token, expiresIn: 2 * 60 * 60 * 1000 })
    } else {
      // 로그인 실패 시 시도 횟수 증가
      const currentAttempts = attempts || { count: 0, lastAttempt: 0 }
      loginAttempts.set(clientIP, {
        count: currentAttempts.count + 1,
        lastAttempt: now
      })

      return NextResponse.json(
        { success: false, message: '비밀번호가 올바르지 않습니다.' },
        { status: 401 }
      )
    }
  } catch {
    return NextResponse.json(
      { success: false, message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

// 토큰 검증 API
export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ valid: false }, { status: 401 })
    }

    const token = authHeader.substring(7)

    try {
      jwt.verify(token, process.env.JWT_SECRET!)
      return NextResponse.json({ valid: true })
    } catch {
      return NextResponse.json({ valid: false }, { status: 401 })
    }
  } catch {
    return NextResponse.json({ valid: false }, { status: 500 })
  }
}