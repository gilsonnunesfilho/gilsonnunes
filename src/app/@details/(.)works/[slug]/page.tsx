import { clients } from '@/data/clients'
import { Suspense } from 'react'
import { DetailsDialog } from './details-dialog'

export function generateStaticParams() {
  return clients.map((client) => ({
    slug: client.slug,
  }))
}

async function Details({ params }: Pick<PageProps<'/works/[slug]'>, 'params'>) {
  const { slug } = await params

  return <DetailsDialog slug={slug} />
}

export default function Page({ params }: PageProps<'/works/[slug]'>) {
  return (
    <Suspense fallback={null}>
      <Details params={params} />
    </Suspense>
  )
}
