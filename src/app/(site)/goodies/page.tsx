import { PageHeader } from '@/components/page-header'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Goodies',
}

export default function Page() {
  return (
    <PageHeader title="Goodies">
      <p>Coming soon.</p>
    </PageHeader>
  )
}
