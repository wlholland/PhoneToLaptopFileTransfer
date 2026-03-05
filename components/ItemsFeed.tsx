'use client'

import { useState, useEffect, useCallback } from 'react'
import TransferItem from './TransferItem'
import styles from './ItemsFeed.module.css'
import type { Item } from '@/lib/items'

interface Props {
  initialItems: Item[]
}

interface SSEMessage {
  event: 'new-item' | 'delete-item'
  item?: Item
  id?: string
}

export default function ItemsFeed({ initialItems }: Props) {
  const [items, setItems] = useState<Item[]>(initialItems)

  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(i => i.id !== id))
  }, [])

  // SSE — listen for real-time updates from the other device
  useEffect(() => {
    const es = new EventSource('/api/events')

    es.onmessage = (e) => {
      try {
        const msg: SSEMessage = JSON.parse(e.data)
        if (msg.event === 'new-item' && msg.item) {
          setItems(prev => {
            if (prev.some(i => i.id === msg.item!.id)) return prev
            return [msg.item!, ...prev]
          })
        } else if (msg.event === 'delete-item' && msg.id) {
          removeItem(msg.id)
        }
      } catch {
        // Ignore malformed messages
      }
    }

    es.onerror = () => {
      // Browser will auto-reconnect SSE
    }

    return () => es.close()
  }, [removeItem])

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <p>Nothing here yet.</p>
        <p className={styles.emptyHint}>Upload a file or paste a link above — it will appear here on both devices.</p>
      </div>
    )
  }

  return (
    <div className={styles.feed}>
      {items.map(item => (
        <TransferItem
          key={item.id}
          item={item}
          onDelete={removeItem}
          onExpired={removeItem}
        />
      ))}
    </div>
  )
}
