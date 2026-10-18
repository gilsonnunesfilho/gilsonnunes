import { PageHeader } from '@/components/page-header'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Consulting',
}

export default function Page() {
  return (
    <PageHeader title="Consulting">
      <p>Coming soon.</p>
    </PageHeader>
  )
}
