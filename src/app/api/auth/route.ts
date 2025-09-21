import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { password } = await request.json()

    // 서버 환경변수에서 비밀번호 확인 (클라이언트에 노출되지 않음)
    const isValid = password === process.env.STAFF_PASSWORD

    if (isValid) {
      return NextResponse.json({ success: true })
    } else {
      return NextResponse.json(
        { success: false, message: '비밀번호가 올바르지 않습니다.' },
        { status: 401 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}