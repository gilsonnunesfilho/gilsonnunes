'use client'

import { XCircle } from '@/components/Icon'
import { Showcase } from '@/components/Showcase/Showcase'
import { clientSchema, clients } from '@/data/clients'
import * as Dialog from '@radix-ui/react-dialog'
import * as VisuallyHidden from '@radix-ui/react-visually-hidden'
import { MotionConfig, motion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'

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
  const currentClient = clients.find((client) => client.slug === params.slug)
  const client = clientSchema.parse(currentClient)

  return (
    <>
      {pathname !== '/' ? (
        <MotionConfig
          transition={{
            // type: 'spring',
            // mass: 1.75,
            // damping: 30,
            // stiffness: 250,
            type: 'tween',
            ease: 'easeInOut',
          }}>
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
                className="fixed inset-0 z-20 bg-neutral-500/80 dark:bg-black/80"
              />
            </Dialog.DialogOverlay>
            <Dialog.Content
              aria-describedby={undefined}
              style={{ pointerEvents: 'none' }}
              className="fixed inset-x-0 bottom-0 top-0 z-30 flex md:top-10">
              <div
                style={{ pointerEvents: 'auto' }}
                className="absolute inset-0 mx-auto h-full max-w-3xl">
                <Dialog.Close className="absolute right-5 top-5 z-[9999] rounded-full p-1">
                  <XCircle weight="fill" className="text-[2rem]" />
                </Dialog.Close>

                <VisuallyHidden.Root asChild>
                  <Dialog.Title>{client.name}</Dialog.Title>
                </VisuallyHidden.Root>
                <Suspense fallback={null}>
                  <Showcase isOpen client={client} />
                </Suspense>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </MotionConfig>
      ) : null}
    </>
  )
}
