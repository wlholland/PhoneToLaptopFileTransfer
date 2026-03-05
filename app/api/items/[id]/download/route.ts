import { NextRequest, NextResponse } from 'next/server'
import { getFileData } from '@/lib/items'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const file = await getFileData(params.id)
  if (!file) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const encoded = encodeURIComponent(file.name)
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      'Content-Type': file.mime,
      'Content-Length': String(file.size),
      'Content-Disposition': `attachment; filename="${file.name}"; filename*=UTF-8''${encoded}`,
    },
  })
}
