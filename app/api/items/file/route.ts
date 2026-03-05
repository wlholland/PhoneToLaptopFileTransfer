import { NextRequest, NextResponse } from 'next/server'
import { saveFile } from '@/lib/items'
import { getRedis } from '@/lib/redis'
import { MAX_FILE_SIZE } from '@/lib/constants'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })
  }

  const fileEntry = formData.get('file')
  if (!fileEntry || typeof fileEntry === 'string') {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const file = fileEntry as File

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: `File exceeds the ${MAX_FILE_SIZE / 1024 / 1024}MB limit` },
      { status: 413 }
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  const item = await saveFile({
    name: file.name || 'file',
    mime: file.type || 'application/octet-stream',
    size: file.size,
    data: buffer,
  })

  await getRedis().publish('items', JSON.stringify({ event: 'new-item', item }))
  return NextResponse.json(item, { status: 201 })
}
