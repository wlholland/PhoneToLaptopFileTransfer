import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { SESSION_COOKIE, SESSION_MAX_AGE, QR_TTL } from './constants'

function getSecret() {
  const s = process.env.APP_SECRET
  if (!s) throw new Error('APP_SECRET is not set')
  return new TextEncoder().encode(s)
}

export async function signSessionToken(): Promise<string> {
  return new SignJWT({ purpose: 'session' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret())
}

export async function signQRToken(): Promise<string> {
  return new SignJWT({ purpose: 'qr-auth' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${QR_TTL}s`)
    .sign(getSecret())
}

export async function verifyToken(
  token: string,
  expectedPurpose: 'session' | 'qr-auth'
): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return payload.purpose === expectedPurpose
  } catch {
    return false
  }
}

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies()
  return store.get(SESSION_COOKIE)?.value
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getSessionToken()
  if (!token) return false
  return verifyToken(token, 'session')
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: SESSION_MAX_AGE,
  path: '/',
}
