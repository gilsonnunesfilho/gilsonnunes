import { FloatingQuickAccess } from '@/components/floating-quick-access'
import Link from 'next/link'

export default function Page() {
  return (
    <>
      <main className="mx-auto max-w-[36rem] px-4 pt-24 pb-48 md:pt-40">
        <h1 className="font-medium">Gilson Nunes</h1>
        <p className="text-neutral-500 dark:text-neutral-400">
          Design Engineer
        </p>
        <div className="mt-10 space-y-5 leading-relaxed text-pretty text-neutral-700 dark:text-neutral-300">
          <p>Hi, I&rsquo;m Gilson Nunes.</p>
          <p>
            A Design Engineer and Interaction Designer with over a decade of
            experience leading design and engineering teams for global products.
            I care deeply about how an interface looks, feels, and
            behaves&mdash;bridging high-end design systems with precise frontend
            execution.
          </p>
          <p>
            What I&rsquo;m currently building and exploring lives in the{' '}
            <Link
              href="/atelier"
              className="text-black underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-current dark:text-white dark:decoration-neutral-600">
              Atelier
            </Link>
            .
          </p>
        </div>
      </main>
      <FloatingQuickAccess />
    </>
  )
}
