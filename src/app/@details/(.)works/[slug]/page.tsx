'use client'

import { clients } from '@/data/clients'
import { useRouter } from 'next/navigation'

export default function Page({ params }: { params: { slug: string } }) {
  const router = useRouter()
  const client = clients.find((client) => client.slug === params.slug)

  return (
    <div
      style={{
        backgroundColor: client?.themes.light.background,
        color: client?.themes.light.foreground,
      }}
      className="fixed inset-10 z-10 grid place-content-center rounded-3xl">
      <button onClick={() => router.back()}>Close</button>
      <div className="text-center">
        <h1 className="text-4xl font-bold">{client?.name}</h1>
      </div>

      <div className="flex justify-between gap-4">
        {Number(params.slug) > 0 && (
          <button
            onClick={() => router.push(`/works/${Number(params.slug) - 1}`)}>
            Prev
          </button>
        )}
        <button
          onClick={() => router.push(`/works/${Number(params.slug) + 1}`)}>
          Next
        </button>
      </div>
    </div>
  )
}
