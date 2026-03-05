import { NextResponse } from 'next/server'
import { listItems } from '@/lib/items'

export const dynamic = 'force-dynamic'

export async function GET() {
  const items = await listItems()
  return NextResponse.json(items)
}
