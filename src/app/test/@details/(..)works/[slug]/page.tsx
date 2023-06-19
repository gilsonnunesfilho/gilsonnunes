'use client'

import { ItemOpen } from '@/components/ItemOpen'
import { clientSchema, clients } from '@/data/clients'
import { usePathname, useRouter } from 'next/navigation'
import { Suspense } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { Showcase } from '@/components/Showcase'
import { XCircle } from '@/components/Icon'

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
                    className="fixed inset-0 z-20 bg-neutral-500/80 dark:bg-black/80 ">
                    {/* <ItemOpen client={client} /> */}
                  </motion.div>
                </Dialog.DialogOverlay>
                <Dialog.Content
                  style={{ pointerEvents: 'none' }}
                  className="fixed inset-0 z-30 flex">
                  <div
                    style={{ pointerEvents: 'auto' }}
                    className="absolute inset-0 mx-auto h-full max-w-3xl">
                    <Dialog.Close className="absolute right-5 top-5 z-[9999] rounded-full p-1">
                      <XCircle weight="fill" size="2rem" />
                    </Dialog.Close>
                    <Showcase isOpen client={client} />
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </Suspense>
      ) : null}
    </>
  )
}
