'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './setup.module.css'

export default function SetupPage() {
  const router = useRouter()
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSetup() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/setup', { method: 'POST' })
      if (!res.ok) throw new Error('Setup failed')
      router.push('/')
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>QuickDrop</h1>
        <p className={styles.subtitle}>Send files and links between your devices instantly.</p>

        <div className={styles.steps}>
          <p className={styles.stepsLabel}>Get started:</p>
          <ol className={styles.stepList}>
            <li>Click the button below <strong>on your laptop</strong></li>
            <li>A QR code will appear on the next page</li>
            <li>Scan it with your phone&apos;s camera</li>
            <li>Both devices can now send and receive</li>
          </ol>
        </div>

        <button className={styles.primaryBtn} onClick={() => setShowModal(true)}>
          Set Up on This Laptop →
        </button>

        <p className={styles.hint}>
          Already set up? Your session may have expired — click above to re-authenticate.
        </p>
      </div>

      {showModal && (
        <div className={styles.overlay} onClick={() => !loading && setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>Set up device pairing?</h2>
            <p className={styles.modalBody}>
              This registers your current browser as the primary device.
              Make sure you&apos;re on your <strong>laptop</strong> — your phone
              connects by scanning the QR code on the next screen.
            </p>
            {error && <p className={styles.error}>{error}</p>}
            <div className={styles.modalActions}>
              <button
                className={styles.cancelBtn}
                onClick={() => setShowModal(false)}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                className={styles.confirmBtn}
                onClick={handleSetup}
                disabled={loading}
              >
                {loading ? 'Setting up…' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
