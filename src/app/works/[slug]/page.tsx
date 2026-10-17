import { Showcase } from '@/components/showcase/showcase'
import { clients, clientSchema } from '@/data/clients'
import { Metadata, Viewport } from 'next'

type Props = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return clients.map((client) => ({
    slug: client.slug,
  }))
}

async function getClient(params: Props['params']) {
  const { slug } = await params
  return clientSchema.parse(clients.find((client) => client.slug === slug))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const client = await getClient(params)

  return { title: client.name }
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const client = await getClient(params)

  return {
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

export default async function Page({ params }: Props) {
  const client = await getClient(params)

  return <Showcase client={client} isOpen isStandalone />
}
