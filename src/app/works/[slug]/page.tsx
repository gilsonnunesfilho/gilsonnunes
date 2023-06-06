import { clients } from '@/data/clients'
import Link from 'next/link'

export default function Page({ params }: { params: { slug: string } }) {
  const client = clients.find((client) => client.slug === params.slug)

  return (
    <div
      style={
        {
          '--bg-light': client?.themes.light.background,
          '--fg-light': client?.themes.light.foreground,
          '--accent-light': client?.themes.light.accent,
          '--bg-dark': client?.themes.dark.background,
          '--fg-dark': client?.themes.dark.foreground,
          '--accent-dark': client?.themes.dark.accent,
        } as CSSWithVars
      }
      className="min-h-[100svh] bg-[--bg-light] p-5 text-[--fg-light] dark:bg-[--bg-dark] dark:text-[--fg-dark]">
      <Link href={'/'}>Home</Link>
      <h1 className="text-4xl font-bold">{client?.name}</h1>
    </div>
  )
}
