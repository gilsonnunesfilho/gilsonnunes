import { PageHeader } from '@/components/page-header'
import { Project } from '@/components/project'
import { Metadata } from 'next'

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
