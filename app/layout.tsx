import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'QuickDrop',
  description: 'Send files and links between your devices instantly',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
