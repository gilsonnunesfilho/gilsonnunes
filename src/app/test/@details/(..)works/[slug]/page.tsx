'use client'

import { Square } from '@/app/test/Square'
import { ItemOpen } from '@/components/ItemOpen'
import { clientSchema, clients } from '@/data/clients'
import { MotionConfig } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Props = {
  params: { slug: string }
}

export default function Page({ params }: Props) {
  const pathname = usePathname()
  const currentClient = clients.find((client) => client.slug === params.slug)
  const client = clientSchema.parse(currentClient)

  return (
    <>
      <MotionConfig transition={{ type: 'spring', duration: 5 }}>
        {pathname !== '/test' ? <ItemOpen client={client} /> : null}
      </MotionConfig>

      {/* {pathname !== '/test' ? (
        <div className="fixed left-0 top-0">
          <Link href={`/test`}>
            <Square isBig={true} />
          </Link>
        </div>
      ) : null} */}
    </>
  )
}
