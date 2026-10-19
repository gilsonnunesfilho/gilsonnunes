import { Showcase } from '@/components/showcase/showcase'
import { clients, clientSchema } from '@/data/clients'
import { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'

// Hidden until the case studies are written: the `_` prefix opts this folder
// out of routing, so /works/[slug] 404s. Rename it to `works` to bring it back
type Props = {
  params: Promise<{ slug: string }>
}

// Wait for the full render on unknown slugs, so notFound() can still send a 404
export const ensureStatic = 'navigation'

export function generateStaticParams() {
  return clients.map((client) => ({
    slug: client.slug,
  }))
}

async function getClient(params: Props['params']) {
  const { slug } = await params
  const client = clients.find((client) => client.slug === slug)
  if (!client) notFound()
  return clientSchema.parse(client)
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

export default async function Page({ params }: Props) {
  const client = await getClient(params)

  return <Showcase client={client} isOpen isStandalone />
}
