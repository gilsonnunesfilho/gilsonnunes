import { clients, clientSchema } from '@/data/clients'
import { Metadata } from 'next'
import Link from 'next/link'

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
        color: client.themes?.light?.accent || 'white',
      },
      {
        media: '(prefers-color-scheme: dark)',
        color: client.themes?.dark?.accent || 'black',
      },
    ],
  }
}

export default function Page({ params }: { params: { slug: string } }) {
  const client = clients.find((client) => client.slug === params.slug)
  const { name, themes } = clientSchema.parse(client)

  return (
    <div
      style={
        {
          '--bg-light': themes?.light?.background,
          '--fg-light': themes?.light?.foreground,
          '--accent-light': themes?.light?.accent,
          '--bg-dark': themes?.dark?.background,
          '--fg-dark': themes?.dark?.foreground,
          '--accent-dark': themes?.dark?.accent,
        } as CSSWithVars
      }
      className="min-h-[100dvh] bg-[--bg-light] p-5 text-[--fg-light] dark:bg-[--bg-dark] dark:text-[--fg-dark]">
      <Link href={'/'}>Home</Link>
      <h1 className="text-4xl font-bold">{name}</h1>
    </div>
  )
}
