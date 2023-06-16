'use client'

import { Client } from '@/data/clients'
import { cn } from '@/utils/cn'
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
} from 'framer-motion'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'

type ItemProps = {
  client: Client
}

export function ItemOpen({ client }: ItemProps) {
  const [isOpening, setIsOpening] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  return (
    <>
      <MotionConfig
        transition={{
          type: 'spring',
          mass: 1.75,
          damping: 30,
          stiffness: 250,
        }}>
        <div className="fixed inset-0 z-50">
          <LayoutGroup id={client.slug}>
            <button
              onClick={() =>
                router.push('/test', {
                  forceOptimisticNavigation: true,
                })
              }>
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
                className="absolute inset-0 "
              />
            </button>
            <motion.div
              onLayoutAnimationStart={() => setIsOpening(true)}
              onLayoutAnimationComplete={() => setIsOpening(false)}
              layoutId="item"
              style={{
                borderTopLeftRadius: 40,
                borderTopRightRadius: 40,
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
              }}
              className="absolute inset-0 m-auto mt-10 grid w-full max-w-3xl grid-rows-[24rem_1fr] bg-white [overflow:overlay] dark:bg-neutral-900">
              <motion.div
                layoutId="intro"
                className={cn(
                  'flex h-96 p-5 text-white',
                  'bg-blue-600',
                  // isOpening ? 'bg-green-600' : 'bg-blue-600',
                )}>
                <motion.div
                  layoutRoot
                  layoutId="content"
                  className="relative mt-auto">
                  <motion.div layoutId="header" className="overflow-hidden">
                    <motion.h2
                      layout="position"
                      className="truncate text-xl font-bold leading-normal">
                      {client.name}
                    </motion.h2>
                  </motion.div>

                  <motion.div layoutId="paragraph" className="overflow-hidden">
                    <motion.p layout="position" className="truncate">
                      Lorem, ipsum dolor sit amet consectetur adipisicing elit.
                    </motion.p>
                  </motion.div>
                </motion.div>
              </motion.div>
              <article>
                {Array(3)
                  .fill(null)
                  .map((_, i) => (
                    <section key={i} className="space-y-4 p-5">
                      <p>
                        Lorem ipsum dolor, sit amet consectetur adipisicing
                        elit. Rerum officia repellat harum, necessitatibus
                        deserunt perspiciatis est magni veniam! Blanditiis
                        recusandae ut error iure neque dolore exercitationem
                        magnam optio non accusantium.
                      </p>
                      <p>
                        Lorem ipsum, dolor sit amet consectetur adipisicing
                        elit. Modi illo expedita perferendis maxime provident.
                        Alias, illo at, ab consectetur deserunt dolor culpa
                        cumque repellat odio harum commodi pariatur inventore
                        corrupti.
                      </p>
                      <p>
                        Lorem ipsum dolor, sit amet consectetur adipisicing
                        elit. Eius laudantium, deleniti enim necessitatibus rem
                        vel aut nobis delectus officia molestias distinctio
                        maiores corrupti accusantium atque fugiat nam? Tenetur,
                        earum inventore!
                      </p>
                      <p>
                        Lorem ipsum dolor sit amet consectetur, adipisicing
                        elit. Odio minima autem facilis quos est voluptatum
                        animi recusandae inventore earum unde, ad dolorem
                        tempora reprehenderit. Tempore veniam temporibus
                        doloribus commodi eaque.
                      </p>
                    </section>
                  ))}
              </article>
            </motion.div>
          </LayoutGroup>
        </div>
      </MotionConfig>
    </>
  )
}
