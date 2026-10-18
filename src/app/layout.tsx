import { cn } from '@/utils/cn'
import { Metadata } from 'next'
import { ReactNode } from 'react'
import './globals.css'

type Props = {
  children: ReactNode
}

export const metadata: Metadata = {
  title: { default: 'Gilson Nunes', template: '%s — Gilson Nunes' },
  description: 'Design Engineer and Interaction Designer.',
}

export default function RootLayout({ children }: Props) {
  return (
    <html lang="en">
      <body
        className={cn(
          'scrollbar-gutter-stable',
          'bg-background text-label',
          // 'scrollbar:w-3.5',
          // 'scrollbar-track:border-0 scrollbar-track:border-l scrollbar-track:border-solid',
          // 'scrollbar-thumb:squircle-full scrollbar-thumb:border-2 scrollbar-thumb:border-solid scrollbar-thumb:bg-clip-content',
          // 'scrollbar-track:border-separator-opaque scrollbar-track:bg-gray-6',
          // 'scrollbar-thumb:bg-gray-2 hover:scrollbar-thumb:bg-gray',
          // 'scrollbar-thumb:border-transparent',
          'text-body antialiased',
        )}>
        {children}
      </body>
    </html>
  )
}
