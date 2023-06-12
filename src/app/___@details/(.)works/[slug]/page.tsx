'use client'

import { clientSchema, clients } from '@/data/clients'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Page({ params }: { params: { slug: string } }) {
  const router = useRouter()
  const client = clients.find((client) => client.slug === params.slug)

  const { name, slug, themes } = clientSchema.parse(client)

  function handleBack() {
    router.back()
  }

  function handleKeyPress(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      handleBack()
    }
  }

  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress)

    return () => {
      document.removeEventListener('keydown', handleKeyPress)
    }
  }, [])

  return (
    <motion.div
      layoutId={params.slug}
      transition={{ duration: 1 }}
      onLayoutAnimationStart={() => {
        console.log('inicio modal')
      }}
      onLayoutAnimationComplete={() => {
        console.log('fim modal')
      }}
      style={
        {
          '--bg-light': themes?.light?.background,
          '--fg-light': themes?.light?.foreground,
          '--accent-light': themes?.light?.accent,
          '--bg-dark': themes?.dark?.background,
          '--fg-dark': themes?.dark?.foreground,
          '--accent-dark': themes?.dark?.accent,
        } as CSSWithVars
      }
      className="fixed inset-10 z-10 rounded-3xl bg-[--bg-light] text-[--fg-light] dark:bg-[--bg-dark] dark:text-[--fg-dark]">
      <div className="p-4">
        <header className="">
          <motion.h1
            layoutId={slug + '_heading'}
            className="text-4xl font-bold leading-normal">
            {name}
          </motion.h1>
        </header>
        <button
          className="rounded bg-[--accent-light] px-4 py-2 text-sm font-semibold text-white dark:bg-[--accent-dark] dark:text-black"
          onClick={handleBack}>
          Close
        </button>
      </div>
    </motion.div>
  )
}
