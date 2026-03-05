'use client'

import CountdownTimer from './CountdownTimer'
import styles from './TransferItem.module.css'
import type { Item } from '@/lib/items'

interface Props {
  item: Item
  onDelete: (id: string) => void
  onExpired: (id: string) => void
}

function fileIcon(mime: string) {
  if (mime.startsWith('image/')) return 'ðŸ–¼ï¸'
  if (mime.startsWith('video/')) return 'ðŸŽ¬'
  if (mime.startsWith('audio/')) return 'ðŸŽµ'
  if (mime.includes('pdf')) return 'ðŸ“„'
  if (mime.includes('zip') || mime.includes('rar') || mime.includes('7z')) return 'ðŸ—œï¸'
  return 'ðŸ“Ž'
}

function formatSize(b: number) {
  const mb = b / (1024 * 1024)
  return (mb < 1 ? mb.toFixed(2) : mb.toFixed(1)) + ' MB'
}

export default function TransferItem({ item, onDelete, onExpired }: Props) {
  async function handleDelete() {
    try {
      await fetch(`/api/items/${item.id}`, { method: 'DELETE' })
      onDelete(item.id)
    } catch {
      // Silently fail â€” item will expire anyway
    }
  }

  return (
    <div className={styles.row}>
      <span className={styles.icon}>
        {item.type === 'link' ? 'ðŸ”—' : fileIcon(item.mime ?? '')}
      </span>

      <div className={styles.info}>
        {item.type === 'link' ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            {item.url}
          </a>
        ) : (
          <span className={styles.name}>{item.name}</span>
        )}
        {item.type === 'file' && item.size !== undefined && (
          <span className={styles.meta}>{formatSize(item.size)}</span>
        )}
      </div>

      <div className={styles.actions}>
        <CountdownTimer createdAt={item.createdAt} onExpired={() => onExpired(item.id)} />

        {item.type === 'file' && (
          <a
            href={`/api/items/${item.id}/download`}
            download={item.name}
            className={styles.actionBtn}
            title="Download"
          >
            â†“
          </a>
        )}

        <button
          className={styles.deleteBtn}
          onClick={handleDelete}
          title="Delete"
        >
          âœ•
        </button>
      </div>
    </div>
  )
}
