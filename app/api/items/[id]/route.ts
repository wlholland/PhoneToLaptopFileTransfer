import { NextRequest, NextResponse } from 'next/server'
import { deleteItem } from '@/lib/items'
import { getRedis } from '@/lib/redis'

export const dynamic = 'force-dynamic'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params
  await deleteItem(id)
  await getRedis().publish('items', JSON.stringify({ event: 'delete-item', id }))
  return NextResponse.json({ ok: true })
}
