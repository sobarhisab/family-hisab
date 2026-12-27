import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'My Daily Hisab',
  description: 'পারিবারিক আয়-ব্যয় ও হিসাবের সাথী',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  )
}
