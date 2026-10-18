import { PageHeader } from '@/components/page-header'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About',
}

export default function Page() {
  return (
    <PageHeader title="About">
      <p>Coming soon.</p>
    </PageHeader>
  )
}
