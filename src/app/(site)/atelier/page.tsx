import { Atelier } from '@/components/atelier/atelier'
import { PageHeader } from '@/components/page-header'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Atelier',
  description: 'Experiments in interaction, motion and interface craft.',
}

export default function Page() {
  return (
    <>
      <PageHeader title="Atelier">
        <p>
          A workbench for interaction and motion. Small studies, components and
          prototypes, built to find out how an interface should feel. Tap one to
          open it.
        </p>
      </PageHeader>
      <div className="mx-auto max-w-5xl px-4">
        <Atelier />
      </div>
    </>
  )
}
