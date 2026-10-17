import { FloatingQuickAccess } from '@/components/floating-quick-access'
import { Project } from '@/components/project'

export default function Page() {
  return (
    <>
      <header className="mx-auto max-w-[36rem] px-4 pt-24 pb-16 md:pt-40">
        <h1 className="font-medium">Works</h1>
        <p className="mt-6 leading-relaxed text-pretty text-neutral-700 dark:text-neutral-300">
          Client work from over a decade of design and engineering.
        </p>
      </header>
      <section className="pb-48">
        <Project />
      </section>
      <FloatingQuickAccess />
    </>
  )
}
