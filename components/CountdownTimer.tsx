'use client'

import { useState, useEffect } from 'react'
import { ITEM_TTL } from '@/lib/constants'

interface Props {
  createdAt: number
  onExpired?: () => void
}

export default function CountdownTimer({ createdAt, onExpired }: Props) {
  const getRemaining = () => {
    const elapsed = Math.floor((Date.now() - createdAt) / 1000)
    return Math.max(0, ITEM_TTL - elapsed)
  }

  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    setSeconds(getRemaining())
    const t = setInterval(() => {
      const r = getRemaining()
      setSeconds(r)
      if (r === 0) {
        clearInterval(t)
        onExpired?.()
      }
    }, 1000)
    return () => clearInterval(t)
  }, [createdAt]) // eslint-disable-line react-hooks/exhaustive-deps

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  const urgent = seconds < 60

  return (
    <span suppressHydrationWarning style={{ color: urgent ? '#ef4444' : '#9ca3af', fontSize: '0.8rem', fontVariantNumeric: 'tabular-nums' }}>
      {mm}:{ss}
    </span>
  )
}
