import { PortfolioGrid } from '@/components/PortfolioGrid'
import { QuickAccess } from '@/components/QuickAccess'

export default function Home() {
  return (
    <div className="">
      <header className="mx-auto max-w-[50ch] px-5 py-20 text-center text-4xl font-bold">
        <h1>
          Hi, I&apos;m Gilson, lead designer and developer, founder at{' '}
          <a className="hover:text-cyan-600" href="https://fluido.design">
            Fluido
          </a>
          . This is my little space where you can learn about me and my work.
        </h1>
        <p className="mt-10">
          Have a project in mind that excites you? Let&apos;s chat!
        </p>
      </header>
      <div className="sticky top-0 flex h-28 max-w-full justify-center p-6">
        <div className="absolute top-6">
          <QuickAccess />
        </div>
      </div>
      <section>
        <PortfolioGrid />
      </section>
      <div className="h-[400vh]" />
    </div>
  )
}
