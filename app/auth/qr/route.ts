import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'
import { getRedis } from '@/lib/redis'
import { signSessionToken, cookieOptions } from '@/lib/auth'
import { SESSION_COOKIE } from '@/lib/constants'

export const dynamic = 'force-dynamic'

function errorPage(title: string, body: string) {
  return new NextResponse(
    `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
    <style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:system-ui,sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f9fafb;padding:1rem}
    .card{background:#fff;border-radius:1rem;padding:2rem;max-width:360px;width:100%;text-align:center;box-shadow:0 4px 24px rgba(0,0,0,0.08)}
    h1{font-size:1.3rem;margin-bottom:.75rem;color:#111827}p{color:#6b7280;line-height:1.6}</style></head>
    <body><div class="card"><h1>${title}</h1><p>${body}</p></div></body></html>`,
    { headers: { 'Content-Type': 'text/html' } }
  )
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')

  if (!token) {
    return NextResponse.redirect(new URL('/setup', req.url))
  }

  const secret = process.env.APP_SECRET
  if (!secret) {
    return NextResponse.redirect(new URL('/setup', req.url))
  }

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret))
    if (payload.purpose !== 'qr-auth') throw new Error('wrong purpose')
  } catch {
    return errorPage(
      'QR Code Expired',
      'This QR code has expired. Go back to your laptop and scan the refreshed code.'
    )
  }

  const redis = getRedis()
  const status = await redis.get(`qr:${token}`)
  if (status !== 'pending') {
    return errorPage(
      'QR Code Already Used',
      'Each QR code can only be scanned once. Go back to your laptop and scan the refreshed code.'
    )
  }

  await redis.set(`qr:${token}`, 'used', 'KEEPTTL')

  const sessionToken = await signSessionToken()
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? '').trim()
  const dest = appUrl ? `${appUrl}/` : new URL('/', req.url).toString()
  const res = NextResponse.redirect(dest)
  res.cookies.set(SESSION_COOKIE, sessionToken, cookieOptions)
  return res
}
