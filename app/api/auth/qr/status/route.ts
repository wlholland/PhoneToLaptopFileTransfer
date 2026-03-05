import { NextRequest, NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  if (!token) return NextResponse.json({ status: 'unknown' })
  const status = await getRedis().get(`qr:${token}`)
  return NextResponse.json({ status: status ?? 'unknown' })
}
