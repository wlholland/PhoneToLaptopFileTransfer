import { NextResponse } from 'next/server'
import { createSubscriber } from '@/lib/redis'

export const dynamic = 'force-dynamic'

const enc = new TextEncoder()

export async function GET() {
  const subscriber = createSubscriber()

  const stream = new ReadableStream({
    start(controller) {
      subscriber.subscribe('items', (err) => {
        if (err) {
          controller.close()
          subscriber.quit()
        }
      })

      subscriber.on('message', (_channel, message) => {
        try {
          controller.enqueue(enc.encode('data: ' + message + '\n\n'))
        } catch {
          // Controller already closed
        }
      })

      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(enc.encode(': heartbeat\n\n'))
        } catch {
          clearInterval(heartbeat)
        }
      }, 25000)

      subscriber.on('error', () => {
        clearInterval(heartbeat)
        try { controller.close() } catch { /* already closed */ }
        subscriber.quit()
      })
    },
    cancel() {
      subscriber.unsubscribe()
      subscriber.quit()
    },
  })

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
