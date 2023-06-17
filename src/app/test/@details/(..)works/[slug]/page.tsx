'use client'

import { ItemOpen } from '@/components/ItemOpen'
import { clientSchema, clients } from '@/data/clients'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'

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
          <Suspense fallback="loading">
            <ItemOpen client={client} />{' '}
          </Suspense>
        </>
      ) : null}
    </>
  )
}
