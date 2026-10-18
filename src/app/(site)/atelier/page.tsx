import { Atelier } from '@/components/atelier/atelier'
import { FloatingQuickAccess } from '@/components/floating-quick-access'
import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Atelier — Gilson Nunes',
  description: 'Experiments in interaction, motion and interface craft.',
}

export default function Page() {
  return (
    <>
      <main className="mx-auto max-w-5xl px-4 pt-24 pb-48 md:pt-32">
        <header className="max-w-[36rem]">
          <Link
            href="/"
            className="text-neutral-500 transition-colors hover:text-black dark:text-neutral-400 dark:hover:text-white">
            Gilson Nunes
          </Link>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Atelier
          </h1>
          <p className="mt-4 leading-relaxed text-pretty text-neutral-700 dark:text-neutral-300">
            A workbench for interaction and motion. Small studies, components
            and prototypes, built to find out how an interface should feel. Tap
            one to open it.
          </p>
        </header>
        <div className="mt-14">
          <Atelier />
        </div>
      </main>
      <FloatingQuickAccess />
    </>
  )
}
