import { PageHeader } from '@/components/page-header'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Writing',
}

export default function Page() {
  return (
    <PageHeader title="Writing">
      <p>Coming soon.</p>
    </PageHeader>
  )
}
