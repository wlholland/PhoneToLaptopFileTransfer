import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'
import { SESSION_COOKIE } from '@/lib/constants'

const PUBLIC_PATHS = ['/setup', '/auth/qr', '/api/auth/setup', '/api/auth/qr']

function getSecret() {
  const s = process.env.APP_SECRET
  if (!s) return null
  return new TextEncoder().encode(s)
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow public paths through
  if (PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '?'))) {
    return NextResponse.next()
  }

  // Allow static assets and Next internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname === '/api/auth/logout'
  ) {
    return NextResponse.next()
  }

  const secret = getSecret()
  if (!secret) {
    // APP_SECRET not configured — redirect to setup with error hint
    return NextResponse.redirect(new URL('/setup', req.url))
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value
  if (!token) {
    return NextResponse.redirect(new URL('/setup', req.url))
  }

  try {
    const { payload } = await jwtVerify(token, secret)
    if (payload.purpose !== 'session') throw new Error('wrong purpose')
    return NextResponse.next()
  } catch {
    const res = NextResponse.redirect(new URL('/setup', req.url))
    res.cookies.delete(SESSION_COOKIE)
    return res
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
