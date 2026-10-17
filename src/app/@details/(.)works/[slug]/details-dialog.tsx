'use client'

import { CaretLeftIcon, CaretRightIcon, XCircleIcon } from '@/components/icon'
import { Showcase } from '@/components/showcase/showcase'
import { sortedClients } from '@/components/tiles-grid'
import { clientSchema, clients } from '@/data/clients'
import { endCardSwap, isCardSwapping, startCardSwap } from '@/utils/card-swap'
import { cn } from '@/utils/cn'
import * as Dialog from '@radix-ui/react-dialog'
import * as VisuallyHidden from '@radix-ui/react-visually-hidden'
import { LayoutGroup, MotionConfig, motion } from 'motion/react'
import { usePathname, useRouter } from 'next/navigation'
import { Suspense, TransitionEvent, useEffect, useState } from 'react'

type Props = {
  slug: string
}

type Direction = -1 | 1

// Neighbors one step away peek in from the sides, the ones two steps away
// wait offscreen so they can slide into the peek spots
const stripOffsets = [0, -1, 1, -2, 2]

function getClientAt(index: number) {
  const count = sortedClients.length
  return clientSchema.parse(sortedClients[((index % count) + count) % count])
}

export function DetailsDialog({ slug }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const currentClient = clients.find((client) => client.slug === slug)
  const client = clientSchema.parse(currentClient)
  const index = sortedClients.findIndex((c) => c.slug === slug)
  const prevClient = getClientAt(index - 1)
  const nextClient = getClientAt(index + 1)

  // Remounted by a carousel swap: the cards are already in place, so skip
  // the intro animations and the morph from the grid
  const [isSwappedIn] = useState(isCardSwapping)
  // Set while sliding towards a neighbor, before the route swaps to it
  const [slide, setSlide] = useState<Direction | null>(null)

  useEffect(() => {
    endCardSwap()
  }, [])

  const strip = stripOffsets
    .map((offset) => ({ offset, client: getClientAt(index + offset) }))
    // Few projects wrap around onto the same card, keep the closest one
    .filter(
      (item, i, all) =>
        all.findIndex((other) => other.client.slug === item.client.slug) === i,
    )

  function swapTo(direction: Direction) {
    startCardSwap()
    router.replace(`/works/${getClientAt(index + direction).slug}`, {
      scroll: false,
    })
  }

  function navigate(direction: Direction) {
    if (slide !== null) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      swapTo(direction)
      return
    }
    setSlide(direction)
  }

  function handleSlideEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (event.propertyName !== 'translate' || slide === null) return
    swapTo(slide)
  }

  return (
    <>
      {pathname !== '/' ? (
        <MotionConfig
          transition={
            isSwappedIn
              ? { duration: 0 }
              : {
                  // type: 'spring',
                  // mass: 1.75,
                  // damping: 30,
                  // stiffness: 250,
                  type: 'tween',
                  ease: 'easeInOut',
                }
          }>
          <Dialog.Portal forceMount>
            <Dialog.DialogOverlay asChild forceMount>
              <motion.div
                initial={isSwappedIn ? false : { opacity: 0 }}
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
              style={
                {
                  pointerEvents: 'none',
                  // Distance between two cards of the strip: puts a neighbor
                  // so that only `--peek` of it shows past the viewport edge
                  '--slide':
                    'calc((100vw + min(100vw, 48rem)) / 2 - var(--peek))',
                  '--gutter': 'calc((100vw - min(100vw, 48rem)) / 2)',
                } as CSSWithVars
              }
              className="group/strip fixed inset-x-0 top-0 bottom-0 z-30 flex [--peek:-1rem] md:top-10 lg:[--peek:2.5rem]">
              {strip.map(({ offset, client: stripClient }) => {
                const position = offset - (slide ?? 0)
                const isCurrent = offset === 0

                return (
                  <div
                    key={stripClient.slug}
                    inert={position !== 0}
                    onTransitionEnd={isCurrent ? handleSlideEnd : undefined}
                    style={{
                      pointerEvents: position === 0 ? 'auto' : 'none',
                      translate: `calc(${position} * var(--slide) + var(--nudge, 0px)) 0`,
                    }}
                    className={cn(
                      'absolute inset-0 mx-auto h-full max-w-3xl',
                      'transition-[translate,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none',
                      position !== 0 && 'lg:opacity-50',
                      position === -1 &&
                        'group-has-[[data-side=prev]:is(:hover,:focus-visible)]/strip:opacity-100 group-has-[[data-side=prev]:is(:hover,:focus-visible)]/strip:[--nudge:0.75rem]',
                      position === 1 &&
                        'group-has-[[data-side=next]:is(:hover,:focus-visible)]/strip:opacity-100 group-has-[[data-side=next]:is(:hover,:focus-visible)]/strip:[--nudge:-0.75rem]',
                    )}>
                    {isCurrent ? (
                      <>
                        <Dialog.Close
                          aria-label="Close"
                          className="absolute top-5 right-5 z-9999 rounded-full p-1">
                          <XCircleIcon weight="fill" className="text-[2rem]" />
                        </Dialog.Close>

                        <VisuallyHidden.Root asChild>
                          <Dialog.Title>{client.name}</Dialog.Title>
                        </VisuallyHidden.Root>
                        <Suspense fallback={null}>
                          <Showcase
                            isOpen
                            client={client}
                            onNavigate={navigate}
                          />
                        </Suspense>
                      </>
                    ) : (
                      <motion.div
                        initial={isSwappedIn ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="h-full">
                        {/* Own layout namespace, so neighbors never morph
                            from or into their cards in the grid */}
                        <LayoutGroup id="peek">
                          <Showcase isOpen client={stripClient} />
                        </LayoutGroup>
                      </motion.div>
                    )}
                  </div>
                )
              })}
              <SideButton
                direction={-1}
                label={`Previous project: ${prevClient.name}`}
                onClick={() => navigate(-1)}
              />
              <SideButton
                direction={1}
                label={`Next project: ${nextClient.name}`}
                onClick={() => navigate(1)}
              />
            </Dialog.Content>
          </Dialog.Portal>
        </MotionConfig>
      ) : null}
    </>
  )
}

type SideButtonProps = {
  direction: Direction
  label: string
  onClick: () => void
}

// Covers the gutter beside the open card; hovering it pulls the neighbor in
function SideButton({ direction, label, onClick }: SideButtonProps) {
  const Icon = direction === -1 ? CaretLeftIcon : CaretRightIcon

  return (
    <button
      type="button"
      aria-label={label}
      data-side={direction === -1 ? 'prev' : 'next'}
      onClick={onClick}
      style={{ pointerEvents: 'auto' }}
      className={cn(
        'group absolute inset-y-0 z-10 hidden w-(--gutter) cursor-pointer outline-none lg:block',
        direction === -1 ? 'left-0' : 'right-0',
      )}>
      <Icon
        weight="bold"
        className={cn(
          'absolute top-1/2 -translate-y-1/2 text-3xl text-white/60 transition-colors duration-200',
          'group-hover:text-white group-focus-visible:text-white',
          direction === -1
            ? 'left-[calc(var(--peek)+1rem)]'
            : 'right-[calc(var(--peek)+1rem)]',
        )}
      />
    </button>
  )
}
