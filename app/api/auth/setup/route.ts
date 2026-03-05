import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { signSessionToken, cookieOptions } from '@/lib/auth'
import { SESSION_COOKIE } from '@/lib/constants'

export const dynamic = 'force-dynamic'

export async function POST() {
  // Mark app as claimed on first call (idempotent)
  await getRedis().set('app:claimed', '1')

  const token = await signSessionToken()
  const res = NextResponse.json({ ok: true })
  res.cookies.set(SESSION_COOKIE, token, cookieOptions)
  return res
}
