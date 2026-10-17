import { clientSchema, clients } from '@/data/clients'
import { Metadata, Viewport } from 'next'
import { ReactNode } from 'react'

type Props = {
  children: ReactNode
  params: Promise<{
    slug: string
  }>
}

async function getClient(params: Props['params']) {
  const { slug } = await params
  return clientSchema.parse(clients.find((client) => client.slug === slug))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const client = await getClient(params)

  return { title: client.name }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function Layout({ children }: Props) {
  return <>{children}</>
}
