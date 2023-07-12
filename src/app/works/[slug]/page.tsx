import { Showcase } from '@/components/Showcase/Showcase'
import { clients, clientSchema } from '@/data/clients'
import { Metadata } from 'next'

type Props = {
  params: { slug: string }
}

export function generateStaticParams() {
  return clients.map((client) => ({
    slug: client.slug,
  }))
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

export default function Page({ params }: { params: { slug: string } }) {
  const client = clients.find((client) => client.slug === params.slug)
  const currentClient = clientSchema.parse(client)

  return <Showcase client={currentClient} isOpen isStandalone />
}
