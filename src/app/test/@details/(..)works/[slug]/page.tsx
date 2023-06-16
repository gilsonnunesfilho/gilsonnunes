'use client'

import { ItemOpen } from '@/components/ItemOpen'
import { clientSchema, clients } from '@/data/clients'
import { AnimatePresence, motion } from 'framer-motion'
import { usePathname } from 'next/navigation'

type Props = {
  params: { slug: string }
}

export async function generateStaticParams() {
  return clients.map((client) => ({
    slug: client.slug,
  }))
}

export default function Page({ params }: Props) {
  const pathname = usePathname()
  const currentClient = clients.find((client) => client.slug === params.slug)
  const client = clientSchema.parse(currentClient)

  return (
    <>
      {pathname !== '/test' ? (
        <>
          <ItemOpen client={client} />{' '}
        </>
      ) : null}
    </>
  )
}
