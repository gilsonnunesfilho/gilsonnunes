import { cn } from '@/utils/cn'
import { siteUrl } from '@/utils/site'
import { Metadata } from 'next'
import { ReactNode } from 'react'
import './globals.css'

type Props = {
  children: ReactNode
}

const description = 'Design Engineer and Interaction Designer.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Gilson Nunes', template: '%s — Gilson Nunes' },
  description,
  authors: [{ name: 'Gilson Nunes', url: siteUrl }],
  creator: 'Gilson Nunes',
  openGraph: {
    type: 'website',
    siteName: 'Gilson Nunes',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@gbnfilho',
  },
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
