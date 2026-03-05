import { NextResponse } from 'next/server'
import QRCode from 'qrcode'
import { signQRToken } from '@/lib/auth'
import { getRedis } from '@/lib/redis'
import { QR_TTL } from '@/lib/constants'

export const dynamic = 'force-dynamic'

export async function GET() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const token = await signQRToken()

  // Store token so the QR landing page can mark it used (prevent replay)
  await getRedis().set(`qr:${token}`, 'pending', 'EX', QR_TTL)

  const url = `${appUrl}/auth/qr?token=${encodeURIComponent(token)}`
  const dataUrl = await QRCode.toDataURL(url, {
    width: 240,
    margin: 2,
    color: { dark: '#111827', light: '#ffffff' },
  })

  return NextResponse.json({ dataUrl, token, expiresIn: QR_TTL })
}
