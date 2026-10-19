import { PageHeader } from '@/components/page-header'
import { Project } from '@/components/project'
import { Metadata } from 'next'

// Hidden until the case studies are written: the `_` prefix opts this folder
// out of routing, so /works 404s. Rename it to `works` to bring it back
export const metadata: Metadata = {
  title: 'Works',
  description: 'Client work from over a decade of design and engineering.',
}

export default function Page() {
  return (
    <>
      <PageHeader title="Works">
        <p>Client work from over a decade of design and engineering.</p>
      </PageHeader>
      <Project />
    </>
  )
}
