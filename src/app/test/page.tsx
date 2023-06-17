import { AnimatedText } from '@/components/AnimatedText'
import { Project } from '@/components/Project'
import { QuickAccess } from '@/components/QuickAccess'
import Link from 'next/link'

type Props = {
  params: { slug: string }
}

export default function Test({ params }: Props) {
  return (
    <>
      {/* {pathname === '/test' ? (
        <div className="fixed left-0 top-0">
          <Link href={`/works/beerdock`}>
            <Square isBig={false} />
          </Link>
        </div>
      ) : null} */}
      <div className="">
        <div className="mx-auto max-w-screen-2xl">
          <header className="mx-auto max-w-[40ch] px-5 py-20 text-center text-2xl font-bold md:text-3xl lg:text-4xl">
            <h1 className="[text-wrap:balance]">
              Hey there! I&apos;m Gilson, a lead designer, developer, and the
              proud founder of{' '}
              <Link
                className="text-black hover:text-cyan-600 dark:text-white"
                href="https://fluido.design">
                Fluido
              </Link>
              . Welcome to my little corner of the web, where I showcase my work
              and you can learn a bit about&nbsp;me.
            </h1>
            <p className="mt-10 [text-wrap:balance]">
              Got an exciting project in mind?{' '}
              <Link
                className="text-black hover:text-cyan-600 dark:text-white"
                href="/contact">
                Let&apos;s connect
              </Link>{' '}
              and make&nbsp;it&nbsp;happen!
            </p>
          </header>
        </div>
        <div className="pointer-events-none inset-x-0 z-30 flex h-28 max-w-full justify-center max-md:fixed max-md:bottom-0 md:sticky md:top-0">
          <div className="absolute inset-x-0 flex justify-center max-md:bottom-6 md:top-6">
            <QuickAccess />
          </div>
        </div>
        <section>
          <Project />
        </section>
        <div className="h-[50vh]" />
      </div>
    </>
  )
}
