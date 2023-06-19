import { clientSchema, clients } from '@/data/clients'
import { Metadata } from 'next'
import { ReactNode } from 'react'

type Props = {
  children: ReactNode
  params: {
    slug: string
  }
}

export function generateMetadata({ params }: Props): Metadata {
  const currentClient = clients.find((client) => client.slug === params.slug)
  const client = clientSchema.parse(currentClient)

  return {
    title: client.name,
    themeColor: [
      {
        media: '(prefers-color-scheme: light)',
        color: client.themes?.light?.background || 'white',
      },
      {
        media: '(prefers-color-scheme: dark)',
        color: client.themes?.dark?.background || 'black',
      },
    ],
  }
}

export default function Layout({ children }: Props) {
  return <>{children}</>
}
