import { NextRequest, NextResponse } from 'next/server'
import { saveLink } from '@/lib/items'
import { getRedis } from '@/lib/redis'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const url: string = body?.url?.trim()

  if (\!url) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 })
  }

  const item = await saveLink(url)
  await getRedis().publish('items', JSON.stringify({ event: 'new-item', item }))
  return NextResponse.json(item, { status: 201 })
}
