import Link from 'next/link'

export default function Page() {
  return (
    <div className="mx-auto max-w-[36rem] px-4 pt-24 md:pt-40">
      <h1 className="font-medium">Gilson Nunes</h1>
      <p className="text-label-secondary">Design Engineer</p>
      <div className="text-label-secondary mt-10 space-y-5 leading-relaxed text-pretty">
        <p>Hi, I&rsquo;m Gilson Nunes.</p>
        <p>
          A Design Engineer and Interaction Designer with over a decade of
          experience leading design and engineering teams for global products. I
          care deeply about how an interface looks, feels, and
          behaves&mdash;bridging high-end design systems with precise frontend
          execution.
        </p>
        <p>
          What I&rsquo;m currently building and exploring lives in the{' '}
          <Link
            href="/atelier"
            className="text-label decoration-separator underline underline-offset-4 transition-colors hover:decoration-current">
            Atelier
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
