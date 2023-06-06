import { PortfolioGrid } from '@/components/PortfolioGrid'
import { QuickAccess } from '@/components/QuickAccess'
import Link from 'next/link'

export default function Home() {
  return (
    <div className="">
      <header className="mx-auto max-w-[50ch] px-5 py-20 text-center text-2xl font-bold lg:text-4xl">
        <h1>
          Hey there! I&apos;m Gilson, a lead designer, developer, and the proud
          founder of{' '}
          <Link className="hover:text-cyan-600" href="https://fluido.design">
            Fluido
          </Link>
          . Welcome to my little corner of the web, where I showcase my work and
          you can learn a bit about me.
        </h1>
        <p className="mt-10">
          Got an exciting project in mind?{' '}
          <Link className="hover:text-cyan-600" href="/contact">
            Let&apos;s connect
          </Link>{' '}
          and make it happen!
        </p>
      </header>
      <div className="inset-x-0 flex h-28 max-w-full justify-center p-6 max-lg:fixed max-lg:bottom-0 lg:sticky lg:top-0">
        <div className="absolute inset-x-0 flex justify-center max-lg:bottom-6 lg:top-6">
          <QuickAccess />
        </div>
      </div>
      <section>
        <PortfolioGrid />
      </section>
      <div className="h-[100vh]" />
    </div>
  )
}
