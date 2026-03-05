'use client'

import { useRef, useState, DragEvent } from 'react'
import styles from './UploadZone.module.css'
import { MAX_FILE_SIZE } from '@/lib/constants'

interface Props {
  onUploaded?: () => void
}

export default function UploadZone({ onUploaded }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [textValue, setTextValue] = useState('')
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState('')

  async function uploadFiles(files: FileList | File[]) {
    const arr = Array.from(files)
    for (const file of arr) {
      if (file.size > MAX_FILE_SIZE) {
        setError(file.name + ' exceeds the ' + (MAX_FILE_SIZE / 1024 / 1024) + 'MB limit')
        continue
      }
      await uploadFile(file)
    }
  }

  function uploadFile(file: File): Promise<void> {
    return new Promise((resolve) => {
      const form = new FormData()
      form.append('file', file)

      const xhr = new XMLHttpRequest()
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100))
      }
      xhr.onload = () => {
        setProgress(null)
        if (xhr.status >= 400) {
          try {
            const { error: msg } = JSON.parse(xhr.responseText)
            setError(msg ?? 'Upload failed')
          } catch {
            setError('Upload failed')
          }
        } else {
          onUploaded?.()
        }
        resolve()
      }
      xhr.onerror = () => { setProgress(null); setError('Upload failed'); resolve() }
      xhr.open('POST', '/api/items/file')
      xhr.send(form)
    })
  }

  async function addText() {
    const text = textValue.trim()
    if (!text) return
    setError('')
    try {
      const res = await fetch('/api/items/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: text }),
      })
      if (!res.ok) throw new Error('Failed')
      setTextValue('')
      onUploaded?.()
    } catch {
      setError('Failed to add text')
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    setError('')
    if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files)
  }

  return (
    <div className={styles.wrap}>
      <div
        className={styles.dropzone + (dragging ? ' ' + styles.dragging : '')}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => { setError(''); fileRef.current?.click() }}
      >
        <span className={styles.dropIcon}>+</span>
        <span className={styles.dropText}>
          {progress !== null
            ? 'Uploading... ' + progress + '%'
            : 'Drop files here or tap to select'}
        </span>
        {progress !== null && (
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: progress + '%' }} />
          </div>
        )}
        <input
          ref={fileRef}
          type='file'
          multiple
          hidden
          onChange={e => { if (e.target.files) { setError(''); uploadFiles(e.target.files); e.target.value = '' } }}
        />
      </div>

      <div className={styles.linkRow}>
        <input
          className={styles.linkInput}
          type='text'
          placeholder='Paste text, a link, or anything...'
          value={textValue}
          maxLength={10000}
          onChange={e => setTextValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addText()}
        />
        <button className={styles.addBtn} onClick={addText} disabled={!textValue.trim()}>
          Add
        </button>
      </div>

      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}
