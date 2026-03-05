import { listItems } from '@/lib/items'

export const dynamic = 'force-dynamic'
import QRPanel from '@/components/QRPanel'
import UploadZone from '@/components/UploadZone'
import ItemsFeed from '@/components/ItemsFeed'
import styles from './page.module.css'

export default async function HomePage() {
  const initialItems = await listItems()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.logo}>QuickDrop</span>
        <form action="/api/auth/logout" method="POST">
          <button className={styles.logoutBtn} type="submit">Reset Session</button>
        </form>
      </header>

      <main className={styles.main}>
        <div className={styles.qrWrap}>
          <QRPanel />
        </div>
        <UploadZone />
        <ItemsFeed initialItems={initialItems} />
      </main>
    </div>
  )
}
