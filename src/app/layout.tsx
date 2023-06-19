import { cn } from '@/utils/cn'
import { ReactNode } from 'react'
import { DialogWrapper } from './DialogWrapper'
import './globals.css'

type Props = {
  children: ReactNode
  details: ReactNode
}

export const metadata = {
  title: 'Gilson Nunes',
  description: 'Lead designer and developer at Fluido',
}

export default function RootLayout({ children, details }: Props) {
  return (
    <html lang="en">
      <body
        className={cn(
          'antialiased',
          '[scrollbar-gutter:stable]',
          'bg-white text-black dark:bg-black dark:text-white',
          'scrollbar:w-3.5',
          'scrollbar-track:border-0 scrollbar-track:border-l scrollbar-track:border-solid',
          'scrollbar-thumb:rounded-full scrollbar-thumb:border-2 scrollbar-thumb:border-solid scrollbar-thumb:bg-clip-content',
          'scrollbar-track:border-neutral-300 scrollbar-track:bg-neutral-100',
          'dark:scrollbar-track:border-neutral-700 dark:scrollbar-track:bg-neutral-900',
          'scrollbar-thumb:bg-neutral-500 hover:scrollbar-thumb:bg-neutral-600',
          'dark:scrollbar-thumb:bg-neutral-500 dark:hover:scrollbar-thumb:bg-neutral-400',
          'scrollbar-thumb:border-[transparent]',
        )}>
        <DialogWrapper>
          {children}
          {details}
        </DialogWrapper>
      </body>
    </html>
  )
}
