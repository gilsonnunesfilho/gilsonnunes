import { PageHeader } from '@/components/page-header'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact',
}

export default function Page() {
  return (
    <PageHeader title="Contact">
      <p>Coming soon.</p>
    </PageHeader>
  )
}
