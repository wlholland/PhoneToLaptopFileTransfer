'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import styles from './QRPanel.module.css'
import { QR_REFRESH_INTERVAL } from '@/lib/constants'

const LS_KEY = 'qd_phone_connected'

export default function QRPanel() {
  const [dataUrl, setDataUrl] = useState<string>('')
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [connected, setConnected] = useState(false)
  const [ready, setReady] = useState(false)
  const currentToken = useRef<string>('')
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }

  const fetchQR = useCallback(async () => {
    stopPolling()
    setConnected(false)
    localStorage.removeItem(LS_KEY)
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/qr')
      if (!res.ok) throw new Error('Failed to generate QR')
      const { dataUrl: url, token, expiresIn } = await res.json()
      setDataUrl(url)
      setSecondsLeft(expiresIn)
      currentToken.current = token

      pollRef.current = setInterval(async () => {
        try {
          const r = await fetch('/api/auth/qr/status?token=' + encodeURIComponent(currentToken.current))
          const { status } = await r.json()
          if (status === 'used') {
            stopPolling()
            localStorage.setItem(LS_KEY, '1')
            setConnected(true)
          }
        } catch {
          // ignore poll errors
        }
      }, 2000)
    } catch {
      setError('Could not load QR code')
    } finally {
      setLoading(false)
    }
  }, [])

  // On mount: check localStorage before deciding whether to show QR
  useEffect(() => {
    if (localStorage.getItem(LS_KEY)) {
      setConnected(true)
      setReady(true)
      return
    }
    setReady(true)
    fetchQR()
    const interval = setInterval(fetchQR, QR_REFRESH_INTERVAL)
    return () => {
      clearInterval(interval)
      stopPolling()
    }
  }, [fetchQR])

  useEffect(() => {
    if (secondsLeft <= 0) return
    const t = setInterval(() => setSecondsLeft(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [secondsLeft])

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  if (!ready) return null

  return (
    <div className={styles.panel}>
      <div className={styles.label}>Connect your phone</div>
      <div className={styles.qrArea}>
        {loading && <div className={styles.placeholder}>Loading...</div>}
        {!loading && error && (
          <div className={styles.error}>
            {error}
            <button className={styles.retry} onClick={fetchQR}>Retry</button>
          </div>
        )}
        {!loading && !error && connected && (
          <div className={styles.connected}>Phone connected!</div>
        )}
        {!loading && !error && !connected && dataUrl && (
          <img src={dataUrl} alt='QR code to connect your phone' className={styles.qrImg} />
        )}
      </div>
      {!loading && !error && connected && (
        <button className={styles.retry} onClick={fetchQR}>Connect another device</button>
      )}
      {!loading && !error && !connected && (
        <p className={styles.hint}>
          Scan with your phone camera - Refreshes in {mm}:{ss}
        </p>
      )}
    </div>
  )
}
