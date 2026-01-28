import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Neural Desktop | Shivam Kumar - AI Engineer',
  description: 'A cutting-edge 3D spatial portfolio - WebOS floating inside a cyberpunk knowledge graph',
  keywords: ['AI Engineer', 'Portfolio', '3D', 'WebOS', 'Cyberpunk', 'React', 'Next.js'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
