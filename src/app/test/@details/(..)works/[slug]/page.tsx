'use client'

import { ItemOpen } from '@/components/ItemOpen'
import { clientSchema, clients } from '@/data/clients'
import { usePathname, useRouter } from 'next/navigation'
import { Suspense } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'

type Props = {
  params: { slug: string }
}

export function generateStaticParams() {
  return clients.map((client) => ({
    slug: client.slug,
  }))
}

export default function Page({ params }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const currentClient = clients.find((client) => client.slug === params.slug)
  const client = clientSchema.parse(currentClient)

  return (
    <>
      {pathname !== '/test' ? (
        <Suspense fallback="loading">
          <AnimatePresence>
            {pathname !== '/test' && (
              <Dialog.Portal forceMount>
                <Dialog.DialogOverlay asChild forceMount>
                  <motion.div
                    initial={{
                      opacity: 0,
                    }}
                    exit={{
                      opacity: 0,
                    }}
                    animate={{
                      opacity: 1,
                    }}
                    className="fixed inset-0 z-10 bg-neutral-500/80 dark:bg-black/80 ">
                    <ItemOpen client={client} />{' '}
                  </motion.div>
                </Dialog.DialogOverlay>
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </Suspense>
      ) : null}
    </>
  )
}
